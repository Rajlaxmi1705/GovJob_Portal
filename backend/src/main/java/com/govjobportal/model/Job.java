package com.govjobportal.model;

import java.time.LocalDate;
import java.time.LocalDateTime;

import jakarta.persistence.*;

@Entity
@Table(name = "jobs", indexes = {
        @Index(name = "idx_jobs_status", columnList = "status"),
        @Index(name = "idx_jobs_category", columnList = "category"),
        @Index(name = "idx_jobs_last_date", columnList = "last_date")
})
public class Job {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** The recruiter who owns this posting. Only this user may edit or delete it. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "recruiter_id", nullable = false)
    private User recruiter;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, length = 200)
    private String organizationName;

    @Column(length = 150)
    private String department;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private JobCategory category;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    /** Lowest education level accepted. Used by the qualification filter. */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EducationLevel minimumEducation;

    @Column(columnDefinition = "TEXT")
    private String qualificationDetails;

    @Column(length = 500)
    private String skills;

    @Column(length = 100)
    private String experience;

    @Column(nullable = false, length = 150)
    private String location;

    @Column(length = 60)
    private String state;

    private Integer vacancies;

    @Column(length = 100)
    private String salary;

    private Integer minAge;

    private Integer maxAge;

    @Column(columnDefinition = "TEXT")
    private String ageRelaxation;

    @Column(columnDefinition = "TEXT")
    private String selectionProcess;

    @Column(length = 150)
    private String applicationFee;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private JobType jobType;

    /** PORTAL = apply through GovConnect, EXTERNAL = apply on the official website. */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ApplicationMode applicationMode;

    @Column(length = 500)
    private String officialNotificationUrl;

    @Column(length = 500)
    private String externalApplyUrl;

    @Column(nullable = false)
    private LocalDate applicationStartDate;

    @Column(nullable = false)
    private LocalDate lastDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private JobStatus status;

    private LocalDateTime publishedAt;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    @PrePersist
    void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = createdAt;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getRecruiter() { return recruiter; }
    public void setRecruiter(User recruiter) { this.recruiter = recruiter; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getOrganizationName() { return organizationName; }
    public void setOrganizationName(String organizationName) { this.organizationName = organizationName; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public JobCategory getCategory() { return category; }
    public void setCategory(JobCategory category) { this.category = category; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public EducationLevel getMinimumEducation() { return minimumEducation; }
    public void setMinimumEducation(EducationLevel minimumEducation) { this.minimumEducation = minimumEducation; }
    public String getQualificationDetails() { return qualificationDetails; }
    public void setQualificationDetails(String qualificationDetails) { this.qualificationDetails = qualificationDetails; }
    public String getSkills() { return skills; }
    public void setSkills(String skills) { this.skills = skills; }
    public String getExperience() { return experience; }
    public void setExperience(String experience) { this.experience = experience; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }
    public Integer getVacancies() { return vacancies; }
    public void setVacancies(Integer vacancies) { this.vacancies = vacancies; }
    public String getSalary() { return salary; }
    public void setSalary(String salary) { this.salary = salary; }
    public Integer getMinAge() { return minAge; }
    public void setMinAge(Integer minAge) { this.minAge = minAge; }
    public Integer getMaxAge() { return maxAge; }
    public void setMaxAge(Integer maxAge) { this.maxAge = maxAge; }
    public String getAgeRelaxation() { return ageRelaxation; }
    public void setAgeRelaxation(String ageRelaxation) { this.ageRelaxation = ageRelaxation; }
    public String getSelectionProcess() { return selectionProcess; }
    public void setSelectionProcess(String selectionProcess) { this.selectionProcess = selectionProcess; }
    public String getApplicationFee() { return applicationFee; }
    public void setApplicationFee(String applicationFee) { this.applicationFee = applicationFee; }
    public JobType getJobType() { return jobType; }
    public void setJobType(JobType jobType) { this.jobType = jobType; }
    public ApplicationMode getApplicationMode() { return applicationMode; }
    public void setApplicationMode(ApplicationMode applicationMode) { this.applicationMode = applicationMode; }
    public String getOfficialNotificationUrl() { return officialNotificationUrl; }
    public void setOfficialNotificationUrl(String officialNotificationUrl) { this.officialNotificationUrl = officialNotificationUrl; }
    public String getExternalApplyUrl() { return externalApplyUrl; }
    public void setExternalApplyUrl(String externalApplyUrl) { this.externalApplyUrl = externalApplyUrl; }
    public LocalDate getApplicationStartDate() { return applicationStartDate; }
    public void setApplicationStartDate(LocalDate applicationStartDate) { this.applicationStartDate = applicationStartDate; }
    public LocalDate getLastDate() { return lastDate; }
    public void setLastDate(LocalDate lastDate) { this.lastDate = lastDate; }
    public JobStatus getStatus() { return status; }
    public void setStatus(JobStatus status) { this.status = status; }
    public LocalDateTime getPublishedAt() { return publishedAt; }
    public void setPublishedAt(LocalDateTime publishedAt) { this.publishedAt = publishedAt; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
