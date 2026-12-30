package com.team.bizradar.loader;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.function.Consumer;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

// 서울 열린데이터광장 호출 담당
// 주소 형식 : /인증키/json/서비스명/시작/끝/(분기)  <- 쿼리 파라미터가 아니라 경로로 넣는다
@Component
@Slf4j
@RequiredArgsConstructor
public class SeoulApiClient {
    // 한 번에 최대 1000건까지만 요청할 수 있다
    static final int PAGE_SIZE = 1000;
    private static final int MAX_TRY = 3;
    private static final Pattern XML_CODE = Pattern.compile("<CODE>(.*?)</CODE>");

    private final RestClient restClient;
    private final JsonMapper jsonMapper;

    @Value("${seoul.api.base-url}")
    private String baseUrl;
    @Value("${seoul.api.key}")
    private String apiKey;

    // 전체 페이지를 돌면서 한 페이지씩 pageHandler 에 넘긴다 (메모리에 전부 쌓지 않는다)
    // quarter 가 null 이면 분기 조건 없이 조회
    public <T> void fetchAll(String service, String quarter, Class<T> rowType, Consumer<List<T>> pageHandler) {
        if (apiKey.isBlank()) {
            throw new SeoulApiException("SEOUL_API_KEY 환경변수가 없습니다.");
        }
        int total = Integer.MAX_VALUE;
        for (int start = 1; start <= total; start += PAGE_SIZE) {
            JsonNode root = request(service, start, start + PAGE_SIZE - 1, quarter);
            JsonNode body = root.path(service);
            // 정상이면 { 서비스명 : { RESULT } }, 오류면 { RESULT } 만 온다
            JsonNode result = body.isMissingNode() ? root.path("RESULT") : body.path("RESULT");
            String code = result.path("CODE").asString("");
            if (code.equals("INFO-200")) return; // 데이터 없음
            if (!code.equals("INFO-000")) {
                throw new SeoulApiException(service + " 호출 실패 [" + code + "] " + result.path("MESSAGE").asString(""));
            }
            total = body.path("list_total_count").asInt();
            List<T> rows = new ArrayList<>();
            for (JsonNode row : body.path("row")) {
                rows.add(jsonMapper.treeToValue(row, rowType));
            }
            pageHandler.accept(rows);
            log.info("{} {} : {} / {}", service, quarter == null ? "" : quarter,
                    Math.min(start + PAGE_SIZE - 1, total), total);
        }
    }

    private JsonNode request(String service, int start, int end, String quarter) {
        String url = baseUrl + "/{key}/json/{service}/{start}/{end}/" + (quarter == null ? "" : quarter);
        for (int i = 1; ; i++) {
            try {
                byte[] bytes = restClient.get()
                        .uri(url, apiKey, service, start, end)
                        .retrieve()
                        .body(byte[].class);
                String text = bytes == null ? "" : new String(bytes, StandardCharsets.UTF_8).strip();
                // 인증키 오류 등은 json 으로 요청해도 XML 로 온다
                if (!text.startsWith("{")) {
                    Matcher matcher = XML_CODE.matcher(text);
                    throw new SeoulApiException(service + " 호출 실패 ["
                            + (matcher.find() ? matcher.group(1) : "알 수 없는 응답") + "] 인증키와 요청 범위를 확인하세요.");
                }
                return jsonMapper.readTree(text);
            } catch (RestClientException e) {
                // 예외 메시지에는 인증키가 든 주소가 들어 있으므로 그대로 출력하지 않는다
                log.warn("{} {}~{} 요청 실패 {}회 ({})", service, start, end, i, e.getClass().getSimpleName());
                if (i == MAX_TRY) {
                    throw new SeoulApiException(service + " 서버에 연결하지 못했습니다.");
                }
            }
        }
    }
}
