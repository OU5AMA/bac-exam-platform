package com.examplatform.vocabulary;

import com.examplatform.auth.CurrentUserService;
import com.examplatform.user.User;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/vocabulary")
public class VocabularyController {
    private final JdbcTemplate jdbc;
    private final CurrentUserService currentUserService;
    public VocabularyController(JdbcTemplate jdbc, CurrentUserService currentUserService) {
        this.jdbc = jdbc;
        this.currentUserService = currentUserService;
    }

    @GetMapping("/mastery")
    public List<VocabularyMasteryResponse> mastery() {
        User user = currentUserService.getCurrentUser();
        return jdbc.query("""
            SELECT words.unit_number, words.id
            FROM user_vocabulary_progress progress
            JOIN vocabulary_words words ON words.id = progress.vocabulary_word_id
            WHERE progress.user_id = ? AND progress.marked_known = TRUE
            ORDER BY words.unit_number, words.id
            """, (rs, row) -> new VocabularyMasteryResponse(rs.getInt("unit_number"), rs.getLong("id")), user.getId());
    }

    @PostMapping("/unit/{unitNumber}/mastered/{wordId}")
    public ResponseEntity<Void> markMastered(@PathVariable int unitNumber, @PathVariable long wordId) {
        User user = currentUserService.getCurrentUser();
        int updated = jdbc.update("""
            INSERT INTO user_vocabulary_progress (user_id, vocabulary_word_id, status, marked_known, last_seen_at, review_count, updated_at)
            SELECT ?, id, 'KNOWN', TRUE, NOW(), 1, NOW()
            FROM vocabulary_words
            WHERE id = ? AND unit_number = ?
            ON CONFLICT (user_id, vocabulary_word_id) DO UPDATE SET
                status = 'KNOWN', marked_known = TRUE, last_seen_at = NOW(),
                review_count = user_vocabulary_progress.review_count + 1, updated_at = NOW()
            """, user.getId(), wordId, unitNumber);
        return updated == 0 ? ResponseEntity.notFound().build() : ResponseEntity.noContent().build();
    }

    @GetMapping("/unit/{unitNumber}")
    public VocabularyLessonResponse lesson(@PathVariable("unitNumber") int unitNumber) {
        if (unitNumber < 1) throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.BAD_REQUEST, "Unit number must be positive");
        List<VocabularyWordResponse> words = jdbc.query("SELECT id, unit_number, cluster, word, part_of_speech, definition, example_sentence, collocation, noun_form, adjective_form, darija_gloss FROM vocabulary_words WHERE unit_number = ? ORDER BY CASE cluster WHEN 'Energy & Initiative' THEN 1 WHEN 'Mind & Creativity' THEN 2 ELSE 3 END, word", (rs, row) -> new VocabularyWordResponse(rs.getLong("id"), rs.getInt("unit_number"), rs.getString("cluster"), rs.getString("word"), rs.getString("part_of_speech"), rs.getString("definition"), rs.getString("example_sentence"), rs.getString("collocation"), rs.getString("noun_form"), rs.getString("adjective_form"), rs.getString("darija_gloss")), unitNumber);
        if (words.isEmpty()) throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND, "Vocabulary lesson not found");
        List<VocabularyLessonResponse.Collocation> collocations = words.stream().map(w -> new VocabularyLessonResponse.Collocation(w.collocation(), w.definition())).toList();
        List<VocabularyLessonResponse.WordPair> pairs = words.stream().filter(w -> w.nounForm() != null && w.adjectiveForm() != null && w.nounForm().equalsIgnoreCase(w.word())).map(w -> new VocabularyLessonResponse.WordPair(w.nounForm(), w.adjectiveForm())).toList();
        java.util.Map<String, List<VocabularyWordResponse>> grouped = words.stream().collect(java.util.stream.Collectors.groupingBy(VocabularyWordResponse::cluster, java.util.LinkedHashMap::new, java.util.stream.Collectors.toList()));
        List<VocabularyLessonResponse.WordGroup> wordGroups = grouped.entrySet().stream().map(entry -> new VocabularyLessonResponse.WordGroup(entry.getKey(), entry.getValue())).toList();
        String unitTitle = switch (unitNumber) {
            case 1 -> "Gift of Youth";
            case 3 -> "Formal, Non-Formal and Informal Education";
            case 4 -> "Sustainable Development";
            case 5 -> "Women and Power";
            case 6 -> "Cultural Values";
            case 7 -> "Citizenship";
            case 8 -> "International Organisations";
            case 9 -> "Science and Technology";
            case 10 -> "Brain Drain";
            default -> "Unit " + unitNumber;
        };
        String context = switch (unitNumber) {
            case 3 -> UNIT_3_CONTEXT;
            case 4 -> UNIT_4_CONTEXT;
            case 5 -> UNIT_5_CONTEXT;
            case 6 -> UNIT_6_CONTEXT;
            case 7 -> UNIT_7_CONTEXT;
            case 8 -> UNIT_8_CONTEXT;
            case 9 -> UNIT_9_CONTEXT;
            case 10 -> UNIT_10_CONTEXT;
            default -> CONTEXT;
        };
        List<VocabularyLessonResponse.CommonMistake> mistakes = unitNumber >= 3 && unitNumber <= 10 ? List.of() : MISTAKES;
        return new VocabularyLessonResponse(unitNumber, unitTitle, context, words, wordGroups, collocations, mistakes, pairs);
    }

    private static final String CONTEXT = "Amina, an 18-year-old student from Casablanca, has the energy and determination to achieve her ambition of helping young people. Her creativity and curiosity led her to design an innovative reading club, and her enthusiasm soon inspired classmates to join. She is punctual, reliable, and patient when the group faces a challenge. By volunteering, they show maturity, cooperation, and tolerance while building useful skills. Amina believes that youth can bring vitality to a community and overcome obstacles together.";
    private static final String UNIT_3_CONTEXT = "Education can be formal, non-formal, or informal. In Morocco, compulsory primary and secondary education provides a foundation for lifelong learning, while higher education, vocational training, and evening classes help learners gain qualifications and practical skills. Literacy campaigns, inclusive education, and equal opportunities can reduce the gender gap and support people who are self-taught. With digital literacy and active learning, students can build human capital and contribute to their communities.";
    private static final String UNIT_4_CONTEXT = "Sustainable development depends on balancing economic growth, social equity, and environmental protection. Morocco is investing in renewable energy, including solar energy and wind power, while communities work to conserve natural resources, protect biodiversity, and reduce pollution. Recycling, reforestation, organic farming, and responsible waste management can reduce our ecological and carbon footprints. Good governance, fair trade, and social justice also support human development and help communities respond to drought, water scarcity, and climate change.";
    private static final String UNIT_5_CONTEXT = "Women's empowerment and gender equality are essential to a fair society. Women have challenged gender discrimination, stereotypes, and barriers such as the glass ceiling while seeking equal opportunities in education, leadership, and decision-making. In Morocco, legal reforms to the Moudawana have strengthened women's rights, and activists continue to advocate for dignity, financial independence, and protection from domestic violence. Strong role models, solidarity, and political participation can help build a society where everyone has the autonomy to shape their future.";
    private static final String UNIT_6_CONTEXT = "Cultural values shape how people express hospitality, generosity, and mutual respect. Morocco's cultural identity reflects rich heritage, customs, and traditions, while cultural diversity and intercultural dialogue encourage coexistence. Open-mindedness and empathy help people challenge stereotypes and prejudice, resolve conflict, and build social cohesion. Through cultural exchange and volunteerism, communities can preserve folklore and beliefs while welcoming change and learning from one another.";
    private static final String UNIT_7_CONTEXT = "Citizenship involves both rights and duties. Citizens can take part in democracy by voting, volunteering, and engaging with civil society, while respecting the rule of law and protecting public property. Civic education helps people understand the constitution, promote human rights, and hold public institutions accountable. Through community service, peaceful protest, and solidarity, people can contribute to their communities and strengthen justice, transparency, and social responsibility.";
    private static final String UNIT_8_CONTEXT = "International organisations bring countries together to address shared challenges. The United Nations and its agencies, including UNICEF, UNESCO, WHO, and UNHCR, support education, health, and refugees, while the Red Cross and other humanitarian organisations provide aid during crises. Member states use diplomacy, mediation, and peacekeeping to resolve conflicts, and international agreements depend on cooperation, human rights, and the rule of law.";
    private static final String UNIT_9_CONTEXT = "Science and technology drive innovation and discovery. Researchers test a hypothesis in a laboratory, while new tools such as artificial intelligence, robotics, and biotechnology change how people work and communicate. Digital technologies bring benefits, but cybersecurity, data privacy, and the digital divide remain important concerns. Scientific breakthroughs in medicine, space exploration, and renewable technology can improve lives when innovation is guided by evidence and bioethics.";
    private static final String UNIT_10_CONTEXT = "Brain drain occurs when skilled workers emigrate to seek better salaries, working conditions, and career advancement. Push factors such as unemployment, political instability, and limited research opportunities can encourage people to leave, while pull factors attract them to a host country. The movement can bring remittances and knowledge transfer, but it may also create shortages of expertise. Scholarships, incentives, talent retention, and brain circulation can help countries build human capital and create new opportunities.";
    private static final List<VocabularyLessonResponse.CommonMistake> MISTAKES = List.of(
        new VocabularyLessonResponse.CommonMistake("She is very energy.", "She has a lot of energy.", "Energy is a noun. Say someone is energetic, or use have energy."),
        new VocabularyLessonResponse.CommonMistake("He has tolerance to differences.", "He shows tolerance toward differences.", "Tolerance is a noun; show tolerance toward is a useful pattern."),
        new VocabularyLessonResponse.CommonMistake("He is responsible of the project.", "He is responsible for the project.", "Use responsible for.")
    );
}
