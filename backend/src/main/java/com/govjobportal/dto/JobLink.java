package com.govjobportal.dto;

import java.time.LocalDate;

public record JobLink(Long id, String title, String organizationName, LocalDate lastDate, String windowStatus) {
}
