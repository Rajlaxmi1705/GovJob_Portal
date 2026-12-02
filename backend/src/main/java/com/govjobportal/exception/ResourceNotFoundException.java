package com.govjobportal.exception;

/** 404 - the record does not exist, or belongs to someone else. */
public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String message) {
        super(message);
    }
}
