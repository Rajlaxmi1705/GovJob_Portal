package com.govjobportal.service;

import org.springframework.core.io.Resource;

/** A stored file plus the name the user should see when downloading it. */
public record FileDownload(Resource resource, String fileName) {
}
