package com.govjobportal.dto;

public record PlatformStatsResponse(long openJobs, long publishedJobs, long candidates, long recruiters,
                                    long papers, long mockTests) {
}
