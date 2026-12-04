package com.examplatform.grammar;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Method;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class GrammarExercisesControllerTest {
    private GrammarExercisesController controller;
    private Method matches;

    @BeforeEach
    void setUp() throws Exception {
        controller = new GrammarExercisesController(null, null, null, null, null);
        matches = GrammarExercisesController.class.getDeclaredMethod("matches", String.class, List.class);
        matches.setAccessible(true);
    }

    @Test
    void singleBlankExactMatch() throws Exception {
        assertMatches("has arrived", "has arrived");
    }

    @Test
    void singleBlankDifferentCase() throws Exception {
        assertMatches("HAS ARRIVED", "has arrived");
    }

    @Test
    void singleBlankTrailingPeriod() throws Exception {
        assertMatches("has arrived.", "has arrived");
    }

    @Test
    void singleBlankTrailingExclamation() throws Exception {
        assertMatches("has arrived!", "has arrived");
    }

    @Test
    void singleBlankExtraInternalWhitespace() throws Exception {
        assertMatches("has   already   arrived", "has already arrived");
    }

    @Test
    void singleBlankWrongWord() throws Exception {
        assertNotMatches("has departed", "has arrived");
    }

    @Test
    void twoBlanksBothCorrect() throws Exception {
        assertMatches("Has / arrived", "Has / arrived");
    }

    @Test
    void twoBlanksFirstWrong() throws Exception {
        assertNotMatches("Have / arrived", "Has / arrived");
    }

    @Test
    void twoBlanksSecondWrong() throws Exception {
        assertNotMatches("Has / departed", "Has / arrived");
    }

    @Test
    void twoBlanksWhitespacePaddedPart() throws Exception {
        assertMatches("  HAS  /   arrived  ", "Has / arrived");
    }

    @Test
    void contractionNotListedIsRejected() throws Exception {
        assertNotMatches("hasn't arrived", "has not arrived");
    }

    @Test
    void contractionListedIsAccepted() throws Exception {
        assertMatches("hasn't arrived", "has not arrived", "hasn't arrived");
    }

    private void assertMatches(String actual, String... accepted) throws Exception {
        assertTrue((boolean) matches.invoke(controller, actual, List.of(accepted)));
    }

    private void assertNotMatches(String actual, String... accepted) throws Exception {
        assertFalse((boolean) matches.invoke(controller, actual, List.of(accepted)));
    }
}
