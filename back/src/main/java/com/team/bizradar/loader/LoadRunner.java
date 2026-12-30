package com.team.bizradar.loader;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.util.Set;

// --load.quarters=20261,20262 옵션을 주고 실행했을 때만 데이터를 적재한다
@Component
@ConditionalOnProperty("load.quarters")
@Slf4j
@RequiredArgsConstructor
public class LoadRunner implements ApplicationRunner {
    private final SeoulDataLoader loader;

    @Value("${load.quarters}")
    private Set<String> quarters;

    @Override
    public void run(ApplicationArguments args) {
        for (String quarter : quarters) {
            if (!quarter.matches("20\\d{2}[1-4]")) {
                throw new IllegalArgumentException("분기는 20262 형식으로 입력하세요 : " + quarter);
            }
        }
        long start = System.currentTimeMillis();
        loader.load(quarters);
        log.info("적재 완료 : {} ({}초)", quarters, (System.currentTimeMillis() - start) / 1000);
    }
}
