package com.govjobportal.controller;

import org.springframework.core.io.Resource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.govjobportal.dto.PageResponse;
import com.govjobportal.dto.PaperResponse;
import com.govjobportal.model.JobCategory;
import com.govjobportal.service.PaperService;

@RestController
@RequestMapping("/api/papers")
public class PaperController {

    private final PaperService paperService;

    public PaperController(PaperService paperService) {
        this.paperService = paperService;
    }

    /** Public list with filters. */
    @GetMapping
    public PageResponse<PaperResponse> search(@RequestParam(required = false) String keyword,
                                              @RequestParam(required = false) JobCategory category,
                                              @RequestParam(required = false) Integer year,
                                              @RequestParam(required = false) String language,
                                              @RequestParam(defaultValue = "0") int page,
                                              @RequestParam(defaultValue = "20") int size) {
        return paperService.search(keyword, category, year, language, page, size);
    }

    /** Requires login (any role), see SecurityConfig. */
    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> download(@PathVariable Long id) {
        return DownloadResponses.pdf(paperService.download(id));
    }
}
