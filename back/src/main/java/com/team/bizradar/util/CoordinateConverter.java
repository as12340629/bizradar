package com.team.bizradar.util;

// 서울시 상권 좌표(EPSG:5181, 중부원점 TM) -> 위경도(WGS84) 변환
// 카카오맵은 위경도를 쓰기 때문에 적재할 때 미리 바꿔서 저장한다.
public final class CoordinateConverter {
    // GRS80 타원체
    private static final double A = 6378137.0;
    private static final double F = 1 / 298.257222101;
    private static final double E2 = 2 * F - F * F;
    private static final double EP2 = E2 / (1 - E2);
    // 중부원점 : 북위 38도, 동경 127도, 가산값 (200000, 500000), 축척 1
    private static final double LAT0 = Math.toRadians(38);
    private static final double LON0 = Math.toRadians(127);
    private static final double FALSE_X = 200000;
    private static final double FALSE_Y = 500000;

    private CoordinateConverter() {
    }

    public record LatLng(double latitude, double longitude) {
    }

    // 역 횡단 메르카토르(Transverse Mercator) 공식
    public static LatLng toWgs84(double x, double y) {
        double m = meridianArc(LAT0) + (y - FALSE_Y);
        double mu = m / (A * (1 - E2 / 4 - 3 * E2 * E2 / 64 - 5 * E2 * E2 * E2 / 256));
        double e1 = (1 - Math.sqrt(1 - E2)) / (1 + Math.sqrt(1 - E2));

        double lat1 = mu
                + (3 * e1 / 2 - 27 * Math.pow(e1, 3) / 32) * Math.sin(2 * mu)
                + (21 * e1 * e1 / 16 - 55 * Math.pow(e1, 4) / 32) * Math.sin(4 * mu)
                + (151 * Math.pow(e1, 3) / 96) * Math.sin(6 * mu);

        double sin = Math.sin(lat1);
        double cos = Math.cos(lat1);
        double tan = Math.tan(lat1);
        double c = EP2 * cos * cos;
        double t = tan * tan;
        double n = A / Math.sqrt(1 - E2 * sin * sin);
        double r = A * (1 - E2) / Math.pow(1 - E2 * sin * sin, 1.5);
        double d = (x - FALSE_X) / n;

        double lat = lat1 - (n * tan / r) * (d * d / 2
                - (5 + 3 * t + 10 * c - 4 * c * c - 9 * EP2) * Math.pow(d, 4) / 24);
        double lon = LON0 + (d
                - (1 + 2 * t + c) * Math.pow(d, 3) / 6
                + (5 - 2 * c + 28 * t - 3 * c * c + 8 * EP2 + 24 * t * t) * Math.pow(d, 5) / 120) / cos;
        return new LatLng(Math.toDegrees(lat), Math.toDegrees(lon));
    }

    private static double meridianArc(double lat) {
        return A * ((1 - E2 / 4 - 3 * E2 * E2 / 64 - 5 * E2 * E2 * E2 / 256) * lat
                - (3 * E2 / 8 + 3 * E2 * E2 / 32 + 45 * E2 * E2 * E2 / 1024) * Math.sin(2 * lat)
                + (15 * E2 * E2 / 256 + 45 * E2 * E2 * E2 / 1024) * Math.sin(4 * lat)
                - (35 * E2 * E2 * E2 / 3072) * Math.sin(6 * lat));
    }
}
