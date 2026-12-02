package com.govjobportal.service;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.govjobportal.exception.BadRequestException;
import com.govjobportal.exception.ResourceNotFoundException;

/**
 * Saves uploaded PDFs on the server's disk under app.upload-dir.
 * Files get random names so a user can never choose or guess the path.
 */
@Service
public class FileStorageService {

    private static final long MAX_SIZE_BYTES = 5L * 1024 * 1024;

    private final Path uploadRoot;

    public FileStorageService(@Value("${app.upload-dir}") String uploadDir) {
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(uploadRoot);
        } catch (IOException ex) {
            throw new UncheckedIOException("Could not create upload folder " + uploadRoot, ex);
        }
    }

    /** Validates and stores a PDF. Returns the relative path to save in the database, e.g. "resumes/uuid.pdf". */
    public String storePdf(MultipartFile file, String folder) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please choose a PDF file to upload");
        }
        if (file.getSize() > MAX_SIZE_BYTES) {
            throw new BadRequestException("File is too large. The limit is 5 MB.");
        }
        String originalName = file.getOriginalFilename() == null ? "" : file.getOriginalFilename();
        if (!originalName.toLowerCase().endsWith(".pdf")) {
            throw new BadRequestException("Only PDF files are allowed");
        }
        // The extension can be faked, so also check the file really starts like a PDF.
        try (InputStream in = file.getInputStream()) {
            String header = new String(in.readNBytes(5), StandardCharsets.US_ASCII);
            if (!header.equals("%PDF-")) {
                throw new BadRequestException("This file is not a valid PDF");
            }
        } catch (IOException ex) {
            throw new UncheckedIOException("Could not read uploaded file", ex);
        }

        String relativePath = folder + "/" + UUID.randomUUID() + ".pdf";
        Path target = uploadRoot.resolve(relativePath).normalize();
        try (InputStream in = file.getInputStream()) {
            Files.createDirectories(target.getParent());
            Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException ex) {
            throw new UncheckedIOException("Could not save uploaded file", ex);
        }
        return relativePath;
    }

    public Resource load(String relativePath) {
        Path file = resolveSafely(relativePath);
        if (!Files.exists(file)) {
            throw new ResourceNotFoundException("File not found on the server");
        }
        return new FileSystemResource(file);
    }

    public void delete(String relativePath) {
        if (relativePath == null) {
            return;
        }
        try {
            Files.deleteIfExists(resolveSafely(relativePath));
        } catch (IOException ex) {
            // A leftover file is not worth failing the user's request over.
        }
    }

    /** Blocks paths like "../../etc/passwd" from escaping the upload folder. */
    private Path resolveSafely(String relativePath) {
        Path file = uploadRoot.resolve(relativePath).normalize();
        if (!file.startsWith(uploadRoot)) {
            throw new BadRequestException("Invalid file path");
        }
        return file;
    }
}
