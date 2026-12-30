package com.team.bizradar.loader;

import com.team.bizradar.dto.seoul.SalesRowDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.json.JsonMapper;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class SeoulApiClientTests {
    private static final String SERVICE = "VwsmTrdarSelngQq";
    private MockRestServiceServer server;
    private SeoulApiClient client;

    @BeforeEach
    void setUp() {
        RestClient.Builder builder = RestClient.builder();
        server = MockRestServiceServer.bindTo(builder).build();
        client = new SeoulApiClient(builder.build(), JsonMapper.builder().build());
        ReflectionTestUtils.setField(client, "baseUrl", "http://seoul.test");
        ReflectionTestUtils.setField(client, "apiKey", "KEY");
    }

    private void respond(String path, String body) {
        server.expect(requestTo("http://seoul.test/KEY/json/" + SERVICE + path))
                .andRespond(withSuccess(body, MediaType.APPLICATION_JSON));
    }

    private static String page(int total, String amount) {
        return """
                {"%s":{"list_total_count":%d,"RESULT":{"CODE":"INFO-000","MESSAGE":"ok"},
                "row":[{"TRDAR_CD":"3110008","THSMON_SELNG_AMT":%s,"UNKNOWN":1}]}}""".formatted(SERVICE, total, amount);
    }

    @Test
    void 여러_페이지를_끝까지_읽고_큰_금액도_그대로_변환한다() {
        respond("/1/1000/20262", page(1001, "5.03135509E10"));
        respond("/1001/2000/20262", page(1001, "7.0"));
        List<SalesRowDto> rows = new ArrayList<>();
        client.fetchAll(SERVICE, "20262", SalesRowDto.class, rows::addAll);
        server.verify();
        assertEquals(List.of(50313550900L, 7L), rows.stream().map(SalesRowDto::getSalesAmount).toList());
    }

    @Test
    void 데이터가_없으면_저장하지_않고_끝난다() {
        respond("/1/1000/20264", "{\"RESULT\":{\"CODE\":\"INFO-200\",\"MESSAGE\":\"없음\"}}");
        client.fetchAll(SERVICE, "20264", SalesRowDto.class, rows -> fail());
    }

    @Test
    void XML_오류는_코드를_알려주고_인증키는_숨긴다() {
        respond("/1/1000/20262", "<RESULT><CODE>INFO-100</CODE><MESSAGE>인증키</MESSAGE></RESULT>");
        var e = assertThrows(SeoulApiException.class,
                () -> client.fetchAll(SERVICE, "20262", SalesRowDto.class, rows -> fail()));
        assertTrue(e.getMessage().contains("INFO-100"));
        assertFalse(e.getMessage().contains("KEY"));
    }
}
