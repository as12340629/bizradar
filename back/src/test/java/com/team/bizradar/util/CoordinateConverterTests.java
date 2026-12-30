package com.team.bizradar.util;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class CoordinateConverterTests {
    @Test
    void 원점은_북위38도_동경127도() {
        var point = CoordinateConverter.toWgs84(200000, 500000);
        assertEquals(38.0, point.latitude(), 1e-9);
        assertEquals(127.0, point.longitude(), 1e-9);
    }

    @Test
    void 정독도서관_상권은_실제_위치와_가깝다() {
        // 정독도서관 : 북위 37.581, 동경 126.984 부근
        var point = CoordinateConverter.toWgs84(198581, 453781);
        assertEquals(37.581, point.latitude(), 0.005);
        assertEquals(126.984, point.longitude(), 0.005);
    }
}
