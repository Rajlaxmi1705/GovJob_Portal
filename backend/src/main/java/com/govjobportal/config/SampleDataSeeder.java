package com.govjobportal.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.govjobportal.model.JobCategory;
import com.govjobportal.model.MockQuestion;
import com.govjobportal.model.MockTest;
import com.govjobportal.repository.MockTestRepository;

/**
 * Creates ONE practice test on first start so the mock test feature can be tried immediately.
 * It is marked sample=true and labelled "Sample" in the UI. The questions are general aptitude and
 * general-knowledge questions written for this project, not copied from any official exam.
 * No jobs or question papers are ever seeded: those must be real.
 */
@Component
public class SampleDataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(SampleDataSeeder.class);

    private final MockTestRepository mockTestRepository;
    private final boolean enabled;

    public SampleDataSeeder(MockTestRepository mockTestRepository,
                            @Value("${app.seed.sample-mock-test:true}") boolean enabled) {
        this.mockTestRepository = mockTestRepository;
        this.enabled = enabled;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!enabled || mockTestRepository.existsBySampleTrue()) {
            return;
        }

        MockTest test = new MockTest();
        test.setTitle("General Aptitude Practice Set");
        test.setCategory(JobCategory.SSC);
        test.setDescription("A short practice set covering arithmetic, reasoning, English and general awareness. "
                + "Written for GovConnect; not taken from an official exam paper.");
        test.setDurationMinutes(15);
        test.setSample(true);

        add(test, "What is 15% of 240?", "32", "36", "40", "42", "B",
                "15% of 240 = 0.15 x 240 = 36.");
        add(test, "What is the simple interest on Rs 5,000 at 8% per year for 3 years?",
                "Rs 1,000", "Rs 1,200", "Rs 1,400", "Rs 1,600", "B",
                "Simple interest = P x R x T / 100 = 5000 x 8 x 3 / 100 = Rs 1,200.");
        add(test, "A train running at 54 km/h passes a pole in 20 seconds. How long is the train?",
                "250 m", "270 m", "300 m", "320 m", "C",
                "54 km/h = 15 m/s. Length = speed x time = 15 x 20 = 300 m.");
        add(test, "If A : B = 2 : 3 and B : C = 4 : 5, what is A : C?", "8 : 15", "2 : 5", "4 : 5", "3 : 5", "A",
                "A : B : C = 8 : 12 : 15, so A : C = 8 : 15.");
        add(test, "Find the next number: 2, 6, 12, 20, 30, ?", "40", "42", "44", "48", "B",
                "The differences are 4, 6, 8, 10, so the next difference is 12: 30 + 12 = 42.");
        add(test, "Choose the word closest in meaning to ABUNDANT.", "Scarce", "Plentiful", "Hidden", "Fragile", "B",
                "Abundant means existing in large quantities, i.e. plentiful.");
        add(test, "Choose the word opposite in meaning to TRANSPARENT.", "Clear", "Opaque", "Bright", "Visible", "B",
                "Transparent lets light through; opaque does not.");
        add(test, "Article 21 of the Constitution of India deals with:",
                "Right to equality", "Protection of life and personal liberty",
                "Freedom of religion", "Right to constitutional remedies", "B",
                "Article 21: no person shall be deprived of life or personal liberty except by procedure established by law.");
        add(test, "Fundamental Duties were added to the Constitution of India by which amendment?",
                "24th Amendment", "42nd Amendment", "44th Amendment", "52nd Amendment", "B",
                "The 42nd Amendment (1976) added Part IV-A with the Fundamental Duties.");
        add(test, "Who appoints the Governor of a state in India?",
                "The Chief Minister", "The Prime Minister", "The President", "The Chief Justice of India", "C",
                "Under Article 155, the Governor is appointed by the President.");
        add(test, "In which year was the Reserve Bank of India established?", "1935", "1947", "1949", "1950", "A",
                "The RBI began operations on 1 April 1935 under the RBI Act, 1934.");
        add(test, "What is the chemical symbol for sodium?", "S", "So", "Sd", "Na", "D",
                "Na comes from sodium's Latin name, natrium.");

        mockTestRepository.save(test);
        log.info("Created the sample practice test (marked as sample content)");
    }

    private void add(MockTest test, String text, String a, String b, String c, String d,
                     String correct, String explanation) {
        MockQuestion q = new MockQuestion();
        q.setQuestionText(text);
        q.setOptionA(a);
        q.setOptionB(b);
        q.setOptionC(c);
        q.setOptionD(d);
        q.setCorrectOption(correct);
        q.setExplanation(explanation);
        test.addQuestion(q);
    }
}
