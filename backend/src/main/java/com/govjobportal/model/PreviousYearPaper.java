package com.govjobportal.model;

import java.time.LocalDateTime;

import jakarta.persistence.*;

@Entity
@Table(name = "previous_year_papers")
public class PreviousYearPaper {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String examName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private JobCategory category;

    @Column(nullable = false)
    private Integer paperYear;

    @Column(nullable = false, length = 120)
    private String subject;

    @Column(nullable = false, length = 40)
    private String language;

    /** Where the original paper came from, e.g. the commission's website. */
    @Column(nullable = false, length = 300)
    private String sourceNote;

    @Column(nullable = false, length = 255)
    private String filePath;

    @Column(nullable = false, length = 255)
    private String originalFileName;

    private Long fileSize;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "uploaded_by", nullable = false)
    private User uploadedBy;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public String getExamName() { return examName; }
    public void setExamName(String examName) { this.examName = examName; }
    public JobCategory getCategory() { return category; }
    public void setCategory(JobCategory category) { this.category = category; }
    public Integer getPaperYear() { return paperYear; }
    public void setPaperYear(Integer paperYear) { this.paperYear = paperYear; }
    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }
    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }
    public String getSourceNote() { return sourceNote; }
    public void setSourceNote(String sourceNote) { this.sourceNote = sourceNote; }
    public String getFilePath() { return filePath; }
    public void setFilePath(String filePath) { this.filePath = filePath; }
    public String getOriginalFileName() { return originalFileName; }
    public void setOriginalFileName(String originalFileName) { this.originalFileName = originalFileName; }
    public Long getFileSize() { return fileSize; }
    public void setFileSize(Long fileSize) { this.fileSize = fileSize; }
    public User getUploadedBy() { return uploadedBy; }
    public void setUploadedBy(User uploadedBy) { this.uploadedBy = uploadedBy; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
