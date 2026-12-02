package com.govjobportal.model;

import java.time.LocalDate;
import java.time.LocalDateTime;

import jakarta.persistence.*;

@Entity
@Table(name = "candidate_profiles")
public class CandidateProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    private LocalDate dateOfBirth;

    @Column(length = 20)
    private String gender;

    @Column(length = 60)
    private String state;

    @Column(length = 80)
    private String city;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private EducationLevel highestEducation;

    @Column(length = 100)
    private String stream;

    private Integer graduationYear;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private JobCategory preferredCategory;

    @Column(length = 500)
    private String skills;

    /** Path of the stored resume inside the upload folder, e.g. "resumes/uuid.pdf". */
    @Column(length = 255)
    private String resumePath;

    @Column(length = 255)
    private String resumeOriginalName;

    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    void touch() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public LocalDate getDateOfBirth() { return dateOfBirth; }
    public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }
    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public EducationLevel getHighestEducation() { return highestEducation; }
    public void setHighestEducation(EducationLevel highestEducation) { this.highestEducation = highestEducation; }
    public String getStream() { return stream; }
    public void setStream(String stream) { this.stream = stream; }
    public Integer getGraduationYear() { return graduationYear; }
    public void setGraduationYear(Integer graduationYear) { this.graduationYear = graduationYear; }
    public JobCategory getPreferredCategory() { return preferredCategory; }
    public void setPreferredCategory(JobCategory preferredCategory) { this.preferredCategory = preferredCategory; }
    public String getSkills() { return skills; }
    public void setSkills(String skills) { this.skills = skills; }
    public String getResumePath() { return resumePath; }
    public void setResumePath(String resumePath) { this.resumePath = resumePath; }
    public String getResumeOriginalName() { return resumeOriginalName; }
    public void setResumeOriginalName(String resumeOriginalName) { this.resumeOriginalName = resumeOriginalName; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
