package com.govjobportal.service;

/** Small helpers for cleaning optional text fields before saving them. */
public final class TextUtils {

    private TextUtils() {
    }

    /** Trims the value and turns empty strings into null, so the database holds NULL instead of "". */
    public static String clean(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    public static boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    /** "UNDER_REVIEW" -> "Under review" for messages shown to users. */
    public static String readable(Enum<?> value) {
        String text = value.name().replace('_', ' ').toLowerCase();
        return Character.toUpperCase(text.charAt(0)) + text.substring(1);
    }
}
