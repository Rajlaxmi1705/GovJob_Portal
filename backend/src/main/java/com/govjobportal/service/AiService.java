package com.govjobportal.service;

import java.time.Duration;
import java.time.LocalDate;
import java.time.Period;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import com.govjobportal.dto.*;
import com.govjobportal.exception.ServiceUnavailableException;
import com.govjobportal.model.CandidateProfile;
import com.govjobportal.model.Job;
import com.govjobportal.model.JobStatus;
import com.govjobportal.repository.CandidateProfileRepository;
import com.govjobportal.repository.JobRepository;

/**
 * Calls the Anthropic Messages API from the backend, so the API key never reaches the browser.
 * The reply is general guidance; matching jobs are returned separately as verified database records.
 */
@Service
public class AiService {

    private static final Logger log = LoggerFactory.getLogger(AiService.class);
    private static final int MAX_HISTORY = 10;
    private static final Set<String> STOP_WORDS = Set.of(
            "the", "and", "for", "can", "you", "what", "which", "with", "jobs", "job", "show", "find", "about",
            "are", "how", "have", "this", "that", "apply", "please", "tell", "give", "any", "there", "from");

    private final JobRepository jobRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final String apiKey;
    private final String model;
    private final RestClient restClient;

    public AiService(JobRepository jobRepository, CandidateProfileRepository candidateProfileRepository,
                     @Value("${app.ai.api-key:}") String apiKey,
                     @Value("${app.ai.model}") String model) {
        this.jobRepository = jobRepository;
        this.candidateProfileRepository = candidateProfileRepository;
        this.apiKey = apiKey;
        this.model = model;

        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(Duration.ofSeconds(10));
        requestFactory.setReadTimeout(Duration.ofSeconds(60));
        this.restClient = RestClient.builder()
                .baseUrl("https://api.anthropic.com")
                .requestFactory(requestFactory)
                .build();
    }

    public AiStatusResponse getStatus() {
        return isConfigured()
                ? new AiStatusResponse(true, "AI assistant is available")
                : new AiStatusResponse(false, "The AI assistant is not configured on this server. "
                        + "The site owner needs to set the AI_API_KEY environment variable.");
    }

    public boolean isConfigured() {
        return apiKey != null && !apiKey.isBlank();
    }

    @Transactional(readOnly = true)
    public ChatResponse chat(Long userId, ChatRequest request) {
        if (!isConfigured()) {
            throw new ServiceUnavailableException(getStatus().message());
        }

        List<Job> matchedJobs = findRelevantJobs(request.message());
        String systemPrompt = buildSystemPrompt(userId, matchedJobs);

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("model", model);
        body.put("max_tokens", 800);
        body.put("system", systemPrompt);
        body.put("messages", buildMessages(request));

        String reply;
        try {
            Map<?, ?> response = restClient.post()
                    .uri("/v1/messages")
                    .header("x-api-key", apiKey)
                    .header("anthropic-version", "2023-06-01")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(Map.class);
            reply = extractText(response);
        } catch (RestClientException ex) {
            log.warn("AI request failed: {}", ex.getMessage());
            throw new ServiceUnavailableException("The AI assistant could not answer right now. Please try again in a minute.");
        }

        LocalDate today = LocalDate.now();
        List<JobLink> links = matchedJobs.stream()
                .map(job -> new JobLink(job.getId(), job.getTitle(), job.getOrganizationName(), job.getLastDate(),
                        JobWindowCalculator.calculate(job, today)))
                .toList();
        return new ChatResponse(reply, links);
    }

    /** Simple keyword scoring over open jobs. Good enough for a portal of this size and easy to explain. */
    private List<Job> findRelevantJobs(String message) {
        List<String> words = Arrays.stream(message.toLowerCase().split("[^a-z0-9.]+"))
                .filter(w -> w.length() >= 3 && !STOP_WORDS.contains(w))
                .toList();
        if (words.isEmpty()) {
            return List.of();
        }

        List<Job> openJobs = jobRepository.findTop50ByStatusAndLastDateGreaterThanEqualOrderByPublishedAtDesc(
                JobStatus.PUBLISHED, LocalDate.now());

        Map<Job, Integer> scores = new LinkedHashMap<>();
        for (Job job : openJobs) {
            String text = String.join(" ", job.getTitle(), job.getOrganizationName(),
                    nullToEmpty(job.getDepartment()), job.getCategory().name(), job.getMinimumEducation().name(),
                    nullToEmpty(job.getQualificationDetails()), job.getLocation(), nullToEmpty(job.getState()),
                    nullToEmpty(job.getSkills())).toLowerCase();
            int score = 0;
            for (String word : words) {
                if (text.contains(word)) {
                    score++;
                }
            }
            if (score > 0) {
                scores.put(job, score);
            }
        }
        return scores.entrySet().stream()
                .sorted(Map.Entry.<Job, Integer>comparingByValue(Comparator.reverseOrder()))
                .limit(5)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());
    }

    private String buildSystemPrompt(Long userId, List<Job> jobs) {
        StringBuilder sb = new StringBuilder();
        sb.append("""
                You are the career assistant on GovConnect, an independent job-information portal for Indian \
                government job aspirants. GovConnect is not a government website.
                Rules:
                - Help with eligibility questions, exam preparation, interview preparation and career guidance.
                - Never invent vacancies, deadlines, fees, age limits or official links. Only mention specific \
                jobs from the PORTAL JOBS list below, and say that details must be confirmed in the official notification.
                - If the list is empty or does not answer the question, say so plainly and give general guidance instead.
                - For external jobs, explain that the candidate applies on the official website, not on GovConnect.
                - Keep answers short and practical: under 200 words, plain text, simple English.
                """);

        candidateProfileRepository.findByUserId(userId).ifPresent(p -> sb.append("\nCANDIDATE PROFILE: ")
                .append(describeProfile(p)).append('\n'));

        sb.append("\nPORTAL JOBS (verified records from the GovConnect database):\n");
        if (jobs.isEmpty()) {
            sb.append("(no matching open jobs found)\n");
        }
        for (Job job : jobs) {
            sb.append("- ").append(job.getTitle()).append(" | ").append(job.getOrganizationName())
                    .append(" | category ").append(job.getCategory())
                    .append(" | minimum education ").append(job.getMinimumEducation())
                    .append(" | ages ").append(job.getMinAge() == null ? "not stated" : job.getMinAge())
                    .append("-").append(job.getMaxAge() == null ? "not stated" : job.getMaxAge())
                    .append(" | last date ").append(job.getLastDate())
                    .append(" | apply ").append(job.getApplicationMode() == com.govjobportal.model.ApplicationMode.PORTAL
                            ? "on GovConnect" : "on the official website")
                    .append(job.getOfficialNotificationUrl() == null ? "" : " | notification " + job.getOfficialNotificationUrl())
                    .append('\n');
        }
        return sb.toString();
    }

    private String describeProfile(CandidateProfile p) {
        List<String> parts = new ArrayList<>();
        if (p.getHighestEducation() != null) parts.add("education " + p.getHighestEducation());
        if (p.getStream() != null) parts.add("stream " + p.getStream());
        if (p.getDateOfBirth() != null) parts.add("age " + Period.between(p.getDateOfBirth(), LocalDate.now()).getYears());
        if (p.getState() != null) parts.add("state " + p.getState());
        if (p.getPreferredCategory() != null) parts.add("preferred category " + p.getPreferredCategory());
        return parts.isEmpty() ? "not filled in" : String.join(", ", parts);
    }

    /** The API needs alternating user/assistant turns starting with "user". */
    private List<Map<String, String>> buildMessages(ChatRequest request) {
        List<ChatMessage> history = request.history() == null ? List.of() : request.history();
        if (history.size() > MAX_HISTORY) {
            history = history.subList(history.size() - MAX_HISTORY, history.size());
        }

        List<Map<String, String>> messages = new ArrayList<>();
        String expectedRole = "user";
        for (ChatMessage m : history) {
            if (m.role().equals(expectedRole)) {
                messages.add(Map.of("role", m.role(), "content", m.content()));
                expectedRole = expectedRole.equals("user") ? "assistant" : "user";
            }
        }
        // The new question must follow an assistant turn; drop a dangling user turn if needed.
        if (!messages.isEmpty() && messages.get(messages.size() - 1).get("role").equals("user")) {
            messages.remove(messages.size() - 1);
        }
        messages.add(Map.of("role", "user", "content", request.message()));
        return messages;
    }

    private String extractText(Map<?, ?> response) {
        if (response == null || !(response.get("content") instanceof List<?> blocks)) {
            throw new ServiceUnavailableException("The AI assistant returned an empty answer");
        }
        StringBuilder text = new StringBuilder();
        for (Object block : blocks) {
            if (block instanceof Map<?, ?> map && "text".equals(map.get("type"))) {
                text.append(map.get("text"));
            }
        }
        return text.toString().trim();
    }

    private String nullToEmpty(String value) {
        return value == null ? "" : value;
    }
}
