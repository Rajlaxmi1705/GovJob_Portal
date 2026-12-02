package com.govjobportal.dto;

import java.util.List;

/** reply is AI-generated guidance; matchedJobs are verified records from our own database. */
public record ChatResponse(String reply, List<JobLink> matchedJobs) {
}
