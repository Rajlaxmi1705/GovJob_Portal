package com.govjobportal.dto;

/** result is PASS, FAIL or UNKNOWN. */
public record EligibilityCheck(String label, String result, String detail) {
}
