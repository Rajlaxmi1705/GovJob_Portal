package com.govjobportal.service;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.govjobportal.dto.PageResponse;
import com.govjobportal.dto.PaperResponse;
import com.govjobportal.dto.PaperUploadRequest;
import com.govjobportal.exception.ResourceNotFoundException;
import com.govjobportal.model.JobCategory;
import com.govjobportal.model.PreviousYearPaper;
import com.govjobportal.model.RecruiterProfile;
import com.govjobportal.repository.PreviousYearPaperRepository;
import com.govjobportal.repository.RecruiterProfileRepository;
import com.govjobportal.repository.UserRepository;

/** Question papers are real PDF uploads by recruiters, each with a stated source. No placeholder links. */
@Service
public class PaperService {

    private final PreviousYearPaperRepository paperRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final UserRepository userRepository;
    private final FileStorageService fileStorageService;

    public PaperService(PreviousYearPaperRepository paperRepository,
                        RecruiterProfileRepository recruiterProfileRepository,
                        UserRepository userRepository, FileStorageService fileStorageService) {
        this.paperRepository = paperRepository;
        this.recruiterProfileRepository = recruiterProfileRepository;
        this.userRepository = userRepository;
        this.fileStorageService = fileStorageService;
    }

    @Transactional(readOnly = true)
    public PageResponse<PaperResponse> search(String keyword, JobCategory category, Integer year, String language,
                                              int page, int size) {
        Specification<PreviousYearPaper> spec = (root, query, cb) -> cb.conjunction();

        if (TextUtils.hasText(keyword)) {
            String like = "%" + keyword.trim().toLowerCase() + "%";
            Specification<PreviousYearPaper> byKeyword = (root, query, cb) -> cb.or(
                    cb.like(cb.lower(root.<String>get("examName")), like),
                    cb.like(cb.lower(root.<String>get("subject")), like));
            spec = spec.and(byKeyword);
        }
        if (category != null) {
            Specification<PreviousYearPaper> byCategory = (root, query, cb) -> cb.equal(root.get("category"), category);
            spec = spec.and(byCategory);
        }
        if (year != null) {
            Specification<PreviousYearPaper> byYear = (root, query, cb) -> cb.equal(root.get("paperYear"), year);
            spec = spec.and(byYear);
        }
        if (TextUtils.hasText(language)) {
            String lang = language.trim().toLowerCase();
            Specification<PreviousYearPaper> byLanguage = (root, query, cb) ->
                    cb.equal(cb.lower(root.<String>get("language")), lang);
            spec = spec.and(byLanguage);
        }

        PageRequest pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50),
                Sort.by(Sort.Direction.DESC, "paperYear").and(Sort.by("examName")));
        Page<PreviousYearPaper> result = paperRepository.findAll(spec, pageable);
        return PageResponse.of(result, toResponses(result.getContent()));
    }

    @Transactional(readOnly = true)
    public List<PaperResponse> getMyPapers(Long recruiterId) {
        return toResponses(paperRepository.findByUploadedByIdOrderByCreatedAtDesc(recruiterId));
    }

    @Transactional
    public PaperResponse upload(Long recruiterId, PaperUploadRequest r, MultipartFile file) {
        String path = fileStorageService.storePdf(file, "papers");

        PreviousYearPaper paper = new PreviousYearPaper();
        paper.setExamName(r.examName().trim());
        paper.setCategory(r.category());
        paper.setPaperYear(r.year());
        paper.setSubject(r.subject().trim());
        paper.setLanguage(r.language().trim());
        paper.setSourceNote(r.sourceNote().trim());
        paper.setFilePath(path);
        paper.setOriginalFileName(file.getOriginalFilename());
        paper.setFileSize(file.getSize());
        paper.setUploadedBy(userRepository.getReferenceById(recruiterId));
        return toResponses(List.of(paperRepository.save(paper))).get(0);
    }

    @Transactional
    public void delete(Long recruiterId, Long paperId) {
        PreviousYearPaper paper = paperRepository.findByIdAndUploadedById(paperId, recruiterId)
                .orElseThrow(() -> new ResourceNotFoundException("Paper not found"));
        paperRepository.delete(paper);
        fileStorageService.delete(paper.getFilePath());
    }

    @Transactional(readOnly = true)
    public FileDownload download(Long paperId) {
        PreviousYearPaper paper = paperRepository.findById(paperId)
                .orElseThrow(() -> new ResourceNotFoundException("Paper not found"));
        return new FileDownload(fileStorageService.load(paper.getFilePath()), paper.getOriginalFileName());
    }

    private List<PaperResponse> toResponses(List<PreviousYearPaper> papers) {
        Set<Long> uploaderIds = papers.stream().map(p -> p.getUploadedBy().getId()).collect(Collectors.toSet());
        Map<Long, String> organizations = uploaderIds.isEmpty() ? Map.of()
                : recruiterProfileRepository.findByUserIdIn(uploaderIds).stream()
                        .collect(Collectors.toMap(p -> p.getUser().getId(), RecruiterProfile::getOrganizationName, (a, b) -> a));

        return papers.stream()
                .map(p -> new PaperResponse(p.getId(), p.getExamName(), p.getCategory(), p.getPaperYear(),
                        p.getSubject(), p.getLanguage(), p.getSourceNote(), p.getOriginalFileName(), p.getFileSize(),
                        organizations.getOrDefault(p.getUploadedBy().getId(), "Recruiter"), p.getCreatedAt()))
                .toList();
    }
}
