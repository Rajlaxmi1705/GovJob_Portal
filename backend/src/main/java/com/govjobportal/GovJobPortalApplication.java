package com.govjobportal;

import java.util.TimeZone;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class GovJobPortalApplication {

    public static void main(String[] args) {
        // Deadlines are Indian dates, so "today" must mean today in India even on a UTC server.
        TimeZone.setDefault(TimeZone.getTimeZone("Asia/Kolkata"));
        SpringApplication.run(GovJobPortalApplication.class, args);
    }
}
