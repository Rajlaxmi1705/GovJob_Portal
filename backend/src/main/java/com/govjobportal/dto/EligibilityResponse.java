package com.govjobportal.dto;

import java.util.List;

public record EligibilityResponse(boolean likelyEligible, List<EligibilityCheck> checks, String note) {
}
