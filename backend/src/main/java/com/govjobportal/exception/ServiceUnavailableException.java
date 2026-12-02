package com.govjobportal.exception;

/** 503 - an optional external service (the AI assistant) is not available. */
public class ServiceUnavailableException extends RuntimeException {

    public ServiceUnavailableException(String message) {
        super(message);
    }
}
