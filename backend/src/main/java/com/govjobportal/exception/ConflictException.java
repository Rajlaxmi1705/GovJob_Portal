package com.govjobportal.exception;

/** 409 - duplicate data, e.g. email already registered or already applied. */
public class ConflictException extends RuntimeException {

    public ConflictException(String message) {
        super(message);
    }
}
