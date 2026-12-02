package com.govjobportal.controller;

import java.nio.charset.StandardCharsets;

import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

import com.govjobportal.service.FileDownload;

/** Builds a "download this PDF" response with a safe file name. */
final class DownloadResponses {

    private DownloadResponses() {
    }

    static ResponseEntity<Resource> pdf(FileDownload file) {
        String name = file.fileName() == null || file.fileName().isBlank() ? "document.pdf" : file.fileName();
        ContentDisposition disposition = ContentDisposition.attachment().filename(name, StandardCharsets.UTF_8).build();
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .body(file.resource());
    }
}
