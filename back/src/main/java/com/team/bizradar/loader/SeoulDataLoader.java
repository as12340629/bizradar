package com.team.bizradar.loader;

import com.team.bizradar.dto.seoul.*;
import com.team.bizradar.util.CoordinateConverter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.namedparam.BeanPropertySqlParameterSource;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.jdbc.core.namedparam.SqlParameterSource;
import org.springframework.stereotype.Component;

import java.lang.reflect.Field;
import java.util.Arrays;
import java.util.List;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

// 서울시 상권분석서비스 -> MySQL 적재
// 분기마다 약 10만 건이라 JPA 대신 JDBC 배치로 저장한다.
// 이미 있는 행은 UPDATE 하므로 같은 분기를 여러 번 적재해도 중복되지 않는다.
@Component
@Slf4j
@RequiredArgsConstructor
public class SeoulDataLoader {
    private final SeoulApiClient client;
    private final NamedParameterJdbcTemplate jdbc;

    public void load(Set<String> quarters) {
        loadAreas();
        for (String quarter : quarters) {
            loadRows("VwsmTrdarSelngQq", quarter, SalesRowDto.class, "area_sales_stats");
            loadRows("VwsmTrdarStorQq", quarter, StoreRowDto.class, "area_store_stats");
            loadRows("VwsmTrdarFlpopQq", quarter, FloatingRowDto.class, "area_population_stats");
            loadRows("trdarNcmCnsmp", quarter, ConsumptionRowDto.class, "area_population_stats");
        }
        // 아래 3개 API 는 분기 조건을 무시하고 전체 분기를 돌려준다.
        // 그래서 한 번만 전부 받고, 필요한 분기만 골라서 저장한다.
        loadFiltered("VwsmTrdarRepopQq", quarters, ResidentRowDto.class, ResidentRowDto::getQuarter);
        loadFiltered("VwsmTrdarWrcPopltnQq", quarters, WorkerRowDto.class, WorkerRowDto::getQuarter);
        loadFacilities(quarters);
    }

    private void loadAreas() {
        List<String> columns = List.of("area_code", "area_name", "area_type_code", "area_type_name",
                "district_code", "district_name", "dong_code", "dong_name", "latitude", "longitude", "area_size");
        String sql = upsertSql("commercial_areas", columns);
        client.fetchAll("TbgisTrdarRelm", null, AreaRowDto.class, rows -> save(sql, rows, row -> {
            CoordinateConverter.LatLng point = CoordinateConverter.toWgs84(row.getX(), row.getY());
            return new MapSqlParameterSource()
                    .addValue("areaCode", row.getAreaCode())
                    .addValue("areaName", row.getAreaName())
                    .addValue("areaTypeCode", row.getAreaTypeCode())
                    .addValue("areaTypeName", row.getAreaTypeName())
                    .addValue("districtCode", row.getDistrictCode())
                    .addValue("districtName", row.getDistrictName())
                    .addValue("dongCode", row.getDongCode())
                    .addValue("dongName", row.getDongName())
                    .addValue("latitude", point.latitude())
                    .addValue("longitude", point.longitude())
                    .addValue("areaSize", Math.round(row.getAreaSize()));
        }));
    }

    private <T> void loadRows(String service, String quarter, Class<T> type, String table) {
        String sql = upsertSql(table, columnsOf(type));
        client.fetchAll(service, quarter, type, rows -> save(sql, rows, BeanPropertySqlParameterSource::new));
    }

    private <T> void loadFiltered(String service, Set<String> quarters, Class<T> type, Function<T, String> quarterOf) {
        String sql = upsertSql("area_population_stats", columnsOf(type));
        client.fetchAll(service, null, type, rows -> save(sql,
                rows.stream().filter(row -> quarters.contains(quarterOf.apply(row))).toList(),
                BeanPropertySqlParameterSource::new));
    }

    private void loadFacilities(Set<String> quarters) {
        List<String> columns = List.of("quarter", "area_code", "facility_total", "facility_subway",
                "facility_bus_stop", "facility_school", "facility_university", "facility_hospital", "facility_bank");
        String sql = upsertSql("area_population_stats", columns);
        client.fetchAll("VwsmTrdarFcltyQq", null, FacilityRowDto.class, rows -> save(sql,
                rows.stream().filter(row -> quarters.contains(row.getQuarter())).toList(),
                row -> new MapSqlParameterSource()
                        .addValue("quarter", row.getQuarter())
                        .addValue("areaCode", row.getAreaCode())
                        .addValue("facilityTotal", row.getTotal())
                        .addValue("facilitySubway", row.getSubway())
                        .addValue("facilityBusStop", row.getBusStop())
                        .addValue("facilitySchool", sum(row.getElementary(), row.getMiddle(), row.getHigh()))
                        .addValue("facilityUniversity", row.getUniversity())
                        .addValue("facilityHospital", sum(row.getGeneralHospital(), row.getHospital()))
                        .addValue("facilityBank", row.getBank())));
    }

    private <T> void save(String sql, List<T> rows, Function<T, SqlParameterSource> toParams) {
        if (rows.isEmpty()) return;
        jdbc.batchUpdate(sql, rows.stream().map(toParams).toArray(SqlParameterSource[]::new));
    }

    private static int sum(Integer... values) {
        return Arrays.stream(values).filter(v -> v != null).mapToInt(Integer::intValue).sum();
    }

    // DTO 필드명을 컬럼명으로 바꾼다 : salesAmount -> sales_amount
    static List<String> columnsOf(Class<?> type) {
        return Arrays.stream(type.getDeclaredFields())
                .filter(field -> !field.isSynthetic())
                .map(Field::getName)
                .map(name -> name.replaceAll("([A-Z])", "_$1").toLowerCase())
                .toList();
    }

    // INSERT ... ON DUPLICATE KEY UPDATE 문 만들기
    static String upsertSql(String table, List<String> columns) {
        String names = String.join(", ", columns);
        String params = columns.stream().map(c -> ":" + toCamel(c)).collect(Collectors.joining(", "));
        String updates = columns.stream().map(c -> c + " = VALUES(" + c + ")").collect(Collectors.joining(", "));
        return "INSERT INTO " + table + " (" + names + ") VALUES (" + params + ") ON DUPLICATE KEY UPDATE " + updates;
    }

    private static String toCamel(String column) {
        StringBuilder result = new StringBuilder();
        for (String word : column.split("_")) {
            result.append(result.isEmpty() ? word : Character.toUpperCase(word.charAt(0)) + word.substring(1));
        }
        return result.toString();
    }
}
