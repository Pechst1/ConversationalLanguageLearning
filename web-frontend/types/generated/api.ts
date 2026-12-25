/** Generated from app.main.create_app().openapi(). Run npm run types:generate. */
export interface paths {
    "/api/v1/achievements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Achievements
         * @description Return all available achievement definitions.
         */
        get: operations["list_achievements_api_v1_achievements_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/achievements/check": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Check Achievements
         * @description Compatibility endpoint; normal clients unlock automatically on read.
         */
        post: operations["check_achievements_api_v1_achievements_check_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/achievements/my": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get My Achievements
         * @description Return the authenticated user's achievement progress.
         */
        get: operations["get_my_achievements_api_v1_achievements_my_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/analytics/client-error": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Record Client Error
         * @description First-party crash intake for the web/native shell.
         */
        post: operations["record_client_error_api_v1_analytics_client_error_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/analytics/client-error/anonymous": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Record Anonymous Client Error
         * @description Crash intake for the signed-out shell (onboarding, sign-in, placement).
         */
        post: operations["record_anonymous_client_error_api_v1_analytics_client_error_anonymous_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/analytics/errors": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Error Patterns
         * @description Return the most common learner errors.
         */
        get: operations["read_error_patterns_api_v1_analytics_errors_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/analytics/errors/list": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Error List
         * @description Return detailed list of all tracked errors with SRS data.
         */
        get: operations["read_error_list_api_v1_analytics_errors_list_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/analytics/errors/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Error Summary
         * @description Return Anki-like summary of user errors for progress tracking.
         */
        get: operations["read_error_summary_api_v1_analytics_errors_summary_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/analytics/pilot-cohorts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Pilot Cohorts
         * @description S6: return on day 1, 3, 7 and 14 per sign-up week, from the ledger.
         */
        get: operations["read_pilot_cohorts_api_v1_analytics_pilot_cohorts_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/analytics/pilot-daily": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Pilot Daily
         * @description Return one learner-day ledger for pilot operations.
         */
        get: operations["read_pilot_daily_api_v1_analytics_pilot_daily_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/analytics/pilot-forge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Pilot Forge
         * @description WP-S8 «La Forge»: per-rule speed, séance health, latency — 7 and 30 days, per band.
         */
        get: operations["read_pilot_forge_api_v1_analytics_pilot_forge_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/analytics/pilot-gold": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Pilot Gold
         * @description Package O-1 «L'or» in shadow: §18's numbers against §5's targets, read live.
         */
        get: operations["read_pilot_gold_api_v1_analytics_pilot_gold_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/analytics/pilot-memos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Pilot Memos
         * @description Package V stage 4: the memo's candidates and confirmed answers, newest first.
         */
        get: operations["read_pilot_memos_api_v1_analytics_pilot_memos_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/analytics/pilot-memos/{memo_id}/revoke": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Revoke Pilot Memo
         * @description Package V stage 4: end a memo; every answer it settled is superseded and its gold voided.
         */
        post: operations["revoke_pilot_memo_api_v1_analytics_pilot_memos__memo_id__revoke_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/analytics/pilot-ops": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Pilot Operations
         * @description Return the pilot's cost and generated-content health guardrails.
         */
        get: operations["read_pilot_operations_api_v1_analytics_pilot_ops_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/analytics/statistics": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Statistics
         * @description Return rolling analytics windows for charts.
         */
        get: operations["read_statistics_api_v1_analytics_statistics_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/analytics/streak": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Streak
         * @description Return the streak and «Vos sceaux», read from the same rows (WP-D5).
         */
        get: operations["read_streak_api_v1_analytics_streak_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/analytics/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Analytics Summary
         * @description Return top-line learner metrics.
         */
        get: operations["read_analytics_summary_api_v1_analytics_summary_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/analytics/vocabulary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Vocabulary Heatmap
         * @description Return vocabulary mastery counts by state.
         */
        get: operations["read_vocabulary_heatmap_api_v1_analytics_vocabulary_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/anki/due-cards": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Due Cards
         * @description Get vocabulary cards that are due for review.
         *
         *     Args:
         *         limit: Maximum number of cards to return
         *         scheduler_type: Filter by scheduler ('anki' or 'fsrs')
         *
         *     Returns cards due for review with their vocabulary information.
         */
        get: operations["get_due_cards_api_v1_anki_due_cards_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/anki/import": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Import Anki Cards
         * @description Import Anki cards from a CSV file.
         *
         *     Upload your Anki deck export (CSV format) to import French-German vocabulary cards.
         *     The system will automatically:
         *     - Detect French and German content
         *     - Create paired cards (French↔German)
         *     - Preserve your existing review progress
         *     - Maintain synchronization with Anki
         */
        post: operations["import_anki_cards_api_v1_anki_import_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/anki/import/text": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Import Anki Cards Text
         * @description Import Anki cards from CSV text content.
         *
         *     Alternative endpoint for importing cards by pasting CSV content directly.
         *     Useful for smaller imports or when file upload is not convenient.
         */
        post: operations["import_anki_cards_text_api_v1_anki_import_text_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/anki/rehydrate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Rehydrate From Last Import
         * @description Re-import the most recent saved Anki CSV for the current user.
         *
         *     Useful if the database was reset or vocabulary rows were lost.
         */
        post: operations["rehydrate_from_last_import_api_v1_anki_rehydrate_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/anki/review": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Submit Anki Review
         * @description Submit a review for an imported Anki card using SM-2 scheduling.
         */
        post: operations["submit_anki_review_api_v1_anki_review_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/anki/statistics": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Anki Statistics
         * @description Get statistics about imported Anki cards and review progress.
         *
         *     Returns detailed statistics about:
         *     - Total imported vocabulary
         *     - French→German vs German→French cards
         *     - Paired card relationships
         *     - Review performance by scheduler type
         */
        get: operations["get_anki_statistics_api_v1_anki_statistics_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/appels/{call_id}/answer": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Answer Call */
        post: operations["answer_call_api_v1_appels__call_id__answer_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/appels/{call_id}/decline": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Decline Call */
        post: operations["decline_call_api_v1_appels__call_id__decline_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/appels/{call_id}/hang-up": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Hang Up Call */
        post: operations["hang_up_call_api_v1_appels__call_id__hang_up_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/appels/{call_id}/say": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Say On Call */
        post: operations["say_on_call_api_v1_appels__call_id__say_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/appels/today": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Call Today
         * @description Today's call (ringing, live, ended or missed), or ``{"call": null}``.
         */
        get: operations["call_today_api_v1_appels_today_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/almanac": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Almanac */
        get: operations["get_almanac_api_v1_atelier_almanac_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/attempts/{attempt_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Attempt */
        get: operations["get_attempt_api_v1_atelier_attempts__attempt_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/attempts/{attempt_id}/ai-review": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Request Attempt Ai Review */
        post: operations["request_attempt_ai_review_api_v1_atelier_attempts__attempt_id__ai_review_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/attempts/{attempt_id}/repair": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Repair Attempt */
        post: operations["repair_attempt_api_v1_atelier_attempts__attempt_id__repair_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/attempts/{attempt_id}/reveal": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Reveal Attempt Solution
         * @description Owner 2026-11-13: «Show the solution» spends the second chance; the correction comes whole.
         */
        post: operations["reveal_attempt_solution_api_v1_atelier_attempts__attempt_id__reveal_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/errata/{error_id}/attempt": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Submit Erratum Review Attempt */
        post: operations["submit_erratum_review_attempt_api_v1_atelier_errata__error_id__attempt_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/errata/{error_id}/review": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Review Erratum */
        post: operations["review_erratum_api_v1_atelier_errata__error_id__review_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/errata/{error_id}/task": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Erratum Review Task */
        get: operations["get_erratum_review_task_api_v1_atelier_errata__error_id__task_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/exercises/report": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Report Exercise */
        post: operations["report_exercise_api_v1_atelier_exercises_report_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/forge/eclair": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Start Eclair */
        post: operations["start_eclair_api_v1_atelier_forge_eclair_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/forge/eclair/{eclair_id}/finish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Finish Eclair */
        post: operations["finish_eclair_api_v1_atelier_forge_eclair__eclair_id__finish_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/forge/map": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Grammar Map */
        get: operations["get_grammar_map_api_v1_atelier_forge_map_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/forge/map/opened": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Record Grammar Map Opened */
        post: operations["record_grammar_map_opened_api_v1_atelier_forge_map_opened_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/forge/sessions/{session_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Forge Session */
        get: operations["get_forge_session_api_v1_atelier_forge_sessions__session_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/forge/state": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Forge State */
        get: operations["get_forge_state_api_v1_atelier_forge_state_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/forge/test-out": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Start Test Out */
        post: operations["start_test_out_api_v1_atelier_forge_test_out_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/gloss": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Gloss In Context
         * @description The meaning of one French word *as used in its sentence*, for the word-help sheet.
         *
         *     The catalogue (``/vocabulary/lookup``) knows dictionary entries; a news word or an
         *     inflected form («grévistes», «plagiat», «spectateurs») misses it, and the sheet used
         *     to fall back to translating the whole line. Here the model reads the word in its
         *     sentence and answers with its dictionary form (``lemma``), a meaning of one to four
         *     words in the learner's own language (``gloss``, the ``/translate`` rule) and the
         *     sentence's translation (``translation``). Best-effort like ``/translate``: empty
         *     strings when the model fails, and the sheet falls back to the sentence.
         */
        post: operations["gloss_in_context_api_v1_atelier_gloss_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Start Session */
        post: operations["start_session_api_v1_atelier_sessions_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/sessions/{session_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Session */
        get: operations["get_session_api_v1_atelier_sessions__session_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/sessions/{session_id}/attempts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Submit Attempt */
        post: operations["submit_attempt_api_v1_atelier_sessions__session_id__attempts_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/sessions/{session_id}/complete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Complete Session */
        post: operations["complete_session_api_v1_atelier_sessions__session_id__complete_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/sessions/{session_id}/exit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Exit Session
         * @description WP-S8: the learner closed an unfinished forge séance («forge_abandoned»).
         *
         *     The séance stays open (a bare start resumes it); only the event is written,
         *     once. A completed, finished or legacy séance writes nothing.
         */
        post: operations["exit_session_api_v1_atelier_sessions__session_id__exit_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/sessions/active": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Active Session */
        get: operations["get_active_session_api_v1_atelier_sessions_active_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/today": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Today */
        get: operations["get_today_api_v1_atelier_today_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/translate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Translate For Learner
         * @description On-demand French -> learner's-language translation for any learner-facing line.
         *
         *     The target is the account's ``native_language`` (German for a German
         *     learner, English as the floor), never a fixed English: the help sheet
         *     quotes this line under the French one, and a translation the learner
         *     cannot read is no help at all.
         */
        post: operations["translate_for_learner_api_v1_atelier_translate_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/atelier/workshop/compose": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Compose Workshop Plate */
        post: operations["compose_workshop_plate_api_v1_atelier_workshop_compose_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/audio-session/end": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * End Audio Session
         * @description End an audio session and get summary.
         */
        post: operations["end_audio_session_api_v1_audio_session_end_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/audio-session/respond": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Respond To Audio
         * @description Process user's spoken response and get AI reply.
         *
         *     Flow:
         *     1. Transcribed text comes from client (via Whisper)
         *     2. AI generates natural response
         *     3. Error detection runs in background
         *     4. If errors detected, they're tracked for SRS and linked to grammar concepts
         */
        post: operations["respond_to_audio_api_v1_audio_session_respond_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/audio-session/scenarios": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Audio Scenarios
         * @description List available roleplay scenarios.
         */
        get: operations["list_audio_scenarios_api_v1_audio_session_scenarios_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/audio-session/start": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Start Audio Session
         * @description Start a new audio-only session.
         *
         *     This is a ZERO-CONFIG endpoint. The AI automatically:
         *     - Picks a conversation topic based on time of day (default)
         *     - Or uses the requested roleplay scenario
         *     - Weaves in user's past errors for natural practice
         *     - Adjusts to user's proficiency level
         */
        post: operations["start_audio_session_api_v1_audio_session_start_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/audio/speak": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Text To Speech
         * @description Convert text to speech audio.
         */
        post: operations["text_to_speech_api_v1_audio_speak_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/audio/transcribe": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Transcribe Audio
         * @description Transcribe an audio file to text.
         *
         *     WP-27 made speaking the daily journey's default output, so this is a paid
         *     endpoint on the learner's main path: every successful call writes one
         *     priced pilot-cost row (`app.services.transcription_cost`). Nothing here
         *     scores pronunciation — the transcript is graded as text, exactly like a
         *     typed answer.
         *
         *     WP-158: ``surface="story_reply"`` is a spoken answer to a story character.
         *     It must name its journey and step; the flag, the ownership, the 30-second
         *     cap and the per-turn cost ceiling are checked before any provider call
         *     (`app.services.spoken_reply`), and the row is booked against the turn. The
         *     transcript is returned, never submitted: the client sends it through the
         *     same reply endpoint as a typed answer.
         *
         *     Les appels: ``surface="appel"`` is a spoken line on a phone call. It names its
         *     ``call_id``; the flag, the call being live, the 30-second cap and the per-call
         *     cost ceiling are checked first (`app.services.appels.authorize_upload`), and the
         *     row is booked against the call.
         */
        post: operations["transcribe_audio_api_v1_audio_transcribe_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Login
         * @description Authenticate a user and return JWT tokens.
         */
        post: operations["login_api_v1_auth_login_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Logout
         * @description Revoke the supplied refresh token if the client has one.
         */
        post: operations["logout_api_v1_auth_logout_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/password-reset/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Confirm Password Reset
         * @description Set a new password with the emailed code (email + code) or a link token.
         */
        post: operations["confirm_password_reset_api_v1_auth_password_reset_confirm_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/password-reset/request": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Request Password Reset
         * @description Email a six-digit reset code (plus a link where a public app URL exists).
         */
        post: operations["request_password_reset_api_v1_auth_password_reset_request_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/refresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Refresh Tokens
         * @description Rotate a refresh token and return a fresh token pair.
         */
        post: operations["refresh_tokens_api_v1_auth_refresh_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/register": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Register User
         * @description Register a new user and return the created entity.
         */
        post: operations["register_user_api_v1_auth_register_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/verify-email": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Verify Email
         * @description Spend the emailed code: the address is verified, or a pending change takes effect.
         *
         *     A completed change ends every session (the address is the sign-in name).
         */
        post: operations["verify_email_api_v1_auth_verify_email_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/verify-email/resend": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Resend Verification Email
         * @description Send a fresh code to the address waiting to be verified (once a minute at most).
         */
        post: operations["resend_verification_email_api_v1_auth_verify_email_resend_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/avatar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Avatar
         * @description The learner's avatar (``null`` until they make one) and every reward item.
         */
        get: operations["read_avatar_api_v1_avatar_get"];
        /**
         * Save Avatar
         * @description Replace the learner's avatar. Locked items are refused with 403.
         */
        put: operations["save_avatar_api_v1_avatar_put"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/bilan": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read Bilan */
        get: operations["read_bilan_api_v1_bilan_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/bilan/card": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read Card */
        get: operations["read_card_api_v1_bilan_card_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/can-dos": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Carnet
         * @description Every sub-band's can-dos, each with its Seal once story evidence pressed it.
         */
        get: operations["get_carnet_api_v1_can_dos_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/daily-journeys": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create Journey
         * @description 201 for a new ready journey, 200 for an existing one, 202 while preparing.
         */
        post: operations["create_journey_api_v1_daily_journeys_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/daily-journeys/{journey_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Journey
         * @description Owned persisted state, terminal states included. Safe to poll.
         */
        get: operations["read_journey_api_v1_daily_journeys__journey_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/daily-journeys/{journey_id}/advance": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Advance
         * @description Acknowledge the current step and activate the next eligible one.
         */
        post: operations["advance_api_v1_daily_journeys__journey_id__advance_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/daily-journeys/{journey_id}/choices": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Choose
         * @description Le Quartier phase 1: a gesture that is not an answer (walking out, a text
         *     answered while away, a word with someone in the room), from the scene step's
         *     ``stage.storylets``. Never moves the journey; allowed after the day is finished.
         */
        post: operations["choose_api_v1_daily_journeys__journey_id__choices_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/daily-journeys/{journey_id}/finish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Finish
         * @description Complete requires resolved mandatory steps; early records partial work.
         */
        post: operations["finish_api_v1_daily_journeys__journey_id__finish_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/daily-journeys/{journey_id}/pause": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Pause
         * @description Preserve every completed step.
         */
        post: operations["pause_api_v1_daily_journeys__journey_id__pause_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/daily-journeys/{journey_id}/resume": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Resume
         * @description Return the same step and the same pinned content, never a new plan.
         */
        post: operations["resume_api_v1_daily_journeys__journey_id__resume_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/daily-journeys/{journey_id}/retry": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Retry
         * @description Bounded recovery for a preparing/unavailable journey, reusing its id.
         */
        post: operations["retry_api_v1_daily_journeys__journey_id__retry_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/daily-journeys/{journey_id}/steps/{step_id}/appeal": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Appeal Verdict
         * @description Package V stage 5: «I think this is right». The stronger model re-judges the drill.
         *
         *     404: not this learner's drill, or nothing to appeal. 429: the day's appeals are used.
         */
        post: operations["appeal_verdict_api_v1_daily_journeys__journey_id__steps__step_id__appeal_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/daily-journeys/{journey_id}/steps/{step_id}/attempts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Submit Attempt
         * @description Canonical server evaluation. The client never supplies a score.
         */
        post: operations["submit_attempt_api_v1_daily_journeys__journey_id__steps__step_id__attempts_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/daily-journeys/{journey_id}/steps/{step_id}/help": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Use Help
         * @description Record the reveal, then return it. Assistance is never client-asserted.
         */
        post: operations["use_help_api_v1_daily_journeys__journey_id__steps__step_id__help_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/daily-journeys/{journey_id}/steps/{step_id}/line-audio": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Speak Step Line
         * @description Speak one line of one step, or say ``disabled`` so the device reads it.
         */
        post: operations["speak_step_line_api_v1_daily_journeys__journey_id__steps__step_id__line_audio_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/daily-journeys/{journey_id}/tomorrow": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Pick Tomorrow
         * @description «Demain»: pick the thread the season's next day follows, from the finished
         *     day's own choice (``recap.tomorrow``). Refused once tomorrow's journey exists.
         */
        post: operations["pick_tomorrow_api_v1_daily_journeys__journey_id__tomorrow_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/daily-journeys/capabilities/progress": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Capability Progress
         * @description Evidence-backed practical capability summary (WP-09 fills this in).
         */
        get: operations["read_capability_progress_api_v1_daily_journeys_capabilities_progress_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/daily-journeys/line-audio/{clip_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Line Audio Clip
         * @description One spoken line: the learner's own clip, or a listening item's, spoken now.
         */
        get: operations["line_audio_clip_api_v1_daily_journeys_line_audio__clip_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/daily-journeys/session/pace": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Pace
         * @description Round 3: the Tempo sheet — what each pace costs today and in eight weeks,
         *     and when it reaches the learner's goal level.
         */
        get: operations["read_pace_api_v1_daily_journeys_session_pace_get"];
        /** Update Pace */
        put: operations["update_pace_api_v1_daily_journeys_session_pace_put"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/daily-journeys/session/words-done": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Words Done
         * @description Round 3: the learner finished today's word deck; the day moves on to grammar.
         */
        post: operations["words_done_api_v1_daily_journeys_session_words_done_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/daily-journeys/today": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Today
         * @description Capability, the open journey, or today's available scenario.
         *
         *     Never creates a journey and never pays for generation.
         */
        get: operations["read_today_api_v1_daily_journeys_today_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/dossier/claims": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Open Claim
         * @description Open the check behind «je connais déjà», and record that it was claimed.
         */
        post: operations["open_claim_api_v1_dossier_claims_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/dossier/claims/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Verify
         * @description Grade the two items. Both right advances the schedule; anything else does not.
         */
        post: operations["verify_api_v1_dossier_claims_verify_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/dossier/state": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Dossier
         * @description What the app believes about this learner, and why. A read, start to end.
         */
        get: operations["read_dossier_api_v1_dossier_state_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/feedback/reports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Feedback Reports
         * @description List feedback reports for admin triage.
         */
        get: operations["list_feedback_reports_api_v1_feedback_reports_get"];
        put?: never;
        /**
         * Create Feedback Report
         * @description Store a lightweight report from the global pilot feedback widget.
         */
        post: operations["create_feedback_report_api_v1_feedback_reports_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/gold": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Gold
         * @description The counter, the day's seal rim and the week (§16).
         */
        get: operations["read_gold_api_v1_gold_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/gold/ledger": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Gold Ledger
         * @description One week of entries with their reasons («D'où vient ton or»).
         */
        get: operations["read_gold_ledger_api_v1_gold_ledger_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/grammar/achievements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Achievements
         * @description Get all grammar achievements with user unlock status.
         */
        get: operations["get_achievements_api_v1_grammar_achievements_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/grammar/by-level": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Concepts By Level
         * @description Get all concepts grouped by level with user progress.
         */
        get: operations["get_concepts_by_level_api_v1_grammar_by_level_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/grammar/concepts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Concepts
         * @description List all grammar concepts.
         */
        get: operations["list_concepts_api_v1_grammar_concepts_get"];
        put?: never;
        /**
         * Create Concept
         * @description Create a new grammar concept.
         */
        post: operations["create_concept_api_v1_grammar_concepts_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/grammar/concepts/import": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Bulk Import Concepts
         * @description Bulk import grammar concepts.
         */
        post: operations["bulk_import_concepts_api_v1_grammar_concepts_import_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/grammar/due": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Due Concepts
         * @description Get grammar concepts due for review.
         */
        get: operations["get_due_concepts_api_v1_grammar_due_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/grammar/for-chapter/{chapter_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Concepts For Chapter
         * @description Get grammar concepts associated with a story chapter.
         */
        get: operations["get_concepts_for_chapter_api_v1_grammar_for_chapter__chapter_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/grammar/for-errors": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Concepts For Errors
         * @description Get grammar concepts to review based on user's error patterns.
         *
         *     This creates the Error→Grammar synergy by recommending which grammar
         *     topics to study based on recurring mistakes.
         */
        get: operations["get_concepts_for_errors_api_v1_grammar_for_errors_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/grammar/graph": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Concept Graph
         * @description Get the concept dependency graph for visualization.
         */
        get: operations["get_concept_graph_api_v1_grammar_graph_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/grammar/mark-practiced-in-context": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Mark Practiced In Context
         * @description Mark grammar concepts as practiced in story context.
         */
        post: operations["mark_practiced_in_context_api_v1_grammar_mark_practiced_in_context_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/grammar/notebook": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Grammar Notebook
         * @description List concepts for the personal grammar notebook.
         */
        get: operations["get_grammar_notebook_api_v1_grammar_notebook_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/grammar/notebook/{concept_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Grammar Notebook Concept
         * @description Get one concept as a personal grammar notebook page.
         */
        get: operations["get_grammar_notebook_concept_api_v1_grammar_notebook__concept_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/grammar/notebook/{concept_id}/notes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Update Grammar Notebook Notes
         * @description Update personal notes without recording a review.
         */
        patch: operations["update_grammar_notebook_notes_api_v1_grammar_notebook__concept_id__notes_patch"];
        trace?: never;
    };
    "/api/v1/grammar/progress": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get User Progress
         * @description Get user's grammar progress.
         */
        get: operations["get_user_progress_api_v1_grammar_progress_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/grammar/review": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Record Review
         * @description Record a grammar concept review with 0-10 score.
         */
        post: operations["record_review_api_v1_grammar_review_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/grammar/review-with-achievements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Record Review With Achievements
         * @description Record a grammar review and check for achievement unlocks.
         *
         *     Returns the review result plus any newly unlocked achievements.
         */
        post: operations["record_review_with_achievements_api_v1_grammar_review_with_achievements_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/grammar/streak": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Streak Info
         * @description Get user's current grammar streak information.
         */
        get: operations["get_streak_info_api_v1_grammar_streak_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/grammar/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Summary
         * @description Get grammar progress summary for dashboard.
         */
        get: operations["get_summary_api_v1_grammar_summary_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/graphic-novel/scenes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Create Graphic Novel Scene */
        post: operations["create_graphic_novel_scene_api_v1_graphic_novel_scenes_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/graphic-novel/scenes/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Create Graphic Novel Scene */
        post: operations["create_graphic_novel_scene_api_v1_graphic_novel_scenes__post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/graphic-novel/scenes/{scene_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Graphic Novel Scene */
        get: operations["get_graphic_novel_scene_api_v1_graphic_novel_scenes__scene_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/graphic-novel/scenes/{scene_id}/attempts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Submit Graphic Novel Attempt */
        post: operations["submit_graphic_novel_attempt_api_v1_graphic_novel_scenes__scene_id__attempts_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/graphic-novel/scenes/{scene_id}/complete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Complete Graphic Novel Scene */
        post: operations["complete_graphic_novel_scene_api_v1_graphic_novel_scenes__scene_id__complete_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/graphic-novel/today": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Graphic Novel Today */
        get: operations["get_graphic_novel_today_api_v1_graphic_novel_today_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/intake": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Artefacts
         * @description Everything this learner has brought in, and how much allowance is left.
         */
        get: operations["list_artefacts_api_v1_intake_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/intake/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Artefacts
         * @description Everything this learner has brought in, and how much allowance is left.
         */
        get: operations["list_artefacts_api_v1_intake__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/intake/{artefact_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Artefact */
        get: operations["get_artefact_api_v1_intake__artefact_id__get"];
        put?: never;
        post?: never;
        /**
         * Delete Artefact
         * @description Delete the artefact and the Courrier task derived from it.
         *
         *     Answers 204 whether or not the row was there. A learner deleting a document
         *     twice must not be told which of their documents exist.
         */
        delete: operations["delete_artefact_api_v1_intake__artefact_id__delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/intake/photo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Submit Photo
         * @description Read one photographed document.
         *
         *     The bytes are read to one byte past the ceiling and no further, so an
         *     oversized upload is refused without ever being held whole in memory, and they
         *     are never written anywhere: what survives the request is the reading.
         */
        post: operations["submit_photo_api_v1_intake_photo_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/intake/text": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Submit Text
         * @description Read one pasted document. Costs exactly one model call.
         */
        post: operations["submit_text_api_v1_intake_text_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/jour/doors/{door}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Open A Door
         * @description A story of five evenings, for good; asked again, it is simply open.
         */
        post: operations["open_a_door_api_v1_jour_doors__door__post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/jour/episodes/{n}/{version}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read Episode */
        get: operations["read_episode_api_v1_jour_episodes__n___version__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/jour/finish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Finish Day
         * @description The session is over: the day counts, and here is where the learner stands and what the house holds.
         */
        post: operations["finish_day_api_v1_jour_finish_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/jour/house": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read House */
        get: operations["read_house_api_v1_jour_house_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/jour/practice": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Open Practice
         * @description Today's round for this story day; asked again, the same round with its answers.
         */
        post: operations["open_practice_api_v1_jour_practice_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/jour/practice/{practice_id}/answers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Answer Practice */
        post: operations["answer_practice_api_v1_jour_practice__practice_id__answers_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/jour/practice/{practice_id}/listen": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Listen
         * @description What the learner has just said, as text (empty when nobody spoke). ``expected``: the lines on the screen.
         *
         *     The recording is not kept and nothing is said about how it was pronounced.
         */
        post: operations["listen_api_v1_jour_practice__practice_id__listen_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/jour/practice/{practice_id}/talk": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Talk
         * @description A character answers the learner's own sentence; ``reply: null`` when the written answer has to do.
         */
        post: operations["talk_api_v1_jour_practice__practice_id__talk_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/jour/practice/{practice_id}/voice/{clip_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Talk Voice */
        get: operations["talk_voice_api_v1_jour_practice__practice_id__voice__clip_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/jour/season": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Season
         * @description The episodes there are (``scripts/jour-saison.mjs`` in the front end writes the list).
         */
        get: operations["read_season_api_v1_jour_season_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/jour/standing": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read Standing */
        get: operations["read_standing_api_v1_jour_standing_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/jour/state": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read State
         * @description How far the story is; ``etat`` is null for somebody who has not begun.
         */
        get: operations["read_state_api_v1_jour_state_get"];
        /** Write State */
        put: operations["write_state_api_v1_jour_state_put"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/jour/voices/{pack}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read Voices */
        get: operations["read_voices_api_v1_jour_voices__pack__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/journal/{entry_id}/followup": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Answer Followup
         * @description One line, a week later. Its answer is the ``used_again_later`` signal.
         */
        post: operations["answer_followup_api_v1_journal__entry_id__followup_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/journal/{entry_id}/retry": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Retry Correction
         * @description Run the French check again on a paragraph whose check failed.
         *
         *     No body: the stored text is what gets checked. A no-op on any entry whose
         *     check already succeeded, so a double tap buys one call. Limited per learner and
         *     day (``VERDICT_RECHECK_DAILY_LIMIT``, package V).
         */
        post: operations["retry_correction_api_v1_journal__entry_id__retry_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/journal/{entry_id}/skip": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Skip Entry
         * @description The learner declined this scene. Asked once, then let go.
         */
        post: operations["skip_entry_api_v1_journal__entry_id__skip_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/journal/{entry_id}/write": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Write Entry
         * @description Store the recap, correct it, and reveal the scene.
         *
         *     Replaying it is a no-op: the entry already carries text, so no second paid
         *     correction is bought and the stored verdict stands.
         */
        post: operations["write_entry_api_v1_journal__entry_id__write_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/journal/entries": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Entries
         * @description The learner's own writing, newest first. Their journal, not a report.
         */
        get: operations["list_entries_api_v1_journal_entries_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/journal/state": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read State
         * @description What the journal should show today.
         *
         *     Creating the offer on a GET is deliberate and safe: it is idempotent, writes
         *     no learner content, and the alternative — a client that has to POST before
         *     it can render — turns an empty tab into a mutation.
         */
        get: operations["read_state_api_v1_journal_state_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/legal/consent": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read Consent */
        get: operations["read_consent_api_v1_legal_consent_get"];
        put?: never;
        /**
         * Record Consent
         * @description Record acceptance of the terms, the privacy policy and AI processing.
         *
         *     Only the version the server is currently serving can be accepted: a client
         *     holding stale text must not record consent to words it never showed.
         */
        post: operations["record_consent_api_v1_legal_consent_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/missions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Create Mission */
        post: operations["create_mission_api_v1_missions_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/missions/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Create Mission */
        post: operations["create_mission_api_v1_missions__post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/missions/{mission_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Mission */
        get: operations["get_mission_api_v1_missions__mission_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/missions/{mission_id}/complete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Complete Mission */
        post: operations["complete_mission_api_v1_missions__mission_id__complete_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/missions/{mission_id}/submit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Submit Mission */
        post: operations["submit_mission_api_v1_missions__mission_id__submit_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/missions/{mission_id}/turns": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Submit Mission Turn */
        post: operations["submit_mission_turn_api_v1_missions__mission_id__turns_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/missions/{mission_id}/turns/{turn_id}/correction": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Retry Mission Turn Correction
         * @description #251: ask the corrector again for a reply it could not check.
         *
         *     Only an ``unassessed`` reply is asked again: the model failed and the model-free
         *     pass found nothing. Anything else is handed back as it stands. When the model fails
         *     a second time, the reply keeps its first correction.
         */
        post: operations["retry_mission_turn_correction_api_v1_missions__mission_id__turns__turn_id__correction_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/missions/{mission_id}/turns/{turn_id}/reply": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Retry Mission Turn Reply
         * @description #590: ask the correspondent again for a message nobody answered.
         *
         *     The learner's text is already stored and corrected; only the reply is asked for. Any
         *     message nobody answered can be asked again, not only the latest: a learner who wrote on
         *     because the reply failed still has that gap to close. When it is already answered the
         *     answer is handed back, and a second failure leaves the message ``pending`` for the next try.
         */
        post: operations["retry_mission_turn_reply_api_v1_missions__mission_id__turns__turn_id__reply_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/missions/audio/transcribe": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Transcribe Mission Audio
         * @description Transcribe mission voice input while keeping Atelier's demo-auth behavior.
         */
        post: operations["transcribe_mission_audio_api_v1_missions_audio_transcribe_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/missions/today": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Missions Today
         * @description Return the weekly mission, active mission, and post-session recommendation.
         */
        get: operations["get_missions_today_api_v1_missions_today_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notifications/native/subscribe": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Subscribe Native
         * @description Register the APNs token emitted by the Capacitor iOS shell.
         */
        post: operations["subscribe_native_api_v1_notifications_native_subscribe_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notifications/subscribe": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Subscribe */
        post: operations["subscribe_api_v1_notifications_subscribe_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notifications/tap": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Record Notification Tap
         * @description Record engagement before the native shell follows the deep link.
         */
        post: operations["record_notification_tap_api_v1_notifications_tap_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notifications/test": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Test Notification */
        post: operations["test_notification_api_v1_notifications_test_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notifications/vapid-public-key": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Vapid Public Key */
        get: operations["get_vapid_public_key_api_v1_notifications_vapid_public_key_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/npcs/{npc_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Npc
         * @description Get NPC details.
         */
        get: operations["get_npc_api_v1_npcs__npc_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/npcs/{npc_id}/memories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Npc Memories
         * @description Get NPC's memories of interactions with user.
         */
        get: operations["get_npc_memories_api_v1_npcs__npc_id__memories_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/npcs/{npc_id}/relationship": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Npc Relationship
         * @description Get user's relationship status with an NPC.
         */
        get: operations["get_npc_relationship_api_v1_npcs__npc_id__relationship_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/placement/{session_id}/finish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Finish
         * @description End it with the evidence there is. No graded turn means no level.
         */
        post: operations["finish_api_v1_placement__session_id__finish_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/placement/{session_id}/respond": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Respond
         * @description Grade one answer and hand back the next rung, or the result.
         */
        post: operations["respond_api_v1_placement__session_id__respond_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/placement/offer": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Offer
         * @description WP-126: true from the first completed ending on, before any placement was
         *     taken or declined, and only when it can tell the learner something (they
         *     declared more than «Nouveau», or their days say they are *above* their band).
         *     An open placement is offered for resuming.
         */
        get: operations["read_offer_api_v1_placement_offer_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/placement/skip": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Skip
         * @description The learner declined. Their declared level stands, exactly as before.
         */
        post: operations["skip_api_v1_placement_skip_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/placement/start": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Start
         * @description Open a placement, or resume the one already open (idempotent).
         */
        post: operations["start_api_v1_placement_start_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/placement/state": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read State
         * @description What the learner should see: an open placement, a result, or the offer.
         */
        get: operations["read_state_api_v1_placement_state_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/progress/{word_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Progress Detail
         * @description Return the learner's scheduling stats for a vocabulary item.
         */
        get: operations["get_progress_detail_api_v1_progress__word_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/progress/anki": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Anki Progress
         * @description Return all imported Anki cards with their current progress for the learner.
         */
        get: operations["list_anki_progress_api_v1_progress_anki_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/progress/anki/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Anki Summary
         * @description Return aggregate progress metrics for imported Anki cards.
         */
        get: operations["get_anki_summary_api_v1_progress_anki_summary_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/progress/anki/sync": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sync Anki Progress Endpoint
         * @description Sync progress from AnkiConnect.
         */
        post: operations["sync_anki_progress_endpoint_api_v1_progress_anki_sync_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/progress/bump/{word_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Bump Word Difficulty
         * @description Bump a word's difficulty to schedule it for earlier review.
         *     This is equivalent to marking a word as "Again" in spaced repetition.
         *     Used when a user clicks on a word during conversation to indicate they need more practice.
         */
        post: operations["bump_word_difficulty_api_v1_progress_bump__word_id__post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/progress/cefr": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Cefr Progress
         * @description Return the visible CEFR estimate and next-level forecast.
         */
        get: operations["get_cefr_progress_api_v1_progress_cefr_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/progress/cefr/checkpoint": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Level Checkpoint
         * @description WP-L7 — the épreuve's state for the band in force, computed fresh.
         *
         *     The story engine's one question is ``checkpoint_ready``: stage the band's
         *     finale-like épreuve episode now. Read-only (no row is written).
         */
        get: operations["get_level_checkpoint_api_v1_progress_cefr_checkpoint_get"];
        put?: never;
        /**
         * Record Level Checkpoint
         * @description WP-L7 — record the épreuve's result; a pass raises the level.
         *
         *     409 when the band is not the one in force, not ready, already closed, or a
         *     failed épreuve is still inside its week of consolidation.
         */
        post: operations["record_level_checkpoint_api_v1_progress_cefr_checkpoint_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/progress/cefr/recompute": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Recompute Cefr Progress
         * @description Recompute and persist a CEFR estimate snapshot.
         */
        post: operations["recompute_cefr_progress_api_v1_progress_cefr_recompute_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/progress/insights/weekly": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Weekly Insights
         * @description Get AI-powered weekly learning insights and recommendations.
         *
         *     This endpoint generates personalized insights based on the user's
         *     learning analytics, including:
         *     - Progress summary for the week
         *     - Strengths and areas for improvement
         *     - Specific actionable recommendations
         *     - Motivational encouragement
         *
         *     Results are cached for 24 hours unless force_refresh is True.
         */
        get: operations["get_weekly_insights_api_v1_progress_insights_weekly_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/progress/level": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Level Plan
         * @description The level plan: exactly where the learner stands, what is left, what it costs.
         *
         *     The band and its percent are ``GET /progress/cefr``'s, read now; then each
         *     grammar unit of the band with what it still needs, the band's words, the
         *     épreuve, the forecast with the rules' earliest day, the practice minutes it
         *     asks for and the time already measured in the band. Read-only.
         */
        get: operations["get_level_plan_api_v1_progress_level_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/progress/queue": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Review Queue
         * @description Return a mix of due and new words for the authenticated learner.
         */
        get: operations["get_review_queue_api_v1_progress_queue_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/progress/review": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Submit Review
         * @description Register a learner review and return the next scheduled review time.
         */
        post: operations["submit_review_api_v1_progress_review_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/progress/unified-queue": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Unified Review Queue
         * @description Return one canonical SRS queue across vocabulary, grammar, and durable errata.
         */
        get: operations["get_unified_review_queue_api_v1_progress_unified_queue_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/progress/vocabulary/map": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Vocabulary Mastery Map
         * @description Return a compact mastery map for the imported French 5000 deck.
         */
        get: operations["get_vocabulary_mastery_map_api_v1_progress_vocabulary_map_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/progress/vocabulary/recommendations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Vocabulary Recommendations
         * @description Return SRS-ranked vocabulary cards for today's learning loop.
         */
        get: operations["get_vocabulary_recommendations_api_v1_progress_vocabulary_recommendations_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/progress/weekly-dossier": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Weekly Dossier
         * @description Return a deterministic editorial digest of this learner's recent work.
         */
        get: operations["get_weekly_dossier_api_v1_progress_weekly_dossier_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/rehearsals": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Declare
         * @description Declare a real situation and prepare it in one round trip.
         *
         *     The response may well carry ``status: "not_prepared"``. That is a success of
         *     the transport and a failure of the provider, and it is reported as such —
         *     never as a 500, and never as an invented scene.
         */
        post: operations["declare_api_v1_rehearsals_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/rehearsals/{rehearsal_id}/abandon": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Abandon
         * @description Drop a rehearsal. It still counts against the week: the scene was paid for.
         */
        post: operations["abandon_api_v1_rehearsals__rehearsal_id__abandon_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/rehearsals/{rehearsal_id}/debrief": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Debrief
         * @description How the real thing went. This is the package's success metric.
         */
        post: operations["debrief_api_v1_rehearsals__rehearsal_id__debrief_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/rehearsals/{rehearsal_id}/phrases": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Reveal Phrases
         * @description Hand over the useful phrases — and book the assistance that costs.
         */
        post: operations["reveal_phrases_api_v1_rehearsals__rehearsal_id__phrases_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/rehearsals/{rehearsal_id}/prepare": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Prepare
         * @description Try again to prepare a rehearsal the provider could not prepare.
         */
        post: operations["prepare_api_v1_rehearsals__rehearsal_id__prepare_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/rehearsals/{rehearsal_id}/turns": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Respond
         * @description Grade one rehearsal turn.
         */
        post: operations["respond_api_v1_rehearsals__rehearsal_id__turns_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/rehearsals/state": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read State
         * @description What the learner has open, what is owed a debrief, and what is left.
         */
        get: operations["read_state_api_v1_rehearsals_state_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/admin/paint": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Paint Pictures
         * @description Paint the period's missing pictures (each once, final).
         */
        post: operations["paint_pictures_api_v1_revue_admin_paint_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/admin/refresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Refresh Intake
         * @description Rebuild the period's dossiers from the feeds (``refresh=True``).
         */
        post: operations["refresh_intake_api_v1_revue_admin_refresh_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/carte": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Carte
         * @description The learner's pins (closed Papiers with a place), «Mon quartier», counts per level.
         */
        get: operations["read_carte_api_v1_revue_carte_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/carte-de-presse": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Carte De Presse
         * @description «La carte de presse»: the rubriques the learner has filed, how many pieces, since when.
         */
        get: operations["read_carte_de_presse_api_v1_revue_carte_de_presse_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/carte/review/{place_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Carte Review
         * @description WP-121 A.3: the due words met at this place, what carried them, and the items to pose.
         */
        get: operations["read_carte_review_api_v1_revue_carte_review__place_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/carte/review/{place_id}/grade": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Grade Carte Review
         * @description WP-121 A.3: grade one item on the server and move its cards through the SRS.
         */
        post: operations["grade_carte_review_api_v1_revue_carte_review__place_id__grade_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/correcteur/{correction_id}/marks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Submit Marks */
        post: operations["submit_marks_api_v1_revue_correcteur__correction_id__marks_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/correcteur/{dossier_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** New Draft */
        post: operations["new_draft_api_v1_revue_correcteur__dossier_id__post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/correcteur/week": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read Week */
        get: operations["read_week_api_v1_revue_correcteur_week_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/match": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Match Request
         * @description «Autre chose ?»: match a free request against the week's dossiers. Nothing is stored.
         */
        post: operations["match_request_api_v1_revue_match_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/radio/{dossier_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read Bulletin */
        get: operations["read_bulletin_api_v1_revue_radio__dossier_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/radio/{dossier_id}/dictee": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Grade Dictee */
        post: operations["grade_dictee_api_v1_revue_radio__dossier_id__dictee_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/radio/{dossier_id}/heard": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Mark Heard */
        post: operations["mark_heard_api_v1_revue_radio__dossier_id__heard_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/radio/week": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read Radio Week */
        get: operations["read_radio_week_api_v1_revue_radio_week_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/relecture/{session_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read Pair */
        get: operations["read_pair_api_v1_revue_relecture__session_id__get"];
        put?: never;
        /** Post Answer */
        post: operations["post_answer_api_v1_revue_relecture__session_id__post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/relecture/offer": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read Offer */
        get: operations["read_offer_api_v1_revue_relecture_offer_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/releve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Releve
         * @description The learner's filed Papiers for Le Relevé.
         */
        get: operations["read_releve_api_v1_revue_releve_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Start Session */
        post: operations["start_session_api_v1_revue_sessions_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/sessions/{session_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Session
         * @description Resume: a pure replay of the session's state. No model call, nothing written.
         */
        get: operations["read_session_api_v1_revue_sessions__session_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/sessions/{session_id}/close": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Close Session
         * @description Romy does something with it: the dispatch, the words and claims kept, her memory. Idempotent.
         */
        post: operations["close_session_api_v1_revue_sessions__session_id__close_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/sessions/{session_id}/comptoir": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Post Comptoir
         * @description «Au comptoir»: one act of the learner's loop (vote, react, intox_who, intox_fix,
         *     opinion, comeback). 409 ``revue_not_comptoir`` on a chat session, 409
         *     ``revue_comptoir_out_of_order`` (with the current ``step``) for an act out of order; an
         *     act that repeats one already recorded returns the session as it is.
         */
        post: operations["post_comptoir_api_v1_revue_sessions__session_id__comptoir_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/sessions/{session_id}/fil": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Post Fil
         * @description «Le fil»: one act of the learner's loop (open, order, words, tell, tell_fix). 409
         *     ``revue_not_fil`` on another session, 409 ``revue_fil_out_of_order`` (with the current
         *     ``step``) for an act out of order; an act that repeats one already recorded returns the
         *     session as it is; ``error`` says why an act the learner can fix was not recorded.
         */
        post: operations["post_fil_api_v1_revue_sessions__session_id__fil_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/sessions/{session_id}/make": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Make Options
         * @description The make options; the headline exercise is built once and reused, its answer never sent.
         */
        get: operations["read_make_options_api_v1_revue_sessions__session_id__make_get"];
        put?: never;
        /** Post Make */
        post: operations["post_make_api_v1_revue_sessions__session_id__make_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/sessions/{session_id}/rubrique": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Post Rubrique
         * @description «Le titre» (open, pick, trap, build, build_fix) and «L'intox express» (open, answer,
         *     fix): one act of the assignment the session was dealt. 409 ``revue_not_rubrique`` on
         *     another session, 409 ``revue_<mode>_out_of_order`` (with the current ``step``) for an act
         *     out of order; an act that repeats one already recorded returns the session as it is;
         *     ``error`` says why an act the learner can fix was not recorded.
         */
        post: operations["post_rubrique_api_v1_revue_sessions__session_id__rubrique_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/sessions/{session_id}/souvenir": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Souvenir
         * @description The regulars remember: ONE line for this session from the learner's earlier Papiers, or none.
         */
        get: operations["read_souvenir_api_v1_revue_sessions__session_id__souvenir_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/sessions/{session_id}/trois-mots": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Trois Mots
         * @description «Trois mots»: the closed session's round as it stands (``round`` ``None`` before the close).
         */
        get: operations["read_trois_mots_api_v1_revue_sessions__session_id__trois_mots_get"];
        put?: never;
        /**
         * Post Trois Mots
         * @description One act of the round (``match`` all three pairs, then ``gap``); deterministic, no model call.
         */
        post: operations["post_trois_mots_api_v1_revue_sessions__session_id__trois_mots_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/sessions/{session_id}/turns": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Post Turn */
        post: operations["post_turn_api_v1_revue_sessions__session_id__turns_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/sessions/{session_id}/voix": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read Voix */
        get: operations["read_voix_api_v1_revue_sessions__session_id__voix_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/sessions/{session_id}/voix/dictee": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Grade Voix Dictee */
        post: operations["grade_voix_dictee_api_v1_revue_sessions__session_id__voix_dictee_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/sessions/{session_id}/voix/line": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Speak Voix Line
         * @description Speak one line of the session, or say ``disabled`` so the device reads it.
         */
        post: operations["speak_voix_line_api_v1_revue_sessions__session_id__voix_line_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/une": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Une
         * @description «La une de la semaine»: the learner's own printed pieces of an ISO week (default: this one).
         */
        get: operations["read_une_api_v1_revue_une_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/vignettes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read Vignettes */
        get: operations["read_vignettes_api_v1_revue_vignettes_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/revue/week": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Week
         * @description The week's recommended story, two alternatives, and any session to resume or already filed.
         */
        get: operations["read_week_api_v1_revue_week_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/serial/onboarding/seen": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Mark Serial Onboarding Seen */
        post: operations["mark_serial_onboarding_seen_api_v1_serial_onboarding_seen_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/serial/season": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Serial Season
         * @description The Feuilleton tab's season page (WP-44).
         *
         *     Read-only by construction: unlike `/threads/current/episodes` it does not
         *     call `get_or_create_thread`, because opening a tab is not a decision to
         *     begin a story. A learner with no thread gets the honest empty page.
         */
        get: operations["get_serial_season_api_v1_serial_season_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/serial/season/wall": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Serial Season Wall
         * @description Le mur du Mistral: the season's objects handed over so far, from the pages
         *     read, and the marks the learner's choices left on them. Read-only.
         */
        get: operations["get_serial_season_wall_api_v1_serial_season_wall_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/serial/threads": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Create Serial Thread */
        post: operations["create_serial_thread_api_v1_serial_threads_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/serial/threads/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Create Serial Thread */
        post: operations["create_serial_thread_api_v1_serial_threads__post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/serial/threads/{thread_id}/advance": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Advance Serial Thread */
        post: operations["advance_serial_thread_api_v1_serial_threads__thread_id__advance_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/serial/threads/current/avatar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Set Current Serial Avatar */
        post: operations["set_current_serial_avatar_api_v1_serial_threads_current_avatar_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/serial/threads/current/cast": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Current Serial Cast */
        get: operations["get_current_serial_cast_api_v1_serial_threads_current_cast_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/serial/threads/current/episodes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List Current Serial Episodes */
        get: operations["list_current_serial_episodes_api_v1_serial_threads_current_episodes_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/serial/today": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Serial Today */
        get: operations["get_serial_today_api_v1_serial_today_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List Sessions */
        get: operations["list_sessions_api_v1_sessions_get"];
        put?: never;
        /**
         * Create Session
         * @description Create a new learning session.
         */
        post: operations["create_session_api_v1_sessions_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/sessions/{session_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Session */
        get: operations["get_session_api_v1_sessions__session_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Update Session Status */
        patch: operations["update_session_status_api_v1_sessions__session_id__patch"];
        trace?: never;
    };
    "/api/v1/sessions/{session_id}/difficult_words": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Mark Word Difficult */
        post: operations["mark_word_difficult_api_v1_sessions__session_id__difficult_words_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/sessions/{session_id}/exposures": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Log Word Exposure */
        post: operations["log_word_exposure_api_v1_sessions__session_id__exposures_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/sessions/{session_id}/messages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List Session Messages */
        get: operations["list_session_messages_api_v1_sessions__session_id__messages_get"];
        put?: never;
        /** Post Session Message */
        post: operations["post_session_message_api_v1_sessions__session_id__messages_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/sessions/{session_id}/moments/{moment_id}/skip": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Skip Session Moment */
        post: operations["skip_session_moment_api_v1_sessions__session_id__moments__moment_id__skip_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/sessions/{session_id}/moments/{moment_id}/submit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Submit Session Moment */
        post: operations["submit_session_moment_api_v1_sessions__session_id__moments__moment_id__submit_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/sessions/{session_id}/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Session Summary */
        get: operations["get_session_summary_api_v1_sessions__session_id__summary_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/sessions/live-stories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Live Stories
         * @description Fetch live headlines in the learner's target language for quick-start selection.
         */
        get: operations["get_live_stories_api_v1_sessions_live_stories_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/sessions/quick-start": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create Quick Session
         * @description Create a new 'Zero Decision' learning session with auto-detected context.
         */
        post: operations["create_quick_session_api_v1_sessions_quick_start_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Stories
         * @description List all available stories with user progress.
         */
        get: operations["list_stories_api_v1_stories_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stories/{story_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Story
         * @description Get story details with user progress.
         */
        get: operations["get_story_api_v1_stories__story_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stories/{story_id}/chapter/{chapter_id}/cover": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Chapter Cover
         * @description Generate an AI cover image for a story chapter.
         */
        get: operations["get_chapter_cover_api_v1_stories__story_id__chapter__chapter_id__cover_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stories/{story_id}/chapters": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Story Chapters
         * @description Get all chapters for a story with completion status.
         */
        get: operations["get_story_chapters_api_v1_stories__story_id__chapters_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stories/{story_id}/chapters/{chapter_id}/check-goals": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Check Chapter Goals
         * @description Check narrative goal completion for a chapter session using French morphological matching.
         */
        post: operations["check_chapter_goals_api_v1_stories__story_id__chapters__chapter_id__check_goals_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stories/{story_id}/chapters/{chapter_id}/complete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Complete Chapter
         * @description Complete a chapter and unlock the next one.
         */
        post: operations["complete_chapter_api_v1_stories__story_id__chapters__chapter_id__complete_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stories/{story_id}/discuss": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Start Story Discussion
         * @description Start a conversational session based on this story/article.
         */
        post: operations["start_story_discussion_api_v1_stories__story_id__discuss_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stories/{story_id}/input": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Process Story Input
         * @description Process player input in a story and get NPC response.
         */
        post: operations["process_story_input_api_v1_stories__story_id__input_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stories/{story_id}/make-choice": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Make Narrative Choice
         * @description Make a narrative branching choice and advance to the corresponding chapter.
         */
        post: operations["make_narrative_choice_api_v1_stories__story_id__make_choice_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stories/{story_id}/progress": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Story Progress
         * @description Get user's progress in a story.
         */
        get: operations["get_story_progress_api_v1_stories__story_id__progress_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stories/{story_id}/scene": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Current Scene
         * @description Get current scene for a story.
         */
        get: operations["get_current_scene_api_v1_stories__story_id__scene_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stories/{story_id}/scene/{scene_id}/visualization": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Scene Visualization
         * @description Generate an AI visualization for a story scene.
         *
         *     Returns a URL to a generated image that illustrates the scene.
         *     Results are cached for 1 week.
         *
         *     Args:
         *         style: Optional art style override (whimsical, dramatic, classic, minimal, fantasy)
         *         include_avatar: Whether to include user's avatar in the image
         */
        get: operations["get_scene_visualization_api_v1_stories__story_id__scene__scene_id__visualization_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stories/{story_id}/start": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Start Story
         * @description Start or resume a story.
         */
        post: operations["start_story_api_v1_stories__story_id__start_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stories/import": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Import Content
         * @description Import content from URL (YouTube/Article).
         */
        post: operations["import_content_api_v1_stories_import_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stories/library": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Library Books
         * @description List private guided-reading books for the current learner.
         */
        get: operations["list_library_books_api_v1_stories_library_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stories/library/{book_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Library Book
         * @description Read one private guided-reading book plus episode summaries.
         */
        get: operations["get_library_book_api_v1_stories_library__book_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stories/library/{book_id}/episodes/{order_index}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Library Episode
         * @description Read a passage-grounded episode and its generated exercise payload.
         */
        get: operations["get_library_episode_api_v1_stories_library__book_id__episodes__order_index__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stories/library/{book_id}/episodes/{order_index}/complete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Complete Library Episode
         * @description Mark a guided-reading episode complete and advance book progress.
         */
        post: operations["complete_library_episode_api_v1_stories_library__book_id__episodes__order_index__complete_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stories/library/upload": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Upload Library Book
         * @description Upload a book into the current user's private guided-reading library.
         */
        post: operations["upload_library_book_api_v1_stories_library_upload_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stories/upload-book": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Upload Book
         * @description Upload a book file and convert it to a private guided-reading library book.
         *     Returns a task_id to track progress.
         */
        post: operations["upload_book_api_v1_stories_upload_book_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stories/upload-status/{task_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Upload Status
         * @description Get DB-backed status for a guided-reading upload task.
         */
        get: operations["get_upload_status_api_v1_stories_upload_status__task_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/story-engine/archive": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Archive
         * @description WP-96 «Archives du journal»: every day the learner lived, as seasons of
         *     chapters of planches — the authored first day and fallback days included.
         *     Newest chapter first, days oldest first; one season's days per call
         *     (``?season=N``, default the newest).
         */
        get: operations["archive_api_v1_story_engine_archive_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/story-engine/episodes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Episodes */
        get: operations["episodes_api_v1_story_engine_episodes_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/story-engine/episodes/{scene_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Episode
         * @description One of the owner's pages with its panels — a day's episode, or (WP-93) the
         *     «Lecture» page a READ step names (yesterday's episode, or today's «Coulisses»).
         *     Anyone else's page, or an unknown id, is a 404.
         */
        get: operations["episode_api_v1_story_engine_episodes__scene_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/story-engine/episodes/{scene_id}/audio": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Audio Manifest
         * @description What is already spoken. Never starts a paid call.
         *
         *     A client opens with this so that a learner who has listened before — or on
         *     a second device — hears the episode without spending anything, and so that
         *     ``status: "disabled"`` reaches the page as data rather than as a 404.
         */
        get: operations["audio_manifest_api_v1_story_engine_episodes__scene_id__audio_get"];
        put?: never;
        /**
         * Synthesize Audio
         * @description Speak the episode, or say honestly that it is not spoken.
         *
         *     Idempotent by revision: the second call for the same scene text returns the
         *     stored clips and makes no request. The row lock is what keeps two devices —
         *     or a double tap — from paying twice for the same episode.
         */
        post: operations["synthesize_audio_api_v1_story_engine_episodes__scene_id__audio_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/story-engine/episodes/{scene_id}/audio/{clip_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Audio Clip
         * @description One spoken line.
         *
         *     Authorised through the scene, not through the clip's own ``user_id``: the
         *     scene is the thing the learner is allowed to read, and deriving the answer
         *     from it means a clip can never outlive that permission.
         */
        get: operations["audio_clip_api_v1_story_engine_episodes__scene_id__audio__clip_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/story-engine/episodes/{scene_id}/audio/prediction": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Prediction
         * @description Record what the learner predicted before listening.
         *
         *     Measurement, not marking: the response carries no score, nothing here
         *     reaches the capability rubric, and an ``unresolved`` scene is stored as
         *     unresolved rather than counted as a miss.
         */
        post: operations["prediction_api_v1_story_engine_episodes__scene_id__audio_prediction_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/story-engine/episodes/{scene_id}/position": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Position */
        put: operations["position_api_v1_story_engine_episodes__scene_id__position_put"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/story-engine/season-frontier": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Season Frontier
         * @description The segments of ``season`` recently active learners are on: the nightly forge
         *     builds the place their pages reach soonest first. Public, cached, and segment ids
         *     only (``app/services/season/frontier.py``).
         */
        get: operations["season_frontier_api_v1_story_engine_season_frontier_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/story-engine/world-orders": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * World Orders
         * @description What the season's recent lives have left in Le Quartier (a thing at a place, a
         *     place the story named): the nightly forge builds from it. Public like the frontier,
         *     cached, fiction only (``app/services/season/frontier.py``).
         */
        get: operations["world_orders_api_v1_story_engine_world_orders_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/story-engine/world-state": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * World State
         * @description The learner's own world for Le Quartier to lay: what their story set and left.
         */
        get: operations["world_state_api_v1_story_engine_world_state_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Users
         * @description Return a paginated list of users ordered by recency.
         */
        get: operations["list_users_api_v1_users__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/{user_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read User By Id
         * @description Fetch a user profile when it is the current user or an admin request.
         */
        get: operations["read_user_by_id_api_v1_users__user_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Current User
         * @description Return the authenticated user profile.
         */
        get: operations["read_current_user_api_v1_users_me_get"];
        put?: never;
        post?: never;
        /**
         * Delete Current User
         * @description Permanently delete the authenticated user account.
         */
        delete: operations["delete_current_user_api_v1_users_me_delete"];
        options?: never;
        head?: never;
        /**
         * Update Current User
         * @description Allow the authenticated user to update their profile details.
         */
        patch: operations["update_current_user_api_v1_users_me_patch"];
        trace?: never;
    };
    "/api/v1/users/me/email": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Change Current User Email
         * @description Ask to change the sign-in address (S4 stage 3).
         *
         *     Needs the password and a verified current address. The new address is held
         *     in ``pending_email`` and gets a code; ``email`` changes only when that code
         *     is typed (``POST /auth/verify-email``), and the old address is then told.
         */
        patch: operations["change_current_user_email_api_v1_users_me_email_patch"];
        trace?: never;
    };
    "/api/v1/users/me/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Export User Data
         * @description Export all user data as JSON for GDPR compliance.
         *
         *     Returns comprehensive data including:
         *     - User profile
         *     - Vocabulary progress
         *     - Grammar progress
         *     - Error tracking
         *     - Session history
         *     - Achievements
         */
        get: operations["export_user_data_api_v1_users_me_export_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/me/password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Change Current User Password
         * @description Change the current user's password and revoke existing sessions.
         */
        patch: operations["change_current_user_password_api_v1_users_me_password_patch"];
        trace?: never;
    };
    "/api/v1/users/me/settings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Read Current User Settings
         * @description Return the authenticated user's editable settings bundle.
         */
        get: operations["read_current_user_settings_api_v1_users_me_settings_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Update Current User Settings
         * @description Update the authenticated user's account and app preferences.
         */
        patch: operations["update_current_user_settings_api_v1_users_me_settings_patch"];
        trace?: never;
    };
    "/api/v1/users/me/sign-out-all": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sign Out All Devices
         * @description Sign out from all devices by invalidating all user sessions.
         *
         *     This forces re-authentication on all devices.
         *     Note: Actual implementation depends on session management strategy.
         *     For JWT, this would require a token blacklist or version increment.
         */
        post: operations["sign_out_all_devices_api_v1_users_me_sign_out_all_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/vocabulary/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Vocabulary
         * @description Return vocabulary items with optional pagination.
         */
        get: operations["list_vocabulary_api_v1_vocabulary__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/vocabulary/{word_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Vocabulary Word
         * @description Retrieve a vocabulary word by identifier.
         */
        get: operations["get_vocabulary_word_api_v1_vocabulary__word_id__get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/vocabulary/{word_id}/biography": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Vocabulary Word Biography
         * @description Return a concise, user-aware memory thread for a vocabulary word.
         */
        get: operations["get_vocabulary_word_biography_api_v1_vocabulary__word_id__biography_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/vocabulary/band-check": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List Band Checks
         * @description The sub-bands below the learner's level whose words a short check can credit.
         */
        get: operations["list_band_checks_api_v1_vocabulary_band_check_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/vocabulary/band-check/{sub_band}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Start Band Check
         * @description This attempt's check for one sub-band: meaning choices, no answer key.
         */
        get: operations["start_band_check_api_v1_vocabulary_band_check__sub_band__get"];
        put?: never;
        /**
         * Submit Band Check
         * @description Grade the check; a pass credits the band (sampled) and the bands below (inferred).
         */
        post: operations["submit_band_check_api_v1_vocabulary_band_check__sub_band__post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/vocabulary/band-check/ladder": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Band Check Ladder
         * @description WP-127: the top-down check — the next band to check, or why there is none.
         */
        get: operations["band_check_ladder_api_v1_vocabulary_band_check_ladder_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/vocabulary/conjugation/review": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Conjugation Review Queue
         * @description Return due/new irregular conjugation drill prompts.
         */
        get: operations["get_conjugation_review_queue_api_v1_vocabulary_conjugation_review_get"];
        put?: never;
        /**
         * Submit Conjugation Review
         * @description Rate an irregular conjugation item.
         */
        post: operations["submit_conjugation_review_api_v1_vocabulary_conjugation_review_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/vocabulary/coverage": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Vocabulary Coverage
         * @description Return the three-axis coverage map for the learner.
         */
        get: operations["get_vocabulary_coverage_api_v1_vocabulary_coverage_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/vocabulary/due-context": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Vocabulary Due Context
         * @description Return SRS and contextual vocabulary buckets for mobile practice surfaces.
         */
        get: operations["get_vocabulary_due_context_api_v1_vocabulary_due_context_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/vocabulary/keep": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Keep Vocabulary Word
         * @description WP-78 — keep a tapped word in the learner's Lexique, with its sentence.
         *
         *     Learner-scoped by construction (``app/services/kept_words.py``): the shared
         *     catalogue row is never written. Idempotent for the same word and sentence.
         */
        post: operations["keep_vocabulary_word_api_v1_vocabulary_keep_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/vocabulary/lookup": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lookup Vocabulary Word
         * @description Lookup a vocabulary word by its surface form.
         */
        get: operations["lookup_vocabulary_word_api_v1_vocabulary_lookup_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/vocabulary/new-words": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get New Words Pace
         * @description Owner request, 2 Nov: the learner's daily new words, today's extras, the
         *     «Noch 5 neue Wörter» offer and Réglages' steps, each with how much sooner it
         *     covers the words of their goal level.
         */
        get: operations["get_new_words_pace_api_v1_vocabulary_new_words_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/vocabulary/new-words/more": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Add Extra New Words
         * @description «Noch 5 neue Wörter»: today's cap grows by one step, then the client deals
         *     the continuation (``GET /vocabulary/due-context?drill=more``), which the cap
         *     now has room for. Refused past the day's last step.
         */
        post: operations["add_extra_new_words_api_v1_vocabulary_new_words_more_post"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/vocabulary/words-of-the-day": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get Words Of The Day
         * @description Return today's coordinated word slate, selecting it on first call.
         */
        get: operations["get_words_of_the_day_api_v1_vocabulary_words_of_the_day_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        /**
         * AbsenceView
         * @description WP-99 «Pendant votre absence». Present from two missed days, else ``null``.
         *
         *     ``greeting_fr`` is the scene's own line for the gap (the engine writes
         *     ``script_payload.absence``), ``null`` when there is none; ``entre_temps`` is
         *     at most five beats, oldest first, since the last finished day.
         */
        AbsenceView: {
            /** Days */
            days: number;
            /** Entre Temps */
            entre_temps: components["schemas"]["EntreTempsItem"][];
            /** Greeting Fr */
            greeting_fr: string | null;
            /** Lapsed Letters */
            lapsed_letters: components["schemas"]["LapsedLetter"][];
            /** Where Left */
            where_left: string[];
        };
        /**
         * AchievementProgressResponse
         * @description User achievement progress schema.
         */
        AchievementProgressResponse: {
            /** Achievement Id */
            achievement_id: number;
            /** Achievement Key */
            achievement_key: string;
            /** Completed */
            completed: boolean;
            /** Current Progress */
            current_progress: number;
            /** Description */
            description?: string | null;
            /** Icon Url */
            icon_url?: string | null;
            /** Name */
            name: string;
            /** Reward Item */
            reward_item?: string | null;
            /** Target Progress */
            target_progress: number;
            /** Tier */
            tier: string;
            /** Unlocked At */
            unlocked_at?: string | null;
            /** Xp Reward */
            xp_reward: number;
        };
        /**
         * AchievementUnlockResponse
         * @description Response after checking for achievement unlocks.
         */
        AchievementUnlockResponse: {
            /** Newly Unlocked */
            newly_unlocked?: components["schemas"]["app__schemas__achievement__AchievementRead"][];
            /** Total Unlocked */
            total_unlocked: number;
        };
        /**
         * AnalyticsStatisticsResponse
         * @description Rolling analytics metrics.
         */
        AnalyticsStatisticsResponse: {
            /** Accuracy */
            accuracy?: components["schemas"]["MetricPoint"][];
            /** Minutes Practiced */
            minutes_practiced?: components["schemas"]["MetricPoint"][];
            /** Reviews Completed */
            reviews_completed?: components["schemas"]["MetricPoint"][];
            /** Xp Earned */
            xp_earned?: components["schemas"]["MetricPoint"][];
        };
        /**
         * AnalyticsSummary
         * @description Headline learner statistics.
         */
        AnalyticsSummary: {
            /** Accuracy Rate */
            accuracy_rate?: number | null;
            /** Average Minutes */
            average_minutes: number;
            /** Current Streak */
            current_streak: number;
            /** Last Session At */
            last_session_at?: string | null;
            /** Longest Streak */
            longest_streak: number;
            /** Reviews Due Today */
            reviews_due_today: number;
            /** Reviews Due Week */
            reviews_due_week: number;
            /** Sessions Completed */
            sessions_completed: number;
            /** Total Minutes */
            total_minutes: number;
            /** Words Learning */
            words_learning: number;
            /** Words Mastered */
            words_mastered: number;
            /** Xp Earned */
            xp_earned: number;
        };
        /**
         * AnkiCardUpdate
         * @description Data for a single card from AnkiConnect.
         */
        AnkiCardUpdate: {
            /** Card Id */
            card_id: number;
            /** Deck Name */
            deck_name: string;
            /** Due */
            due?: number | null;
            /** Ease */
            ease?: number | null;
            /** Fields */
            fields: {
                [key: string]: string;
            };
            /** Interval */
            interval?: number | null;
            /** Lapses */
            lapses?: number | null;
            /** Model Name */
            model_name: string;
            /** Note Id */
            note_id: number;
            /** Ord */
            ord?: number | null;
            /** Reps */
            reps?: number | null;
        };
        /**
         * AnkiConnectSyncRequest
         * @description Payload for syncing data from AnkiConnect.
         */
        AnkiConnectSyncRequest: {
            /** Cards */
            cards: components["schemas"]["AnkiCardUpdate"][];
        };
        /**
         * AnkiDirectionSummary
         * @description Per-direction breakdown for Anki progress.
         */
        AnkiDirectionSummary: {
            /** Direction */
            direction: string;
            /** Due Today */
            due_today: number;
            /** Stage Counts */
            stage_counts: {
                [key: string]: number;
            };
            /** Total */
            total: number;
        };
        /**
         * AnkiDueCardsStatistics
         * @description Statistics about cards due for review.
         */
        AnkiDueCardsStatistics: {
            /**
             * Anki Scheduler
             * @description Cards due using Anki scheduler
             */
            anki_scheduler: number;
            /**
             * Fsrs Scheduler
             * @description Cards due using FSRS scheduler
             */
            fsrs_scheduler: number;
            /**
             * Total
             * @description Total cards due
             */
            total: number;
        };
        /**
         * AnkiImportRequest
         * @description Request schema for importing Anki cards from CSV text.
         */
        AnkiImportRequest: {
            /**
             * Csv Content
             * @description CSV content from Anki export
             */
            csv_content: string;
            /**
             * Deck Name
             * @description Optional deck name override
             */
            deck_name?: string | null;
            /**
             * Preserve Scheduling
             * @description Whether to preserve existing Anki scheduling data
             * @default true
             */
            preserve_scheduling?: boolean;
        };
        /**
         * AnkiImportResponse
         * @description Response schema for Anki import operations.
         */
        AnkiImportResponse: {
            /**
             * Message
             * @description Human-readable result message
             */
            message: string;
            /**
             * Statistics
             * @description Detailed import statistics
             */
            statistics: {
                [key: string]: unknown;
            };
            /**
             * Success
             * @description Whether the import was successful
             */
            success: boolean;
        };
        /**
         * AnkiProgressSummary
         * @description Aggregate Anki progress metrics.
         */
        AnkiProgressSummary: {
            /** Chart */
            chart: components["schemas"]["AnkiStageSlice"][];
            /** Directions */
            directions: {
                [key: string]: components["schemas"]["AnkiDirectionSummary"];
            };
            /** Due Today */
            due_today: number;
            /** Stage Totals */
            stage_totals: {
                [key: string]: number;
            };
            /** Total Cards */
            total_cards: number;
        };
        /**
         * AnkiReviewRequest
         * @description Payload for submitting an Anki-style review.
         */
        AnkiReviewRequest: {
            /** Answer Text */
            answer_text?: string | null;
            /** Correct */
            correct?: boolean | null;
            /** Direction */
            direction?: ("fr_to_native" | "native_to_fr") | null;
            /** Format */
            format?: ("flashcard" | "typed" | "cloze" | "audio" | "choice" | "spoken") | null;
            /**
             * Rating
             * @description Anki rating 0=Again,1=Hard,2=Good,3=Easy
             */
            rating: number;
            /** Response Time Ms */
            response_time_ms?: number | null;
            /** Word Id */
            word_id: number;
        };
        /**
         * AnkiReviewResponse
         * @description Response for an Anki review submission.
         */
        AnkiReviewResponse: {
            /** Correct */
            correct?: boolean | null;
            /** Due At */
            due_at?: string | null;
            /** Ease Factor */
            ease_factor?: number | null;
            /** Expected */
            expected?: string | null;
            /** Interval Days */
            interval_days?: number | null;
            /** Next Review */
            next_review?: string | null;
            /** Note Native */
            note_native?: string | null;
            /** Phase */
            phase?: string | null;
            /**
             * Scheduler
             * @default anki
             */
            scheduler?: string;
            /** Word Id */
            word_id: number;
        };
        /**
         * AnkiReviewStatistics
         * @description Statistics about review performance.
         */
        AnkiReviewStatistics: {
            /**
             * Anki Reviews
             * @description Reviews using Anki SM-2 scheduler
             */
            anki_reviews: number;
            /**
             * Average Rating
             * @description Average rating across all reviews
             */
            average_rating: number;
            /**
             * Fsrs Reviews
             * @description Reviews using FSRS scheduler
             */
            fsrs_reviews: number;
            /**
             * Period Days
             * @description Period covered by statistics in days
             */
            period_days: number;
            /**
             * Total Reviews
             * @description Total reviews in the period
             */
            total_reviews: number;
        };
        /**
         * AnkiStageSlice
         * @description Slice element for chart visualisation.
         */
        AnkiStageSlice: {
            /** Stage */
            stage: string;
            /** Value */
            value: number;
        };
        /**
         * AnkiStatisticsResponse
         * @description Complete statistics response for Anki integration.
         */
        AnkiStatisticsResponse: {
            due_cards: components["schemas"]["AnkiDueCardsStatistics"];
            import_statistics: components["schemas"]["AnkiVocabularyStatistics"];
            review_statistics: components["schemas"]["AnkiReviewStatistics"];
        };
        /**
         * AnkiVocabularyStatistics
         * @description Statistics about imported Anki vocabulary.
         */
        AnkiVocabularyStatistics: {
            /**
             * French To German Cards
             * @description Number of French→German cards
             */
            french_to_german_cards: number;
            /**
             * German To French Cards
             * @description Number of German→French cards
             */
            german_to_french_cards: number;
            /**
             * Paired Cards
             * @description Total cards that are part of pairs
             */
            paired_cards: number;
            /**
             * Total Vocabulary
             * @description Total vocabulary words from Anki
             */
            total_vocabulary: number;
            /**
             * Unique Pairs
             * @description Number of unique vocabulary pairs
             */
            unique_pairs: number;
            /**
             * User Progress Entries
             * @description User progress entries for Anki cards
             */
            user_progress_entries: number;
        };
        /**
         * AnkiWordProgressRead
         * @description Overview entry for an imported Anki card and its progress.
         */
        AnkiWordProgressRead: {
            /** Deck Name */
            deck_name?: string | null;
            /** Difficulty Level */
            difficulty_level?: number | null;
            /** Direction */
            direction?: string | null;
            /** Due At */
            due_at?: string | null;
            /** Ease Factor */
            ease_factor?: number | null;
            /** English Translation */
            english_translation?: string | null;
            /** French Translation */
            french_translation?: string | null;
            /** German Translation */
            german_translation?: string | null;
            /** Interval Days */
            interval_days?: number | null;
            /** Language */
            language: string;
            /**
             * Lapses
             * @default 0
             */
            lapses?: number;
            /** Last Review */
            last_review?: string | null;
            /** Learning Stage */
            learning_stage: string;
            /** Next Review */
            next_review?: string | null;
            /**
             * Proficiency Score
             * @default 0
             */
            proficiency_score?: number;
            /** Progress Difficulty */
            progress_difficulty?: number | null;
            /**
             * Reps
             * @default 0
             */
            reps?: number;
            /** Scheduler */
            scheduler?: string | null;
            /** State */
            state: string;
            /** Word */
            word: string;
            /** Word Id */
            word_id: number;
        };
        /** AnonymousClientErrorRequest */
        AnonymousClientErrorRequest: {
            /** Event Id */
            event_id?: string | null;
            /** Message */
            message: string;
            /** Release */
            release?: string | null;
            /** Route */
            route?: string | null;
            /**
             * Source
             * @default web
             */
            source?: string;
            /** Stack */
            stack?: string | null;
        };
        /** Answer */
        Answer: {
            /**
             * Answer
             * @default
             */
            answer?: string;
            /**
             * Format
             * @enum {string}
             */
            format: "card" | "judge" | "choose" | "tiles" | "type" | "fix" | "write" | "line" | "hear";
            /** Id */
            id: string;
            /** Ms */
            ms?: number | null;
        };
        /** AnswersRequest */
        AnswersRequest: {
            /** Answers */
            answers: components["schemas"]["Answer"][];
        };
        /**
         * AchievementRead
         * @description Achievement with unlock status.
         */
        app__api__v1__endpoints__grammar__AchievementRead: {
            /** Category */
            category: string | null;
            /** Description */
            description: string | null;
            /** Icon Url */
            icon_url: string | null;
            /** Id */
            id: number;
            /** Is Unlocked */
            is_unlocked: boolean;
            /** Key */
            key: string;
            /** Name */
            name: string;
            /** Progress */
            progress: number;
            /** Tier */
            tier: string;
            /** Unlocked At */
            unlocked_at: string | null;
            /** Xp Reward */
            xp_reward: number;
        };
        /**
         * AchievementRead
         * @description Achievement definition schema.
         */
        app__schemas__achievement__AchievementRead: {
            /** Achievement Key */
            achievement_key: string;
            /** Description */
            description?: string | null;
            /** Icon Url */
            icon_url?: string | null;
            /** Id */
            id: number;
            /** Name */
            name: string;
            /** Reward Item */
            reward_item?: string | null;
            /** Tier */
            tier: string;
            /** Xp Reward */
            xp_reward: number;
        };
        /**
         * AppealView
         * @description Package V stage 5: what «I think this is right» came back with.
         */
        AppealView: {
            check: components["schemas"]["VerdictView"];
            /** Reason */
            reason?: string | null;
            /** Remaining Today */
            remaining_today: number;
            /**
             * State
             * @enum {string}
             */
            state: "upheld" | "refused" | "unread";
        };
        /** ArchiveChapter */
        ArchiveChapter: {
            /**
             * Closed
             * @default false
             */
            closed?: boolean;
            /** Days */
            days?: components["schemas"]["ArchiveDay"][];
            /** Digest Fr */
            digest_fr?: string | null;
            /**
             * Finale
             * @default false
             */
            finale?: boolean;
            /** Index */
            index: number;
            /**
             * Prologue
             * @default false
             */
            prologue?: boolean;
            /** Title Fr */
            title_fr: string;
        };
        /**
         * ArchiveChoice
         * @description P12 round 2: a card the learner chose on a season page («Le choix»).
         */
        ArchiveChoice: {
            /** Label Fr */
            label_fr?: string | null;
            /** Reply Id */
            reply_id: string;
            /** Turn Id */
            turn_id: string;
        };
        /** ArchiveCurrent */
        ArchiveCurrent: {
            /** Chapter */
            chapter?: number | null;
            /** Season */
            season: number;
        };
        /**
         * ArchiveDay
         * @description One planche: a day the learner lived, engine-written or authored.
         */
        ArchiveDay: {
            /**
             * Act
             * @default 1
             */
            act?: number;
            /** Act Role */
            act_role?: string | null;
            /**
             * Authored
             * @default false
             */
            authored?: boolean;
            /** Can Do Id */
            can_do_id?: string | null;
            /** Character Id */
            character_id?: string | null;
            /** Choices */
            choices?: components["schemas"]["ArchiveChoice"][];
            /** Date */
            date: string;
            /** Edition No */
            edition_no?: number | null;
            /** Ending Fr */
            ending_fr?: string | null;
            /** Hook Fr */
            hook_fr?: string | null;
            /** Image Url */
            image_url?: string | null;
            /** Journey Id */
            journey_id: string;
            /** Learner Lines */
            learner_lines?: string[];
            /** Location Id */
            location_id?: string | null;
            /** Location Name */
            location_name?: string | null;
            /** Margin Notes */
            margin_notes?: components["schemas"]["MarginNote"][];
            /** Panels */
            panels?: components["schemas"]["ArchivePanel"][] | null;
            /**
             * Reread
             * @default false
             */
            reread?: boolean;
            /** Scene Id */
            scene_id?: string | null;
            /** Special */
            special?: "epreuve" | null;
            /** Title Fr */
            title_fr: string;
            /**
             * Today
             * @default false
             */
            today?: boolean;
        };
        /**
         * ArchivePanel
         * @description One panel of an authored day's page (the first day, a fallback day).
         */
        ArchivePanel: {
            /** Dialogue */
            dialogue?: components["schemas"]["ArchivePanelLine"][];
            /** Id */
            id: string;
            /** Image Url */
            image_url?: string | null;
            /** Index */
            index: number;
            /**
             * Narration Fr
             * @default
             */
            narration_fr?: string;
        };
        /** ArchivePanelLine */
        ArchivePanelLine: {
            /** Character Id */
            character_id: string;
            /** Character Name */
            character_name?: string | null;
            /** Text Fr */
            text_fr: string;
        };
        /** ArchiveSeason */
        ArchiveSeason: {
            /** Chapters */
            chapters?: components["schemas"]["ArchiveChapter"][];
            /**
             * Day Count
             * @default 0
             */
            day_count?: number;
            /**
             * Finished
             * @default false
             */
            finished?: boolean;
            /**
             * Loaded
             * @default false
             */
            loaded?: boolean;
            /** Number */
            number: number;
            /** Title Fr */
            title_fr: string;
        };
        /**
         * AssistanceLevel
         * @description Server-recorded assistance. Never taken from a client self-report.
         * @enum {string}
         */
        AssistanceLevel: "none" | "hint" | "translation" | "solution" | "suggested_response";
        /**
         * AssistantTurnRead
         * @description Assistant message accompanied by vocabulary plan.
         */
        AssistantTurnRead: {
            /**
             * Learning Focus
             * @description Normalized list of vocabulary, grammar, and error cues for the current learning moment
             */
            learning_focus?: components["schemas"]["LearningFocusRead"][];
            message: components["schemas"]["SessionMessageRead"];
            pending_moment?: components["schemas"]["LearningMomentRead"] | null;
            /**
             * Targeted Errors
             * @description Error patterns the assistant is subtly targeting for correction
             */
            targeted_errors?: components["schemas"]["TargetedErrorRead"][];
            /** Targets */
            targets?: components["schemas"]["TargetWordRead"][];
        };
        /** AtelierActiveSessionResponse */
        AtelierActiveSessionResponse: {
            session?: components["schemas"]["AtelierSessionStartResponse"] | null;
        };
        /** AtelierAlmanacResponse */
        AtelierAlmanacResponse: {
            /** Collectibles */
            collectibles?: {
                [key: string]: components["schemas"]["AtelierCollectibleRead"][];
            };
            /** Plates */
            plates?: components["schemas"]["AtelierPlateRead"][];
            /** Progress */
            progress?: {
                [key: string]: components["schemas"]["AtelierWorkshopProgressRead"];
            };
            /** Totals */
            totals?: {
                [key: string]: number;
            };
        };
        /** AtelierAttemptRepairRequest */
        AtelierAttemptRepairRequest: {
            /**
             * Erratum Index
             * @default 0
             */
            erratum_index?: number;
            /** Text */
            text: string;
        };
        /** AtelierAttemptRequest */
        AtelierAttemptRequest: {
            /** Answer Payload */
            answer_payload?: {
                [key: string]: unknown;
            };
            /** Concept Id */
            concept_id?: number | null;
            /** Confidence */
            confidence?: ("sure" | "unsure") | null;
            /** Exercise Id */
            exercise_id: string;
            /** Mode */
            mode: string;
            /**
             * Resubmit
             * @default false
             */
            resubmit?: boolean;
            /** Retest Source Attempt Id */
            retest_source_attempt_id?: string | null;
            /** Round */
            round: string;
        };
        /** AtelierAttemptResponse */
        AtelierAttemptResponse: {
            /** Ai Review */
            ai_review?: {
                [key: string]: unknown;
            };
            /**
             * Attempt Id
             * Format: uuid
             */
            attempt_id: string;
            check?: components["schemas"]["VerdictView"] | null;
            /** Correction */
            correction: {
                [key: string]: unknown;
            };
            /** Forge */
            forge?: {
                [key: string]: unknown;
            };
            /** Local Status */
            local_status?: string | null;
            /** Minted Collectibles */
            minted_collectibles?: components["schemas"]["AtelierCollectibleRead"][];
            /** Score 0 4 */
            score_0_4: number;
            /** Verdict */
            verdict: string;
        };
        /** AtelierCollectibleRead */
        AtelierCollectibleRead: {
            /**
             * Composed
             * @default false
             */
            composed?: boolean;
            /** Composed Into Id */
            composed_into_id?: string | null;
            /**
             * Id
             * Format: uuid
             */
            id: string;
            /** Kind */
            kind: string;
            /** Metadata */
            metadata?: {
                [key: string]: unknown;
            };
            /** Minted At */
            minted_at?: string | null;
            /** Source Kind */
            source_kind: string;
            /** Source Ref */
            source_ref: string;
        };
        /** AtelierCompleteResponse */
        AtelierCompleteResponse: {
            /** Minted Collectibles */
            minted_collectibles?: components["schemas"]["AtelierCollectibleRead"][];
            /** Recap */
            recap: {
                [key: string]: unknown;
            };
            /**
             * Session Id
             * Format: uuid
             */
            session_id: string;
        };
        /** AtelierConceptRead */
        AtelierConceptRead: {
            /** Anchor Examples */
            anchor_examples?: string[];
            /** Atelier Blueprint */
            atelier_blueprint?: {
                [key: string]: unknown;
            };
            /** Category */
            category?: string | null;
            /** Category Label Fr */
            category_label_fr?: string | null;
            /** Coach */
            coach?: {
                [key: string]: unknown;
            } | null;
            /** Core Rule */
            core_rule?: string | null;
            /** Due Errata */
            due_errata?: {
                [key: string]: unknown;
            }[];
            /** Exercise Tags */
            exercise_tags?: string[];
            /** External Id */
            external_id?: string | null;
            /** Id */
            id: number;
            /**
             * Is Foundation
             * @default false
             */
            is_foundation?: boolean;
            /** Level */
            level: string;
            /** Main Traps */
            main_traps?: string[];
            /**
             * Mastery
             * @default 0
             */
            mastery?: number;
            /** Name */
            name: string;
            /** Next Review */
            next_review?: string | null;
            /** Role */
            role?: string | null;
            /** Rule Card */
            rule_card?: {
                [key: string]: unknown;
            } | null;
            /** Subskill */
            subskill?: string | null;
            /** Title Fr */
            title_fr?: string | null;
            /** Title Native */
            title_native?: string | null;
        };
        /**
         * AtelierErrataAttemptRequest
         * @description An empty body is not an answer.
         *
         *     `answer_text: str = ""` let a missing or blank field through, and the service
         *     graded it as a wrong attempt: rating 1, `needs_repair`, one more lapse, the
         *     erratum pushed into `relearning`. A learner's memory strength must never be
         *     moved by a request that carried no answer.
         */
        AtelierErrataAttemptRequest: {
            /** Answer Text */
            answer_text: string;
        };
        /** AtelierErrataAttemptResponse */
        AtelierErrataAttemptResponse: {
            /** Answer Text */
            answer_text: string;
            /** Closure */
            closure?: {
                [key: string]: unknown;
            } | null;
            /** Erratum */
            erratum: {
                [key: string]: unknown;
            };
            /** Feedback */
            feedback: string;
            /** Is Correct */
            is_correct: boolean;
            /** Score 0 4 */
            score_0_4: number;
            /** Target Answer */
            target_answer: string;
            /** Task */
            task: {
                [key: string]: unknown;
            };
            /** Verdict */
            verdict: string;
        };
        /** AtelierErrataReviewRequest */
        AtelierErrataReviewRequest: {
            /**
             * Rating
             * @default 4
             */
            rating?: number;
            /**
             * Repaired
             * @default true
             */
            repaired?: boolean;
        };
        /** AtelierErrataReviewResponse */
        AtelierErrataReviewResponse: {
            /** Erratum */
            erratum: {
                [key: string]: unknown;
            };
        };
        /** AtelierErrataTaskResponse */
        AtelierErrataTaskResponse: {
            /** Task */
            task: {
                [key: string]: unknown;
            };
        };
        /** AtelierExerciseReportRequest */
        AtelierExerciseReportRequest: {
            /** Concept Id */
            concept_id?: number | null;
            /** Exercise Id */
            exercise_id?: string | null;
            /** Exercise Set Id */
            exercise_set_id?: string | null;
            /** Item Id */
            item_id?: string | null;
            /** Mode */
            mode?: string | null;
            /** Reason */
            reason: string;
            /** Round */
            round?: string | null;
            /** Session Id */
            session_id?: string | null;
        };
        /** AtelierExerciseReportResponse */
        AtelierExerciseReportResponse: {
            /**
             * Event Id
             * Format: uuid
             */
            event_id: string;
            /** Ok */
            ok: boolean;
        };
        /** AtelierForgeStateResponse */
        AtelierForgeStateResponse: {
            /** Rules */
            rules?: {
                [key: string]: unknown;
            }[];
        };
        /** AtelierForgeTestOutRequest */
        AtelierForgeTestOutRequest: {
            /** Concept Id */
            concept_id: number;
            /**
             * Short
             * @default false
             */
            short?: boolean;
            /** Source */
            source?: ("journey" | "cahier" | "forge") | null;
        };
        /** AtelierPlateRead */
        AtelierPlateRead: {
            /**
             * Composed
             * @default false
             */
            composed?: boolean;
            /** Composed Into Id */
            composed_into_id?: string | null;
            /**
             * Id
             * Format: uuid
             */
            id: string;
            /** Kind */
            kind: string;
            /** Members */
            members?: components["schemas"]["AtelierCollectibleRead"][];
            /** Metadata */
            metadata?: {
                [key: string]: unknown;
            };
            /** Minted At */
            minted_at?: string | null;
            /** Source Kind */
            source_kind: string;
            /** Source Ref */
            source_ref: string;
        };
        /** AtelierSessionStartRequest */
        AtelierSessionStartRequest: {
            /** Budget Seconds */
            budget_seconds?: number | null;
            /** Concept Ids */
            concept_ids?: number[] | null;
            /** Journey Step Id */
            journey_step_id?: string | null;
            /** Origin */
            origin?: ("journey" | "after_day" | "practice") | null;
            /** Preferred Concept Id */
            preferred_concept_id?: number | null;
            /** Preferred Vocabulary Ids */
            preferred_vocabulary_ids?: number[] | null;
        };
        /** AtelierSessionStartResponse */
        AtelierSessionStartResponse: {
            /** Attempts */
            attempts?: {
                [key: string]: unknown;
            }[];
            /** Concepts */
            concepts: components["schemas"]["AtelierConceptRead"][];
            /** Current Position */
            current_position?: {
                [key: string]: unknown;
            };
            /** Due Errata */
            due_errata?: {
                [key: string]: unknown;
            }[];
            /** Exercise Sets */
            exercise_sets: {
                [key: string]: unknown;
            }[];
            /** Forge */
            forge?: {
                [key: string]: unknown;
            };
            /** Learning Moments */
            learning_moments?: {
                [key: string]: unknown;
            };
            /** Quote */
            quote: {
                [key: string]: unknown;
            };
            /** Recap */
            recap?: {
                [key: string]: unknown;
            };
            /**
             * Session Id
             * Format: uuid
             */
            session_id: string;
            /** Status */
            status: string;
            /** Submitted Map */
            submitted_map?: {
                [key: string]: boolean;
            };
            /** Target Vocabulary */
            target_vocabulary?: {
                [key: string]: unknown;
            }[];
            /** Target Vocabulary Ids */
            target_vocabulary_ids?: number[];
        };
        /** AtelierTodayResponse */
        AtelierTodayResponse: {
            /** Atlas */
            atlas: {
                [key: string]: unknown;
            }[];
            /** Cefr */
            cefr?: {
                [key: string]: unknown;
            };
            /** Concepts */
            concepts: components["schemas"]["AtelierConceptRead"][];
            /** Due Errata */
            due_errata?: {
                [key: string]: unknown;
            }[];
            /** Intake */
            intake?: {
                [key: string]: unknown;
            } | null;
            /** Library Episode */
            library_episode?: {
                [key: string]: unknown;
            } | null;
            /** Onboarding */
            onboarding?: {
                [key: string]: unknown;
            };
            /** Phrase Of Day */
            phrase_of_day?: {
                [key: string]: unknown;
            } | null;
            /** Progress */
            progress?: {
                [key: string]: unknown;
            };
            /** Quote */
            quote: {
                [key: string]: unknown;
            };
            /** Serial */
            serial?: {
                [key: string]: unknown;
            } | null;
            /** Serial Episode */
            serial_episode?: {
                [key: string]: unknown;
            } | null;
            /** Streak */
            streak?: {
                [key: string]: unknown;
            } | null;
            /** Summary */
            summary: {
                [key: string]: unknown;
            };
        };
        /** AtelierWorkshopComposeRequest */
        AtelierWorkshopComposeRequest: {
            /**
             * Target
             * @enum {string}
             */
            target: "plate_semaine" | "plate_chapter" | "colophon";
        };
        /** AtelierWorkshopComposeResponse */
        AtelierWorkshopComposeResponse: {
            /** Members */
            members?: components["schemas"]["AtelierCollectibleRead"][];
            /** Minted Collectibles */
            minted_collectibles?: components["schemas"]["AtelierCollectibleRead"][];
            plate: components["schemas"]["AtelierCollectibleRead"];
            /** Progress */
            progress?: {
                [key: string]: components["schemas"]["AtelierWorkshopProgressRead"];
            };
        };
        /** AtelierWorkshopProgressRead */
        AtelierWorkshopProgressRead: {
            /** Available */
            available: number;
            /** Member Kind */
            member_kind: string;
            /** Progress */
            progress: number;
            /** Required */
            required: number;
            /** Shortfall */
            shortfall: number;
            /** Target */
            target: string;
        };
        /** AttemptResult */
        AttemptResult: {
            assistance_level: components["schemas"]["AssistanceLevel"];
            /** Character Lines */
            character_lines: components["schemas"]["ThreadLine"][];
            /** Character Reply Fr */
            character_reply_fr: string | null;
            check: components["schemas"]["VerdictView"] | null;
            /**
             * Contract Version
             * @default 1
             * @constant
             */
            contract_version: 1;
            correction: components["schemas"]["JourneyCorrection"] | null;
            /** Evidence Ref */
            evidence_ref: string;
            journey: components["schemas"]["JourneySnapshot"];
            next_turn: components["schemas"]["NextTurn"] | null;
            /**
             * Pending
             * @default false
             */
            pending: boolean;
            /** Repeat Line Fr */
            repeat_line_fr: string | null;
            /**
             * Reply Source
             * @default none
             * @enum {string}
             */
            reply_source: "authored" | "model" | "none";
            /** Slip Note Native */
            slip_note_native: string | null;
            stage: components["schemas"]["AttemptStage"] | null;
            task_outcome: components["schemas"]["TaskOutcome"];
        };
        /**
         * AttemptStage
         * @description Le Quartier phase 1: what one answer staged on an authored page.
         */
        AttemptStage: {
            /** Beats */
            beats: components["schemas"]["StagePanel"][];
            /**
             * Chosen
             * @default false
             */
            chosen: boolean;
            /**
             * Closing
             * @default false
             */
            closing: boolean;
            /** Next Turn Id */
            next_turn_id: string | null;
            /** Reply Id */
            reply_id: string | null;
            /** Turn Id */
            turn_id: string;
        };
        /**
         * AudioSessionEndRequest
         * @description Request to end an audio session.
         */
        AudioSessionEndRequest: {
            /** Session Id */
            session_id: string;
        };
        /**
         * AudioSessionEndResponse
         * @description Summary when ending an audio session.
         */
        AudioSessionEndResponse: {
            /** Cast Memory */
            cast_memory?: {
                [key: string]: unknown;
            } | null;
            /** Due Words Reused */
            due_words_reused?: string[];
            /** Duration Seconds */
            duration_seconds: number;
            /** Errors Practiced */
            errors_practiced: number;
            /** Longest Answer */
            longest_answer: string;
            /** Longest Answer Words */
            longest_answer_words: number;
            /** Message */
            message: string;
            /** Produced Words */
            produced_words: number;
            /** Session Id */
            session_id: string;
            /** Tomorrow Focus */
            tomorrow_focus: string;
            /** Total Xp */
            total_xp: number;
            /** Turns */
            turns: number;
        };
        /**
         * AudioSessionMessageRequest
         * @description User's transcribed speech.
         */
        AudioSessionMessageRequest: {
            /** Conversation History */
            conversation_history?: {
                [key: string]: unknown;
            }[];
            /** Session Id */
            session_id: string;
            /** User Text */
            user_text: string;
        };
        /**
         * AudioSessionMessageResponse
         * @description AI response to user's message.
         */
        AudioSessionMessageResponse: {
            /** Ai Audio Text */
            ai_audio_text: string;
            /** Ai Response */
            ai_response: string;
            /** Check */
            check?: {
                [key: string]: unknown;
            } | null;
            /** Detected Errors */
            detected_errors?: {
                [key: string]: unknown;
            }[];
            /** Minted Collectibles */
            minted_collectibles?: {
                [key: string]: unknown;
            }[];
            /**
             * Should Show Text
             * @default false
             */
            should_show_text?: boolean;
            /** Vocabulary Credit */
            vocabulary_credit?: {
                [key: string]: unknown;
            };
            /**
             * Xp Awarded
             * @default 0
             */
            xp_awarded?: number;
        };
        /**
         * AudioSessionStartRequest
         * @description Request to start an audio session.
         */
        AudioSessionStartRequest: {
            /** Scenario Id */
            scenario_id?: string | null;
        };
        /**
         * AudioSessionStartResponse
         * @description Response when starting an audio session.
         */
        AudioSessionStartResponse: {
            /** Context */
            context: {
                [key: string]: unknown;
            };
            /** Opening Audio Text */
            opening_audio_text: string;
            /** Opening Message */
            opening_message: string;
            /** Session Id */
            session_id: string;
        };
        /**
         * AvatarRewardRead
         * @description One avatar item an achievement unlocks, and how close the learner is.
         */
        AvatarRewardRead: {
            /** Achievement Key */
            achievement_key: string;
            /** Current */
            current: number;
            /** Description */
            description: string | null;
            /** Item */
            item: string;
            /** Name */
            name: string;
            /** Slot */
            slot: string;
            /** Target */
            target: number;
            /** Tier */
            tier: string;
            /** Unlocked */
            unlocked: boolean;
            /** Unlocked At */
            unlocked_at: string | null;
        };
        /**
         * AvatarState
         * @description The learner's avatar, the items they have unlocked, and every reward.
         */
        AvatarState: {
            /** Avatar */
            avatar: {
                [key: string]: boolean | number | string;
            } | null;
            /** Rewards */
            rewards: components["schemas"]["AvatarRewardRead"][];
            /** Unlocked */
            unlocked: string[];
        };
        /**
         * AvatarUpdate
         * @description ``PUT /avatar``: the whole avatar config, replacing the stored one.
         *
         *     Typed loosely on purpose: the service validates the shape, so every refusal
         *     is one 422 with a readable ``detail``.
         */
        AvatarUpdate: {
            /** Avatar */
            avatar: {
                [key: string]: boolean | number | string;
            };
        };
        /** BandCheckItem */
        BandCheckItem: {
            /** Fr */
            fr: string;
            /** Id */
            id: string;
            /** Options */
            options: string[];
        };
        /**
         * BandCheckLadder
         * @description WP-127: the top-down check — where it stands and what to check next.
         */
        BandCheckLadder: {
            /** Bands */
            bands: components["schemas"]["BandCheckSubBand"][];
            /** Items Per Check */
            items_per_check: number;
            /** Max Checks Per Visit */
            max_checks_per_visit: number;
            /** Next */
            next?: string | null;
            /** Pass Correct */
            pass_correct: number;
            /** Policy Version */
            policy_version: string;
            /** Resume Band */
            resume_band?: string | null;
            /** Status */
            status: string;
            /** Visit Checks Left */
            visit_checks_left: number;
            /** Visit Checks Used */
            visit_checks_used: number;
        };
        /** BandCheckResult */
        BandCheckResult: {
            /** Attempt Id */
            attempt_id?: string | null;
            /** Correct */
            correct: number;
            /**
             * Credited Inferred
             * @default 0
             */
            credited_inferred?: number;
            /**
             * Credited Sampled
             * @default 0
             */
            credited_sampled?: number;
            /** Credited Words */
            credited_words: number;
            /** Inferred Bands */
            inferred_bands?: string[];
            /** Ladder Status */
            ladder_status?: string | null;
            /** Missed */
            missed: string[];
            /** Next */
            next?: string | null;
            /** Pass Correct */
            pass_correct?: number | null;
            /** Passed */
            passed: boolean;
            /** Policy Version */
            policy_version?: string | null;
            /**
             * Replayed
             * @default false
             */
            replayed?: boolean;
            /** Resume Band */
            resume_band?: string | null;
            /** Sub Band */
            sub_band: string;
            /** Total */
            total: number;
        };
        /** BandCheckStart */
        BandCheckStart: {
            /** Attempt Id */
            attempt_id?: string | null;
            /** Items */
            items: components["schemas"]["BandCheckItem"][];
            /** Pass Correct */
            pass_correct?: number | null;
            /** Pass Share */
            pass_share: number;
            /** Policy Version */
            policy_version?: string | null;
            /** Sub Band */
            sub_band: string;
        };
        /** BandCheckSubBand */
        BandCheckSubBand: {
            /** Credit Kind */
            credit_kind?: string | null;
            /** Credited */
            credited: boolean;
            /**
             * Missed
             * @default false
             */
            missed?: boolean;
            /** Sub Band */
            sub_band: string;
            /** Words */
            words: number;
        };
        /** BandCheckSubmit */
        BandCheckSubmit: {
            /** Answers */
            answers?: {
                [key: string]: number | null;
            };
            /** Attempt Id */
            attempt_id?: string | null;
        };
        /** Bilan */
        Bilan: {
            /** Closed */
            closed: boolean;
            /** Days */
            days: components["schemas"]["BilanDay"][];
            /** Days Played */
            days_played: number;
            /** Is Current */
            is_current: boolean;
            /**
             * Language
             * @enum {string}
             */
            language: "en" | "de" | "fr";
            /** Level */
            level: string;
            /** Lines */
            lines: components["schemas"]["BilanLine"][];
            /** Next Week Start */
            next_week_start?: string | null;
            /** Previous Week Start */
            previous_week_start?: string | null;
            /** Rules */
            rules: components["schemas"]["BilanRule"][];
            story: components["schemas"]["BilanStory"];
            /** Timezone */
            timezone: string;
            /** Week End */
            week_end: string;
            /** Week Start */
            week_start: string;
            /** Weeks */
            weeks: components["schemas"]["BilanWeekRef"][];
            words: components["schemas"]["BilanWords"];
        };
        /** BilanCard */
        BilanCard: {
            /** Days Played */
            days_played: number;
            /** Week Start */
            week_start?: string | null;
        };
        /** BilanDay */
        BilanDay: {
            /** Date */
            date: string;
            /** Future */
            future: boolean;
            /** Played */
            played: boolean;
        };
        /** BilanDecision */
        BilanDecision: {
            /** Date */
            date: string;
            /**
             * Kind
             * @enum {string}
             */
            kind: "choice" | "promise" | "resolved";
            /** Label Fr */
            label_fr: string;
        };
        /** BilanEpisode */
        BilanEpisode: {
            /** Date */
            date: string;
            /** Title Fr */
            title_fr: string;
        };
        /** BilanLine */
        BilanLine: {
            /** Date */
            date: string;
            /** Source */
            source: string;
            /** Text Fr */
            text_fr: string;
        };
        /** BilanRule */
        BilanRule: {
            /** Concept Id */
            concept_id: number;
            /** From Label */
            from_label?: string | null;
            /** From Stage */
            from_stage: string;
            /** Stage */
            stage: string;
            /** Stage Label */
            stage_label?: string | null;
            /** Title */
            title: string;
            /** Title Fr */
            title_fr: string;
        };
        /** BilanStory */
        BilanStory: {
            /** Decisions */
            decisions: components["schemas"]["BilanDecision"][];
            /** Episodes */
            episodes: components["schemas"]["BilanEpisode"][];
            /** Next Fr */
            next_fr?: string | null;
        };
        /** BilanWeekRef */
        BilanWeekRef: {
            /** Days Played */
            days_played: number;
            /** Week Start */
            week_start: string;
        };
        /** BilanWord */
        BilanWord: {
            /** Gloss */
            gloss: string;
            /** Word */
            word: string;
        };
        /** BilanWords */
        BilanWords: {
            /** Held Count */
            held_count: number;
            /** New Count */
            new_count: number;
            /** Reviewed Count */
            reviewed_count: number;
            /** Shown */
            shown: components["schemas"]["BilanWord"][];
        };
        /** Body_import_anki_cards_api_v1_anki_import_post */
        Body_import_anki_cards_api_v1_anki_import_post: {
            /**
             * Deck Name
             * @description Override deck name
             */
            deck_name?: string | null;
            /**
             * File
             * Format: binary
             * @description Anki CSV export file
             */
            file: string;
            /**
             * Preserve Scheduling
             * @description Preserve Anki scheduling data
             * @default true
             */
            preserve_scheduling?: boolean;
        };
        /** Body_listen_api_v1_jour_practice__practice_id__listen_post */
        Body_listen_api_v1_jour_practice__practice_id__listen_post: {
            /** Expected */
            expected?: string[] | null;
            /**
             * File
             * Format: binary
             */
            file: string;
        };
        /** Body_submit_photo_api_v1_intake_photo_post */
        Body_submit_photo_api_v1_intake_photo_post: {
            /**
             * File
             * Format: binary
             */
            file: string;
        };
        /** Body_transcribe_audio_api_v1_audio_transcribe_post */
        Body_transcribe_audio_api_v1_audio_transcribe_post: {
            /** Call Id */
            call_id?: string | null;
            /**
             * File
             * Format: binary
             */
            file: string;
            /** Journey Id */
            journey_id?: string | null;
            /** Step Id */
            step_id?: string | null;
            /**
             * Surface
             * @default unknown
             */
            surface?: string;
        };
        /** Body_transcribe_mission_audio_api_v1_missions_audio_transcribe_post */
        Body_transcribe_mission_audio_api_v1_missions_audio_transcribe_post: {
            /**
             * File
             * Format: binary
             */
            file: string;
        };
        /** Body_upload_book_api_v1_stories_upload_book_post */
        Body_upload_book_api_v1_stories_upload_book_post: {
            /** Author */
            author?: string | null;
            /**
             * File
             * Format: binary
             */
            file: string;
            /**
             * Max Chapters
             * @default 0
             */
            max_chapters?: number;
            /**
             * Target Levels
             * @default A1,A2,B1
             */
            target_levels?: string | null;
            /** Title */
            title?: string | null;
        };
        /** Body_upload_library_book_api_v1_stories_library_upload_post */
        Body_upload_library_book_api_v1_stories_library_upload_post: {
            /** Author */
            author?: string | null;
            /**
             * File
             * Format: binary
             */
            file: string;
            /**
             * Target Level
             * @default A2
             */
            target_level?: string | null;
            /** Title */
            title?: string | null;
        };
        /**
         * BulkImportRequest
         * @description Request to bulk import grammar concepts.
         */
        BulkImportRequest: {
            /** Concepts */
            concepts: components["schemas"]["GrammarConceptCreate"][];
        };
        /** CapabilityEvidence */
        CapabilityEvidence: {
            capability_key: components["schemas"]["CapabilityKey"];
            /** Context Native */
            context_native: string;
            modality: components["schemas"]["InputMode"];
            /**
             * Observed On
             * Format: date
             */
            observed_on: string;
            state: components["schemas"]["CapabilityState"];
        };
        /**
         * CapabilityKey
         * @description What the rubric reports on. The first three are scenario objectives.
         *
         *     ``REGISTER`` (WP-33, wired by WP-37) is the odd one out and deliberately so:
         *     it is a *dimension* re-read from the same respond turns, scored by the same
         *     ``_summarize`` and the same ladder — one rubric, never a second one
         *     (CONTRACTS §8). It carries no scenario of its own, which is why
         *     ``journey_capabilities._SCENARIO_KEYS`` — not ``tuple(CapabilityKey)`` — is
         *     what the evidence reader groups by. It is last because the wire list is
         *     ordered by this enum and the register line belongs after the three
         *     capabilities it is read from.
         * @enum {string}
         */
        CapabilityKey: "order_at_cafe" | "arrange_meeting" | "explain_delay" | "register";
        /** CapabilityProgress */
        CapabilityProgress: {
            /** Capabilities */
            capabilities: components["schemas"]["CapabilitySummary"][];
            /**
             * Contract Version
             * @default 1
             * @constant
             */
            contract_version: 1;
            /** Rubric Version */
            rubric_version: string;
        };
        /**
         * CapabilityState
         * @enum {string}
         */
        CapabilityState: "not_tried" | "with_support" | "independent_once" | "used_again_later" | "unknown";
        /** CapabilitySummary */
        CapabilitySummary: {
            capability_key: components["schemas"]["CapabilityKey"];
            /** Evidence */
            evidence: components["schemas"]["CapabilityEvidence"][];
            /** Latest Qualifying On */
            latest_qualifying_on: string | null;
            /** Modalities */
            modalities: components["schemas"]["InputMode"][];
            state: components["schemas"]["CapabilityState"];
            /** Title Native */
            title_native: string;
        };
        /** CarnetBand */
        CarnetBand: {
            /** Band */
            band: string;
            /** Can Dos */
            can_dos?: components["schemas"]["CarnetCanDo"][];
            /** Title Native */
            title_native: string;
        };
        /** CarnetCanDo */
        CarnetCanDo: {
            /** Character Id */
            character_id?: string | null;
            /** Id */
            id: string;
            /** Quote Fr */
            quote_fr?: string | null;
            /** Scene Id */
            scene_id?: string | null;
            /** Scene Title Fr */
            scene_title_fr?: string | null;
            /** Source */
            source?: string | null;
            /** Stamped At */
            stamped_at?: string | null;
            /** Title Fr */
            title_fr?: string | null;
            /** Title Native */
            title_native?: string | null;
        };
        /**
         * CarnetResponse
         * @description WP-95 «Le Carnet» — ``GET /api/v1/can-dos``.
         */
        CarnetResponse: {
            /** Bands */
            bands?: components["schemas"]["CarnetBand"][];
            /** Current Band */
            current_band?: string | null;
        };
        /** CarteCounts */
        CarteCounts: {
            /** France */
            france: number;
            /** Idf */
            idf: number;
            /** Paris */
            paris: number;
            /** Unplaced */
            unplaced: number;
        };
        /** CartePin */
        CartePin: {
            /** Closed At */
            closed_at?: string | null;
            /** Contribution Fr */
            contribution_fr?: string | null;
            /** Contribution Kind */
            contribution_kind?: string | null;
            /**
             * Contribution Spans
             * @default []
             */
            contribution_spans?: [
                number,
                number
            ][];
            /** Dossier Id */
            dossier_id: string;
            /**
             * Due Words
             * @default 0
             */
            due_words?: number;
            /** Headline Fr */
            headline_fr: string;
            /** Kept Words */
            kept_words: string[];
            /** Lat */
            lat: number;
            /**
             * Level
             * @enum {string}
             */
            level: "france" | "idf" | "paris";
            /** Lon */
            lon: number;
            /** Place Id */
            place_id?: string | null;
            /** Place Label Fr */
            place_label_fr: string;
            /** Plate Url */
            plate_url?: string | null;
            /**
             * Precision
             * @enum {string}
             */
            precision: "exact" | "city" | "region";
            /** Question Fr */
            question_fr?: string | null;
            relecture?: components["schemas"]["CarteRelectureMark"] | null;
            /** Session Id */
            session_id: string;
            vignette?: components["schemas"]["CarteVignette"] | null;
            /** Week */
            week: string;
        };
        /** CarteQuartierPlace */
        CarteQuartierPlace: {
            /** Id */
            id: string;
            /** Label Fr */
            label_fr: string;
            /** Lat */
            lat: number;
            /** Lon */
            lon: number;
            /** Name Fr */
            name_fr: string;
            /** Plate Url */
            plate_url?: string | null;
        };
        /** CarteRelectureMark */
        CarteRelectureMark: {
            /** Read At */
            read_at?: string | null;
            /**
             * State
             * @enum {string}
             */
            state: "eligible" | "read";
        };
        /** CarteReview */
        CarteReview: {
            /** Headline Fr */
            headline_fr?: string | null;
            /** Items */
            items: components["schemas"]["CarteReviewItem"][];
            /** Place Id */
            place_id: string;
            /** Place Label Fr */
            place_label_fr: string;
            /** Plate Url */
            plate_url?: string | null;
            /** Week */
            week: string;
            /** Words */
            words: components["schemas"]["CarteReviewWord"][];
        };
        /** CarteReviewGrade */
        CarteReviewGrade: {
            /** Item Id */
            item_id: string;
            /** Remaining */
            remaining: number;
            /** Results */
            results: components["schemas"]["CarteReviewResult"][];
            /** Task Type */
            task_type: string;
        };
        /** CarteReviewGradeRequest */
        CarteReviewGradeRequest: {
            /**
             * Assisted
             * @default false
             */
            assisted?: boolean;
            /** Item Id */
            item_id: string;
            /** Text */
            text?: string | null;
            /** Tile Ids */
            tile_ids?: string[] | null;
        };
        /** CarteReviewItem */
        CarteReviewItem: {
            /** Answer Key */
            answer_key?: {
                [key: string]: unknown;
            } | null;
            /** Audio Url */
            audio_url?: string | null;
            /** Id */
            id: string;
            /** Options */
            options: components["schemas"]["CarteReviewOption"][];
            /** Progress Ids */
            progress_ids: string[];
            /** Prompt Fr */
            prompt_fr?: string | null;
            /**
             * Task Type
             * @enum {string}
             */
            task_type: "match_pairs" | "word_bank" | "unscramble" | "dictation";
        };
        /** CarteReviewOption */
        CarteReviewOption: {
            /** Id */
            id: string;
            /** Side */
            side?: ("fr" | "native") | null;
            /** Text Fr */
            text_fr: string;
        };
        /** CarteReviewResult */
        CarteReviewResult: {
            /** Correct */
            correct: boolean;
            /** Due At */
            due_at?: string | null;
            /** Progress Id */
            progress_id: string;
            /** Rating */
            rating: number;
            /** Word Id */
            word_id: number;
        };
        /** CarteReviewWord */
        CarteReviewWord: {
            /** Gloss */
            gloss: string;
            /** Line Fr */
            line_fr: string;
            /** Progress Id */
            progress_id: string;
            /** Sentence Fr */
            sentence_fr: string;
            /** Session Id */
            session_id: string;
            /** Speaker Id */
            speaker_id: string;
            /** Speaker Name */
            speaker_name: string;
            /** Week */
            week: string;
            /** Word */
            word: string;
            /** Word Id */
            word_id: number;
        };
        /** CarteView */
        CarteView: {
            counts: components["schemas"]["CarteCounts"];
            /**
             * Due Total
             * @default 0
             */
            due_total?: number;
            /** Pins */
            pins: components["schemas"]["CartePin"][];
            /** Quartier */
            quartier: components["schemas"]["CarteQuartierPlace"][];
        };
        /** CarteVignette */
        CarteVignette: {
            /** Kept Contribution */
            kept_contribution: boolean;
            /** Pictogram Svg */
            pictogram_svg: string;
            /**
             * Ring
             * @enum {string}
             */
            ring: "headline" | "question" | "report";
        };
        /**
         * CastIntroEntry
         * @description WP-75. One face of the cast, introduced on the learner's first day.
         *
         *     ``character_id`` names a directory under
         *     ``web-frontend/public/assets/serial/characters/``; ``role_native`` and
         *     ``line_native`` are in the learner's language, ``line_fr`` is one short A1
         *     line the character says.
         */
        CastIntroEntry: {
            /** Character Id */
            character_id: string;
            /** Line Fr */
            line_fr: string;
            /** Line Native */
            line_native: string;
            /** Name */
            name: string;
            /** Role Native */
            role_native: string;
        };
        /**
         * CEFRProgressResponse
         * @description Visible CEFR estimate, threshold breakdown, and forecast.
         */
        CEFRProgressResponse: {
            /** Breakdown */
            breakdown?: {
                [key: string]: unknown;
            };
            /** Can Dos Stamped */
            can_dos_stamped?: number | null;
            /** Can Dos Total */
            can_dos_total?: number | null;
            /** Checkpoint */
            checkpoint?: {
                [key: string]: unknown;
            } | null;
            /** Computed Estimate */
            computed_estimate?: string | null;
            /** Coverage */
            coverage?: {
                [key: string]: unknown;
            } | null;
            /** Daily Minutes */
            daily_minutes?: number | null;
            /** Declared Level */
            declared_level?: string | null;
            /** Estimate */
            estimate: string;
            /** Estimate Source */
            estimate_source?: string | null;
            /** Forecast */
            forecast?: {
                [key: string]: unknown;
            } | null;
            /** Generated At */
            generated_at?: string | null;
            /** Level Label */
            level_label?: string | null;
            /** Next Can Do */
            next_can_do?: {
                [key: string]: unknown;
            } | null;
            /** Next Level */
            next_level?: string | null;
            /** Placement */
            placement?: {
                [key: string]: unknown;
            } | null;
            /** Release Floor */
            release_floor?: string | null;
            /** Rhythm */
            rhythm?: string | null;
            /** Rhythm Priors */
            rhythm_priors?: {
                [key: string]: unknown;
            } | null;
            /** Signals */
            signals?: {
                [key: string]: unknown;
            };
            /** Target */
            target: string;
            /** Thresholds */
            thresholds?: {
                [key: string]: {
                    [key: string]: number;
                };
            };
            /** Today Delta */
            today_delta?: {
                [key: string]: unknown;
            };
            /** Version */
            version: string;
        };
        /**
         * ChapterCompletionRequest
         * @description Request to complete a chapter.
         */
        ChapterCompletionRequest: {
            /** Goals Completed */
            goals_completed?: string[];
            /** Session Id */
            session_id: string;
        };
        /**
         * ChapterCompletionResponse
         * @description Response for chapter completion.
         */
        ChapterCompletionResponse: {
            /** Achievements Unlocked */
            achievements_unlocked?: {
                [key: string]: unknown;
            }[];
            /**
             * Is Perfect
             * @default false
             */
            is_perfect?: boolean;
            next_chapter?: components["schemas"]["ChapterRead"] | null;
            /** Next Chapter Id */
            next_chapter_id?: string | null;
            /**
             * Story Completed
             * @default false
             */
            story_completed?: boolean;
            /** Xp Earned */
            xp_earned: number;
        };
        /**
         * ChapterConceptRead
         * @description Grammar concept for a chapter.
         */
        ChapterConceptRead: {
            /** Category */
            category: string | null;
            /** Description */
            description: string | null;
            /** Id */
            id: number;
            /** Is Due */
            is_due: boolean;
            /** Level */
            level: string;
            /** Name */
            name: string;
            /** Reps */
            reps: number;
            /** Score */
            score: number;
            /** State */
            state: string;
            /** Visualization Type */
            visualization_type: string | null;
        };
        /**
         * ChapterRead
         * @description Schema for chapter information.
         */
        ChapterRead: {
            /** Id */
            id: string;
            /** Order Index */
            order_index: number;
            /** Story Id */
            story_id: string;
            /** Target Level */
            target_level?: string | null;
            /** Title */
            title: string;
        };
        /**
         * ChapterWithStatusRead
         * @description Chapter with user completion status for chapter timeline.
         */
        ChapterWithStatusRead: {
            /**
             * Completion Xp
             * @default 75
             */
            completion_xp?: number;
            /** Id */
            id: string;
            /**
             * Is Completed
             * @default false
             */
            is_completed?: boolean;
            /**
             * Is Locked
             * @default false
             */
            is_locked?: boolean;
            /** Order Index */
            order_index: number;
            /**
             * Perfect Completion Xp
             * @default 150
             */
            perfect_completion_xp?: number;
            /** Story Id */
            story_id: string;
            /** Target Level */
            target_level?: string | null;
            /** Title */
            title: string;
            /**
             * Was Perfect
             * @default false
             */
            was_perfect?: boolean;
        };
        /** ChoiceAttemptInput */
        ChoiceAttemptInput: {
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            mode: "choice";
            /** Option Id */
            option_id: string;
        };
        /**
         * ChoiceOptionRead
         * @description Schema for player choice options.
         */
        ChoiceOptionRead: {
            /** Id */
            id: string;
            /** Text */
            text: string;
        };
        /** ClaimAnswers */
        ClaimAnswers: {
            /** Answers */
            answers?: string[];
            /** Kind */
            kind: string;
            /** Target Id */
            target_id: string;
        };
        /**
         * ClaimRequest
         * @description «Je connais déjà », on one erratum or one word.
         */
        ClaimRequest: {
            /** Kind */
            kind: string;
            /** Target Id */
            target_id: string;
        };
        /** ClientErrorRequest */
        ClientErrorRequest: {
            /** Event Id */
            event_id?: string | null;
            /** Message */
            message: string;
            /** Route */
            route?: string | null;
            /**
             * Source
             * @default web
             */
            source?: string;
            /** Stack */
            stack?: string | null;
        };
        /**
         * ConceptGraphEdge
         * @description Edge in the concept dependency graph.
         */
        ConceptGraphEdge: {
            /** Source */
            source: number;
            /** Target */
            target: number;
        };
        /**
         * ConceptGraphNode
         * @description Node in the concept dependency graph.
         */
        ConceptGraphNode: {
            /** Category */
            category: string | null;
            /** Description */
            description: string | null;
            /** Id */
            id: number;
            /** Is Locked */
            is_locked: boolean;
            /** Level */
            level: string;
            /** Name */
            name: string;
            /** Prerequisites */
            prerequisites: number[];
            /** Reps */
            reps: number;
            /** Score */
            score: number;
            /** State */
            state: string;
            /** Visualization Type */
            visualization_type: string | null;
        };
        /**
         * ConceptGraphResponse
         * @description Complete concept dependency graph.
         */
        ConceptGraphResponse: {
            /** Edges */
            edges: components["schemas"]["ConceptGraphEdge"][];
            /** Levels */
            levels: {
                [key: string]: number[];
            };
            /** Nodes */
            nodes: components["schemas"]["ConceptGraphNode"][];
        };
        /**
         * ConjugationReviewRequest
         * @description Payload for rating one verb x tense conjugation item.
         */
        ConjugationReviewRequest: {
            /** Answer Text */
            answer_text?: string | null;
            /** Lemma */
            lemma: string;
            /** Person */
            person?: string | null;
            /** Rating */
            rating: number;
            /** Response Time Ms */
            response_time_ms?: number | null;
            /** Tense */
            tense: string;
        };
        /**
         * ConjugationReviewResponse
         * @description Result after scheduling a conjugation item.
         */
        ConjugationReviewResponse: {
            /** Correct */
            correct?: boolean | null;
            /** Expected */
            expected?: string | null;
            /** Lapses */
            lapses: number;
            /** Lemma */
            lemma: string;
            /** Next Review */
            next_review?: string | null;
            /** Note Native */
            note_native?: string | null;
            /** Proficiency Score */
            proficiency_score: number;
            /** Reps */
            reps: number;
            /** State */
            state: string;
            /** Tense */
            tense: string;
        };
        /** ConsentRequest */
        ConsentRequest: {
            /** Language */
            language?: string | null;
            /**
             * Surface
             * @default signup
             * @enum {string}
             */
            surface?: "signup" | "settings" | "reconsent";
            /** Version */
            version: string;
        };
        /** ConsentStatus */
        ConsentStatus: {
            /** Accepted At */
            accepted_at?: string | null;
            /** Accepted Version */
            accepted_version?: string | null;
            /** Current Version */
            current_version: string;
            /**
             * Up To Date
             * @default false
             */
            up_to_date?: boolean;
        };
        /**
         * ConsequenceRead
         * @description Schema for consequences of player actions.
         */
        ConsequenceRead: {
            /** Description */
            description?: string | null;
            /** Target */
            target: string;
            /** Type */
            type: string;
            /** Value */
            value?: unknown;
        };
        /** ContentImportRequest */
        ContentImportRequest: {
            /** Url */
            url: string;
        };
        /** CrCounts */
        CrCounts: {
            /** False Alarms */
            false_alarms: number;
            /** Missed */
            missed: number;
            /** Noticed */
            noticed: number;
            /** Repaired */
            repaired: number;
            /** Seeded */
            seeded: number;
        };
        /** CrDraftView */
        CrDraftView: {
            /** Band */
            band: string;
            /** Byline Fr */
            byline_fr: string;
            /** Dossier Id */
            dossier_id: string;
            /** Errors Count */
            errors_count: number;
            /** Id */
            id: string;
            /** Kicker Fr */
            kicker_fr: string;
            /** Options Enabled */
            options_enabled: boolean;
            result?: components["schemas"]["CrResult"] | null;
            /** Sentences */
            sentences: string[];
            /** Title Fr */
            title_fr: string;
            /** Units */
            units: components["schemas"]["CrUnit"][];
        };
        /** CrFalseAlarm */
        CrFalseAlarm: {
            /** Fix Fr */
            fix_fr?: string | null;
            /** Sentence Index */
            sentence_index: number;
            /** Span */
            span: number[];
            /** Text Fr */
            text_fr: string;
        };
        /** CrMark */
        CrMark: {
            /** Fix Fr */
            fix_fr?: string | null;
            /**
             * Picked
             * @default false
             */
            picked?: boolean;
            /** Sentence Index */
            sentence_index: number;
            /** Span */
            span: number[];
        };
        /** CrMarksRequest */
        CrMarksRequest: {
            /** Marks */
            marks?: components["schemas"]["CrMark"][];
        };
        /** CrResult */
        CrResult: {
            counts: components["schemas"]["CrCounts"];
            /** Dossier Id */
            dossier_id: string;
            /** False Alarms */
            false_alarms: components["schemas"]["CrFalseAlarm"][];
            /** Id */
            id: string;
            /** Outcomes */
            outcomes: components["schemas"]["CrSeedOutcome"][];
            /** Releve Href */
            releve_href: string;
            /** Romy Line Fr */
            romy_line_fr: string;
            /** Sentences */
            sentences: string[];
        };
        /** CrSeedOutcome */
        CrSeedOutcome: {
            /** Correct Fr */
            correct_fr: string;
            /** Fix Fr */
            fix_fr?: string | null;
            /** Grammar Point */
            grammar_point: string;
            /**
             * Outcome
             * @enum {string}
             */
            outcome: "repaired" | "noticed" | "missed";
            /** Sentence Index */
            sentence_index: number;
            /**
             * Source
             * @enum {string}
             */
            source: "errata" | "classique";
            /** Span */
            span: number[];
            /** Wrong Fr */
            wrong_fr: string;
        };
        /**
         * CrUnit
         * @description One tappable unit (a word, or a contraction pair like «de le»).
         */
        CrUnit: {
            /** Options */
            options?: string[] | null;
            /** Sentence Index */
            sentence_index: number;
            /** Span */
            span: number[];
            /** Text */
            text: string;
        };
        /** CrWeek */
        CrWeek: {
            /** Corrected */
            corrected: string[];
            /** Dossiers */
            dossiers: components["schemas"]["CrWeekDossier"][];
            /** Label */
            label: string;
            /** Week */
            week: string;
        };
        /** CrWeekDossier */
        CrWeekDossier: {
            /** Evergreen */
            evergreen: boolean;
            /** Id */
            id: string;
            /** Title Fr */
            title_fr: string;
            /** Topic */
            topic: string;
        };
        /**
         * DailyWordEntry
         * @description One word on today's slate with its triple-stamp state.
         */
        DailyWordEntry: {
            /** Anchor */
            anchor?: string | null;
            /**
             * Bucket
             * @default due
             */
            bucket?: string;
            /** Example Sentence */
            example_sentence?: string | null;
            /** Example Translation */
            example_translation?: string | null;
            /** Gender */
            gender?: string | null;
            /** Number */
            number?: string | null;
            /** Part Of Speech */
            part_of_speech?: string | null;
            /** Stamps */
            stamps?: {
                [key: string]: string | null;
            };
            /** Translation */
            translation?: string | null;
            /**
             * Triple
             * @default false
             */
            triple?: boolean;
            /** Word */
            word: string;
            /** Word Id */
            word_id: number;
        };
        /**
         * DailyWordSlateResponse
         * @description Les mots du jour — the day's coordinated vocabulary slate.
         */
        DailyWordSlateResponse: {
            /** Date */
            date: string;
            /**
             * Triples
             * @default 0
             */
            triples?: number;
            /**
             * Version
             * @default mots-du-jour-v1
             */
            version?: string;
            /** Words */
            words?: components["schemas"]["DailyWordEntry"][];
        };
        /**
         * DaySession
         * @description Round 3 (owner, 2026-10-14): the day as one sequence — Szene, Grammatik
         *     (La Forge), Wörter, Fertig (order: owner, 1 Nov 2026) — at the learner's pace. See ``app.services.daily_session``.
         */
        DaySession: {
            /**
             * Done
             * @default false
             */
            done: boolean;
            /**
             * Minutes Left
             * @default 0
             */
            minutes_left: number;
            /** Next Kind */
            next_kind: ("scene" | "grammar" | "words" | "finish") | null;
            /**
             * Pace
             * @enum {string}
             */
            pace: "ruhig" | "normal" | "schnell";
            /** Steps */
            steps: components["schemas"]["DaySessionStep"][];
            tally: components["schemas"]["DaySessionTally"];
        };
        /**
         * DaySessionStep
         * @description Round 3: one of the day's four steps, in order.
         */
        DaySessionStep: {
            /** Count */
            count: number | null;
            /** Href */
            href: string | null;
            /**
             * Kind
             * @enum {string}
             */
            kind: "scene" | "grammar" | "words" | "finish";
            /**
             * Minutes
             * @default 0
             */
            minutes: number;
            /** New Left */
            new_left: number | null;
            /** Reviews */
            reviews: number | null;
            /**
             * State
             * @enum {string}
             */
            state: "done" | "next" | "todo";
        };
        /** DaySessionTally */
        DaySessionTally: {
            /**
             * Acts
             * @default 0
             */
            acts: number;
            /**
             * Exercises
             * @default 0
             */
            exercises: number;
            /**
             * Scenes
             * @default 0
             */
            scenes: number;
            /**
             * Story Words
             * @default 0
             */
            story_words: number;
            /**
             * Words
             * @default 0
             */
            words: number;
        };
        /**
         * DayTimeEstimate
         * @description WP-128 — the one estimate every surface shows: Home, the entry, the plan, the ending.
         *
         *     ``core_seconds`` is the recommended core path — the story and its practice —
         *     which the selected rhythm (``budget_seconds``) budgets. ``basis`` says where
         *     it comes from: ``plan`` (today's planned day) or ``forecast`` (before the
         *     day is planned: the learner's recent planned cores, else the rhythm's prior).
         *     ``longer_day``: the story alone does not fit the rhythm; it is planned
         *     whole, never cut, and said before the learner starts.
         */
        DayTimeEstimate: {
            /**
             * Basis
             * @enum {string}
             */
            basis: "plan" | "forecast";
            /** Budget Seconds */
            budget_seconds: number;
            /** Core Seconds */
            core_seconds: number;
            /** Extensions */
            extensions: components["schemas"]["TimeExtension"][];
            /**
             * Longer Day
             * @default false
             */
            longer_day: boolean;
        };
        /** DebriefRequest */
        DebriefRequest: {
            /**
             * Free Line
             * @default
             */
            free_line?: string;
            /**
             * Outcome
             * @description done | partly | not_yet
             */
            outcome: string;
        };
        /** DeclareRequest */
        DeclareRequest: {
            /**
             * Declaration
             * @default
             */
            declaration?: string;
        };
        /**
         * DeskPrompt
         * @description «Le bureau» (WP-121/122): one of the Revue's other desks, folded into an
         *     ordinary practice day after the ending. Advanced, not answered — each desk
         *     grades through its own routes. The client mounts:
         *
         *     * ``relecture`` — ``CarteRelecture`` on ``relecture`` (the offer of
         *       ``GET /revue/relecture/offer``), answered with ``POST /revue/relecture/{session_id}``;
         *     * ``radio`` — the Radio bulletin of ``dossier_id`` (``GET /revue/radio/{id}``),
         *       listen first, then the dictée, then «C'est entendu»;
         *     * ``correcteur`` — ``CorrecteurDesk`` on a new draft of ``dossier_id``
         *       (``POST /revue/correcteur/{id}``);
         *     * ``papier`` (``REVUE_PLANNED_STEP_ENABLED``) — the Papier itself, on the Papier
         *       day only, after its ending: the player opens the week's Papier there
         *       (``RvJourneyPapier``); ``seconds`` is what the plan priced it at.
         */
        DeskPrompt: {
            /**
             * Desk
             * @enum {string}
             */
            desk: "relecture" | "radio" | "correcteur" | "papier";
            /** Dossier Id */
            dossier_id: string | null;
            relecture: components["schemas"]["RelectureOffer"] | null;
            /** Seconds */
            seconds: number | null;
            /** Title Fr */
            title_fr: string;
        };
        /** DeskStep */
        DeskStep: {
            /**
             * Act
             * @default 1
             */
            act: number;
            /** Assistance Used */
            assistance_used: components["schemas"]["AssistanceLevel"][];
            /** Estimated Seconds */
            estimated_seconds: number;
            /** Id */
            id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "desk";
            /** Ordinal */
            ordinal: number;
            prompt: components["schemas"]["DeskPrompt"];
            status: components["schemas"]["StepStatus"];
        };
        /**
         * DetectedErrorRead
         * @description Serialized error feedback for API consumers.
         */
        DetectedErrorRead: {
            /** Category */
            category: string;
            /** Code */
            code: string;
            /** Confidence */
            confidence: number;
            /**
             * Is Recurring
             * @default false
             */
            is_recurring?: boolean;
            /** Last Seen */
            last_seen?: string | null;
            /** Message */
            message: string;
            /**
             * Occurrence Count
             * @default 1
             */
            occurrence_count?: number;
            /** Severity */
            severity: string;
            /** Span */
            span: string;
            /** Suggestion */
            suggestion?: string | null;
        };
        /**
         * DossierEnvelope
         * @description One shape for every route, so the page renders one state machine.
         */
        DossierEnvelope: {
            /** Check */
            check?: {
                [key: string]: unknown;
            } | null;
            /** Claim Kinds */
            claim_kinds?: string[];
            /** Dossier */
            dossier?: {
                [key: string]: unknown;
            } | null;
            /**
             * Items Required
             * @default 2
             */
            items_required?: number;
            /** Verdict */
            verdict?: {
                [key: string]: unknown;
            } | null;
            /**
             * Version
             * @default learner-model-v1
             */
            version?: string;
        };
        /**
         * DueConceptRead
         * @description A concept due for review.
         */
        DueConceptRead: {
            /** Category */
            category: string | null;
            /** Current Score */
            current_score: number | null;
            /** Current State */
            current_state: string;
            /** Description */
            description: string | null;
            /** Id */
            id: number;
            /** Level */
            level: string;
            /** Name */
            name: string;
            /** Reps */
            reps: number;
        };
        /** EclairAnswer */
        EclairAnswer: {
            /** Answer */
            answer?: string | null;
            /** Id */
            id: string;
        };
        /** EclairFinishRequest */
        EclairFinishRequest: {
            /** Answers */
            answers?: components["schemas"]["EclairAnswer"][];
            /** Elapsed Ms */
            elapsed_ms?: number | null;
        };
        /** EclairStartRequest */
        EclairStartRequest: {
            /** Concept Id */
            concept_id?: number | null;
            /** Pair */
            pair?: string | null;
        };
        /** EmailVerificationCode */
        EmailVerificationCode: {
            /** Code */
            code: string;
        };
        /**
         * EntreTempsItem
         * @description WP-99. One off-screen beat the cast lived while the learner was away.
         */
        EntreTempsItem: {
            /** Character Id */
            character_id: string | null;
            /** Date */
            date: string | null;
            /** Text Fr */
            text_fr: string;
        };
        /** EpisodeAudioClipRead */
        EpisodeAudioClipRead: {
            /** Char Count */
            char_count: number;
            /** Character Id */
            character_id: string;
            /** Content Type */
            content_type: string;
            /** Id */
            id: string;
            /** Line Key */
            line_key: string;
            /** Ordinal */
            ordinal: number;
            /** Text Fr */
            text_fr: string;
            /** Voice */
            voice: string;
        };
        /** EpisodeAudioManifestRead */
        EpisodeAudioManifestRead: {
            /** Clips */
            clips: components["schemas"]["EpisodeAudioClipRead"][];
            /** Reason */
            reason: string;
            /** Revision */
            revision: string;
            /**
             * Status
             * @enum {string}
             */
            status: "disabled" | "absent" | "empty" | "ready" | "failed";
            /** Truncated */
            truncated: boolean;
        };
        /**
         * EpisodeHeadline
         * @description WP-109: today's episode as Home and the Feuilleton headline it.
         */
        EpisodeHeadline: {
            arc: components["schemas"]["HeadlineArc"] | null;
            /** Cast */
            cast: components["schemas"]["HeadlineCastMember"][];
            /** Cast Variants */
            cast_variants: {
                [key: string]: string;
            };
            /** Edition No */
            edition_no: number | null;
            /** Image Url */
            image_url: string | null;
            /**
             * Reread
             * @default false
             */
            reread: boolean;
            /** Season Title Fr */
            season_title_fr: string | null;
            stage: components["schemas"]["HeadlineStage"] | null;
            /** Teaser Fr */
            teaser_fr: string | null;
            /** Teaser Open Fr */
            teaser_open_fr: string | null;
            /** Title Fr */
            title_fr: string | null;
        };
        /** EpisodeRead */
        EpisodeRead: {
            /** Brief Payload */
            brief_payload?: {
                [key: string]: unknown;
            };
            /** Episode Index */
            episode_index: number;
            /** Hook From Previous */
            hook_from_previous?: {
                [key: string]: unknown;
            } | null;
            /**
             * Kind
             * @enum {string}
             */
            kind: "mission" | "feuilleton";
            /** Location Id */
            location_id?: string | null;
            /** Mission Id */
            mission_id?: string | null;
            /** Scene Id */
            scene_id?: string | null;
            /**
             * Status
             * @default available
             */
            status?: ("available" | "in_progress" | "completed") | string;
            /**
             * Thread Id
             * Format: uuid
             */
            thread_id: string;
        } & {
            [key: string]: unknown;
        };
        /**
         * EpisodeResult
         * @description How an episode went, for the comparison at the end of the season.
         */
        EpisodeResult: {
            /**
             * Aloud
             * @default 0
             */
            aloud?: number;
            /** Day */
            day: number;
            first?: components["schemas"]["Share"];
            heard?: components["schemas"]["Share"];
            /**
             * Said
             * @default 0
             */
            said?: number;
            /** Sentences */
            sentences?: string[];
            /**
             * Version
             * @enum {string}
             */
            version: "A2" | "B1";
        };
        /** EpreuveCanDo */
        EpreuveCanDo: {
            /** Id */
            id: string;
            /** Title Fr */
            title_fr: string | null;
            /** Title Native */
            title_native: string | null;
        };
        /**
         * EpreuveView
         * @description WP-94 «Numéro spécial» — the band the épreuve closes and its can-dos.
         */
        EpreuveView: {
            /** Band */
            band: string | null;
            /** Can Dos */
            can_dos: components["schemas"]["EpreuveCanDo"][];
        };
        /**
         * ErrorCategoryCount
         * @description Error count by category.
         */
        ErrorCategoryCount: {
            /** Category */
            category: string;
            /** Count */
            count: number;
        };
        /**
         * ErrorFeedback
         * @description Aggregate feedback for a learner message.
         */
        ErrorFeedback: {
            /** Error Stats */
            error_stats?: components["schemas"]["ErrorOccurrenceStats"][];
            /** Errors */
            errors: components["schemas"]["DetectedErrorRead"][];
            /** Metadata */
            metadata?: {
                [key: string]: unknown;
            };
            /** Review Vocabulary */
            review_vocabulary?: string[];
            /** Summary */
            summary: string;
        };
        /**
         * ErrorOccurrenceStats
         * @description Statistics about error occurrences for spaced repetition.
         */
        ErrorOccurrenceStats: {
            /** Category */
            category: string;
            /** Last Seen */
            last_seen?: string | null;
            /** Next Review */
            next_review?: string | null;
            /**
             * Occurrences Today
             * @default 0
             */
            occurrences_today?: number;
            /** Pattern */
            pattern?: string | null;
            /**
             * State
             * @default new
             */
            state?: string;
            /** Total Occurrences */
            total_occurrences: number;
        };
        /**
         * ErrorPattern
         * @description Common learner error grouping.
         */
        ErrorPattern: {
            /** Count */
            count: number;
            /** Error Type */
            error_type: string;
            /** Example */
            example?: string | null;
            /** Severity */
            severity?: string | null;
        };
        /**
         * ErrorPatternsResponse
         * @description Collection of frequent learner errors.
         */
        ErrorPatternsResponse: {
            /** Items */
            items?: components["schemas"]["ErrorPattern"][];
            /** Total */
            total: number;
        };
        /**
         * ErrorStageCounts
         * @description Error counts by SRS stage.
         */
        ErrorStageCounts: {
            /**
             * Learning
             * @default 0
             */
            learning?: number;
            /**
             * Mastered
             * @default 0
             */
            mastered?: number;
            /**
             * New
             * @default 0
             */
            new?: number;
            /**
             * Relearning
             * @default 0
             */
            relearning?: number;
            /**
             * Review
             * @default 0
             */
            review?: number;
        };
        /**
         * ErrorSummary
         * @description Anki-like summary for error tracking.
         */
        ErrorSummary: {
            /** Categories */
            categories?: components["schemas"]["ErrorCategoryCount"][];
            /** Due Today */
            due_today: number;
            stage_counts: components["schemas"]["ErrorStageCounts"];
            /** Total Errors */
            total_errors: number;
        };
        /**
         * EvidenceKind
         * @description How strong the observation is. Reading or tapping is never production.
         * @enum {string}
         */
        EvidenceKind: "recognized" | "produced_supported" | "produced_independent" | "not_yet" | "unscored";
        /**
         * FeedbackReportCreate
         * @description Payload submitted by the global feedback widget.
         */
        FeedbackReportCreate: {
            /**
             * Category
             * @enum {string}
             */
            category: "bug" | "broken_link" | "content" | "layout" | "slow_loading" | "suggestion" | "other" | "looks_wrong";
            /** Context Payload */
            context_payload?: {
                [key: string]: unknown;
            };
            /** Message */
            message?: string | null;
            /** Route */
            route: string;
            /** Screen */
            screen?: string | null;
            /** Url */
            url?: string | null;
            /** User Agent */
            user_agent?: string | null;
            /** Viewport */
            viewport?: {
                [key: string]: unknown;
            };
            /**
             * Wants Reply
             * @default false
             */
            wants_reply?: boolean;
        };
        /**
         * FeedbackReportRead
         * @description Stored feedback report returned to the submitter or admins.
         */
        FeedbackReportRead: {
            /** Category */
            category: string;
            /** Context Payload */
            context_payload: {
                [key: string]: unknown;
            };
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            /**
             * Id
             * Format: uuid
             */
            id: string;
            /** Message */
            message?: string | null;
            /** Route */
            route: string;
            /** Screen */
            screen?: string | null;
            /** Url */
            url?: string | null;
            /** User Agent */
            user_agent?: string | null;
            /**
             * User Id
             * Format: uuid
             */
            user_id: string;
            /** Viewport */
            viewport: {
                [key: string]: unknown;
            };
            /**
             * Wants Reply
             * @default false
             */
            wants_reply?: boolean;
        };
        /** FinishRequest */
        FinishRequest: {
            episode?: components["schemas"]["EpisodeResult"] | null;
            /** Practice Id */
            practice_id?: string | null;
        };
        /** FollowupRequest */
        FollowupRequest: {
            /**
             * Text
             * @default
             */
            text?: string;
        };
        /**
         * ForgeEntry
         * @description WP-S4 — where «Forge today's rule» opens, and how the day carries it.
         *
         *     ``folded``: Soutenu and Intensif carry the forge inside the day (a step in
         *     the Scène movement); Home then keeps «More practice» after the day.
         *     Léger and Régulier (``folded`` false) get the forge as the after-day chip.
         */
        ForgeEntry: {
            /**
             * Blocks Today
             * @default 0
             */
            blocks_today: number;
            /** Budget Seconds */
            budget_seconds: number;
            /** Concept Id */
            concept_id: number | null;
            /**
             * Folded
             * @default false
             */
            folded: boolean;
            /**
             * Href
             * @default /atelier?mode=forge
             */
            href: string;
        };
        /**
         * ForgePrompt
         * @description WP-S4 «La Forge», folded into the day: a hand-off, not an exercise.
         *
         *     ``href`` opens the forge block on today's rule; ``forged`` turns true once
         *     a forge block started from this step was completed, so the step reads
         *     «Continue» when the learner comes back. Both are projected, never stored.
         */
        ForgePrompt: {
            /** Budget Seconds */
            budget_seconds: number;
            /** Concept Id */
            concept_id: number | null;
            /**
             * Forged
             * @default false
             */
            forged: boolean;
            /**
             * Href
             * @default /atelier?mode=forge
             */
            href: string;
            /**
             * Title Fr
             * @default
             */
            title_fr: string;
            /**
             * Title Native
             * @default
             */
            title_native: string;
        };
        /** ForgeStep */
        ForgeStep: {
            /**
             * Act
             * @default 1
             */
            act: number;
            /** Assistance Used */
            assistance_used: components["schemas"]["AssistanceLevel"][];
            /** Estimated Seconds */
            estimated_seconds: number;
            /** Id */
            id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "forge";
            /** Ordinal */
            ordinal: number;
            prompt: components["schemas"]["ForgePrompt"];
            status: components["schemas"]["StepStatus"];
        };
        /** GlossRequest */
        GlossRequest: {
            /**
             * Sentence
             * @default
             */
            sentence?: string;
            /** Word */
            word: string;
        };
        /**
         * GoalCheckRequest
         * @description Request to check narrative goal completion.
         */
        GoalCheckRequest: {
            /** Session Id */
            session_id: string;
        };
        /**
         * GoalCheckResponse
         * @description Response for narrative goal check.
         */
        GoalCheckResponse: {
            /**
             * Completion Rate
             * @default 0
             */
            completion_rate?: number;
            /** Goals Completed */
            goals_completed?: string[];
            /** Goals Remaining */
            goals_remaining?: string[];
        };
        /**
         * GoldEntry
         * @description One ledger line as «D'où vient ton or» prints it.
         */
        GoldEntry: {
            /** Amount */
            amount: number;
            /** Category */
            category?: string | null;
            /** Created At */
            created_at?: string | null;
            /**
             * Delayed Recall
             * @default false
             */
            delayed_recall?: boolean;
            /** Entry Kind */
            entry_kind: string;
            /** Id */
            id: string;
            /** Local Date */
            local_date: string;
            /**
             * Plafond Cut
             * @default false
             */
            plafond_cut?: boolean;
            /**
             * Reason Fr
             * @default
             */
            reason_fr?: string;
            /** Settled At */
            settled_at?: string | null;
            /** Source Kind */
            source_kind: string;
            /** State */
            state: string;
            /** Subject */
            subject?: string | null;
            /** Void Reason */
            void_reason?: string | null;
            /** Voided At */
            voided_at?: string | null;
        };
        /** GoldLedgerDay */
        GoldLedgerDay: {
            /** Local Date */
            local_date: string;
            /** Pending */
            pending: number;
            /** Pleine */
            pleine: boolean;
            /** Settled */
            settled: number;
        };
        /** GoldLedgerWeek */
        GoldLedgerWeek: {
            /** Days */
            days?: components["schemas"]["GoldLedgerDay"][];
            /** Entries */
            entries?: components["schemas"]["GoldEntry"][];
            /** Entries Total */
            entries_total?: number | null;
            /** Mark */
            mark?: number | null;
            /** Pending */
            pending?: number | null;
            /** Settled */
            settled?: number | null;
            /** Visible */
            visible: boolean;
            /** Week Id */
            week_id?: string | null;
        };
        /** GoldToday */
        GoldToday: {
            /** Earn Settled */
            earn_settled: number;
            /** Earned Before Plafond */
            earned_before_plafond: number;
            /** Local Date */
            local_date: string;
            /** Mark */
            mark: number;
            /** Pending */
            pending: number;
            /** Plafond */
            plafond: string;
            /** Plafond Full Rate Up To */
            plafond_full_rate_up_to: number;
            /** Plafond Stops At */
            plafond_stops_at: number;
            /** Pleine */
            pleine: boolean;
            /** Rhythm */
            rhythm: string;
            /** Settled */
            settled: number;
        };
        /**
         * GoldView
         * @description ``visible`` false: l'or is not on this learner's screen yet (nothing else is sent).
         */
        GoldView: {
            /** Balance */
            balance?: number | null;
            /** Entries */
            entries?: components["schemas"]["GoldEntry"][];
            /** Mode */
            mode?: string | null;
            today?: components["schemas"]["GoldToday"] | null;
            /** Visible */
            visible: boolean;
            week?: components["schemas"]["GoldWeek"] | null;
        };
        /** GoldWeek */
        GoldWeek: {
            /** Days */
            days?: components["schemas"]["GoldWeekDay"][];
            /** Journees Pleines */
            journees_pleines: number;
            /** Journees Pleines Goal */
            journees_pleines_goal: number;
            /** Settled */
            settled: number;
            /** Week Id */
            week_id: string;
        };
        /** GoldWeekDay */
        GoldWeekDay: {
            /** Local Date */
            local_date: string;
            /** Pleine */
            pleine: boolean;
            /** Settled */
            settled: number;
        };
        /**
         * GrammarConceptCreate
         * @description Request to create a grammar concept.
         */
        GrammarConceptCreate: {
            /**
             * Active
             * @default true
             */
            active?: boolean;
            /** Anchor Examples */
            anchor_examples?: string | null;
            /** Category */
            category?: string | null;
            /** Core Rule */
            core_rule?: string | null;
            /** Description */
            description?: string | null;
            /**
             * Difficulty Order
             * @default 0
             */
            difficulty_order?: number;
            /** Examples */
            examples?: string | null;
            /** Exercise Tags */
            exercise_tags?: string[];
            /** External Id */
            external_id?: string | null;
            /**
             * Is Foundation
             * @default false
             */
            is_foundation?: boolean;
            /**
             * Language
             * @default fr
             */
            language?: string;
            /** Level */
            level: string;
            /** Main Traps */
            main_traps?: string | null;
            /** Name */
            name: string;
            /** Subskill */
            subskill?: string | null;
        };
        /**
         * GrammarConceptRead
         * @description Response for a grammar concept.
         */
        GrammarConceptRead: {
            /** Active */
            active: boolean;
            /** Anchor Examples */
            anchor_examples: string | null;
            /** Category */
            category: string | null;
            /** Core Rule */
            core_rule: string | null;
            /** Description */
            description: string | null;
            /** Difficulty Order */
            difficulty_order: number;
            /** Examples */
            examples: string | null;
            /** Exercise Tags */
            exercise_tags: string[];
            /** External Id */
            external_id: string | null;
            /** Id */
            id: number;
            /** Is Foundation */
            is_foundation: boolean;
            /** Language */
            language: string;
            /** Level */
            level: string;
            /** Main Traps */
            main_traps: string | null;
            /** Name */
            name: string;
            /** Subskill */
            subskill: string | null;
        };
        /** GrammarFocusRead */
        GrammarFocusRead: {
            /** Title Fr */
            title_fr: string;
            /** Title Native */
            title_native: string;
            /** Unit Id */
            unit_id: string;
            /** Woven */
            woven: boolean;
        };
        /** GrammarMarkRead */
        GrammarMarkRead: {
            /** End */
            end: number;
            /** Start */
            start: number;
            /** Unit Id */
            unit_id: string | number;
        };
        /**
         * GrammarNotebookDetailRead
         * @description Full notebook detail for one grammar concept.
         */
        GrammarNotebookDetailRead: {
            /** Active */
            active: boolean;
            /** Anchor Examples */
            anchor_examples?: string[];
            /** Atelier Blueprint */
            atelier_blueprint?: {
                [key: string]: unknown;
            };
            /** Blueprint Quality */
            blueprint_quality?: {
                [key: string]: unknown;
            };
            /** Blueprint Status */
            blueprint_status?: string | null;
            /** Catalog Version */
            catalog_version?: string | null;
            /** Category */
            category: string | null;
            /** Category Label Fr */
            category_label_fr?: string | null;
            /** Core Rule */
            core_rule: string | null;
            /** Description */
            description: string | null;
            /** Display Title */
            display_title: string;
            /** Due Errata */
            due_errata?: {
                [key: string]: unknown;
            }[];
            /** Due Errata Count */
            due_errata_count: number;
            /** Examples */
            examples: string | null;
            /** Exercise Tags */
            exercise_tags?: string[];
            /** External Id */
            external_id: string | null;
            /** Held Missing */
            held_missing?: {
                [key: string]: unknown;
            }[];
            /** Id */
            id: number;
            /** Is Foundation */
            is_foundation: boolean;
            /** Language */
            language: string;
            /** Level */
            level: string;
            /** Level Band */
            level_band?: string | null;
            /** Localized Category */
            localized_category?: string | null;
            /** Localized Subskill */
            localized_subskill?: string | null;
            /** Localized Title */
            localized_title?: string | null;
            /** Main Traps */
            main_traps?: string[];
            /** Mastery */
            mastery: number;
            /** Motif */
            motif?: {
                [key: string]: unknown;
            };
            /** Name */
            name: string;
            /** Next Review */
            next_review: string | null;
            /** Personal Notes */
            personal_notes?: string | null;
            progress?: components["schemas"]["GrammarNotebookProgressRead"] | null;
            /** Recent Errata */
            recent_errata?: {
                [key: string]: unknown;
            }[];
            /** Recent Errata Count */
            recent_errata_count: number;
            /** Rule Card */
            rule_card?: {
                [key: string]: unknown;
            } | null;
            /** Source Refs */
            source_refs?: {
                [key: string]: unknown;
            };
            /**
             * Stage
             * @default new
             */
            stage?: string;
            /** Stage Label */
            stage_label?: string | null;
            /** State */
            state: string;
            /** State Label */
            state_label: string;
            /** Sub Band */
            sub_band?: string | null;
            /** Subskill */
            subskill: string | null;
            /** Title Fr */
            title_fr?: string | null;
            /** Title Native */
            title_native?: string | null;
            /** Xray */
            xray?: {
                [key: string]: unknown;
            } | null;
        };
        /**
         * GrammarNotebookItemRead
         * @description Concept list item for the personal grammar notebook.
         */
        GrammarNotebookItemRead: {
            /** Active */
            active: boolean;
            /** Blueprint Quality */
            blueprint_quality?: {
                [key: string]: unknown;
            };
            /** Blueprint Status */
            blueprint_status?: string | null;
            /** Catalog Version */
            catalog_version?: string | null;
            /** Category */
            category: string | null;
            /** Category Label Fr */
            category_label_fr?: string | null;
            /** Display Title */
            display_title: string;
            /** Due Errata Count */
            due_errata_count: number;
            /** External Id */
            external_id: string | null;
            /** Held Missing */
            held_missing?: {
                [key: string]: unknown;
            }[];
            /** Id */
            id: number;
            /** Is Foundation */
            is_foundation: boolean;
            /** Language */
            language: string;
            /** Level */
            level: string;
            /** Level Band */
            level_band?: string | null;
            /** Localized Category */
            localized_category?: string | null;
            /** Localized Subskill */
            localized_subskill?: string | null;
            /** Localized Title */
            localized_title?: string | null;
            /** Mastery */
            mastery: number;
            /** Motif */
            motif?: {
                [key: string]: unknown;
            };
            /** Name */
            name: string;
            /** Next Review */
            next_review: string | null;
            /** Recent Errata Count */
            recent_errata_count: number;
            /** Source Refs */
            source_refs?: {
                [key: string]: unknown;
            };
            /**
             * Stage
             * @default new
             */
            stage?: string;
            /** Stage Label */
            stage_label?: string | null;
            /** State */
            state: string;
            /** State Label */
            state_label: string;
            /** Sub Band */
            sub_band?: string | null;
            /** Subskill */
            subskill: string | null;
            /** Title Fr */
            title_fr?: string | null;
            /** Title Native */
            title_native?: string | null;
        };
        /**
         * GrammarNotebookNotesRequest
         * @description Personal note update for one grammar concept.
         */
        GrammarNotebookNotesRequest: {
            /**
             * Notes
             * @default
             */
            notes?: string;
        };
        /**
         * GrammarNotebookProgressRead
         * @description Personal progress payload for the grammar notebook.
         */
        GrammarNotebookProgressRead: {
            /** Last Review */
            last_review: string | null;
            /** Next Review */
            next_review: string | null;
            /** Notes */
            notes: string | null;
            /** Reps */
            reps: number;
            /** Score */
            score: number;
            /** State */
            state: string;
            /** State Label */
            state_label: string;
        };
        /**
         * GrammarProgressRead
         * @description Response for user grammar progress.
         */
        GrammarProgressRead: {
            /** Concept Id */
            concept_id: number;
            /** Concept Level */
            concept_level: string;
            /** Concept Name */
            concept_name: string;
            /** Last Review */
            last_review: string | null;
            /** Next Review */
            next_review: string | null;
            /** Notes */
            notes: string | null;
            /** Reps */
            reps: number;
            /** Score */
            score: number;
            /** State */
            state: string;
            /** State Label */
            state_label: string;
        };
        /**
         * GrammarReviewRequest
         * @description Request to record a grammar review.
         */
        GrammarReviewRequest: {
            /** Concept Id */
            concept_id: number;
            /** Notes */
            notes?: string | null;
            /** Score */
            score: number;
        };
        /**
         * GrammarSummaryResponse
         * @description Summary of grammar progress.
         */
        GrammarSummaryResponse: {
            /** Due Today */
            due_today: number;
            /** Level Counts */
            level_counts: {
                [key: string]: number;
            };
            /** New Available */
            new_available: number;
            /** Stage Counts */
            stage_counts?: {
                [key: string]: number;
            };
            /** Started */
            started: number;
            /** State Counts */
            state_counts: {
                [key: string]: number;
            };
            /** Total Concepts */
            total_concepts: number;
        };
        /** GraphicNovelAttemptRequest */
        GraphicNovelAttemptRequest: {
            /** Answer Payload */
            answer_payload?: {
                [key: string]: unknown;
            };
            /** Task Id */
            task_id: string;
        };
        /** GraphicNovelAttemptResponse */
        GraphicNovelAttemptResponse: {
            /** Attempt */
            attempt: {
                [key: string]: unknown;
            };
            correction: components["schemas"]["MissionCorrectionRead"];
            /** Errata */
            errata?: components["schemas"]["LinkedVocabularyErratumRead"][];
            scene: components["schemas"]["GraphicNovelSceneRead"];
        };
        /** GraphicNovelCompleteResponse */
        GraphicNovelCompleteResponse: {
            /** Next Serial */
            next_serial?: {
                [key: string]: unknown;
            } | null;
            recap: components["schemas"]["GraphicNovelRecapRead"];
            scene: components["schemas"]["GraphicNovelSceneRead"];
        };
        /** GraphicNovelCreateRequest */
        GraphicNovelCreateRequest: {
            /**
             * Async Generation
             * @default false
             */
            async_generation?: boolean;
            /** Atelier Session Id */
            atelier_session_id?: string | null;
            /**
             * Cadence
             * @default ad_hoc
             */
            cadence?: string;
            /** Episode Index */
            episode_index?: number | null;
            /**
             * Experience Mode
             * @default study
             */
            experience_mode?: string;
            /**
             * Force New
             * @default false
             */
            force_new?: boolean;
            /**
             * Humor Style
             * @default satirical
             */
            humor_style?: string;
            /** Image Quality */
            image_quality?: string | null;
            /** Mission Id */
            mission_id?: string | null;
            /**
             * Panel Count
             * @description Requested Feuilleton length: 4, 6, or 8 panels
             */
            panel_count?: number | null;
            /** Personal Input Item Id */
            personal_input_item_id?: string | null;
            /** Preferred Concept Ids */
            preferred_concept_ids?: number[] | null;
            /** Preferred Errata Ids */
            preferred_errata_ids?: string[] | null;
            /**
             * Public Figure Mode
             * @default named_context
             */
            public_figure_mode?: string;
            /**
             * Refresh News
             * @default false
             */
            refresh_news?: boolean;
            /**
             * Render Mode
             * @default panels
             */
            render_mode?: string;
            /** Serial Thread Id */
            serial_thread_id?: string | null;
            /**
             * Story Quality
             * @default standard
             */
            story_quality?: string;
            /** Target Vocabulary Ids */
            target_vocabulary_ids?: number[] | null;
            /**
             * Use News
             * @default false
             */
            use_news?: boolean;
        };
        /** GraphicNovelPanelRead */
        GraphicNovelPanelRead: {
            /** Audio Payload */
            audio_payload?: {
                [key: string]: unknown;
            };
            /** Beat */
            beat: string;
            /** Created At */
            created_at?: string | null;
            /** Generation Metadata */
            generation_metadata?: {
                [key: string]: unknown;
            };
            /**
             * Id
             * Format: uuid
             */
            id: string;
            /** Image Payload */
            image_payload?: {
                [key: string]: unknown;
            };
            /** Image Prompt */
            image_prompt: string;
            /** Image Url */
            image_url?: string | null;
            /** Overlay Payload */
            overlay_payload?: {
                [key: string]: unknown;
            };
            /** Panel Index */
            panel_index: number;
            /** Title */
            title: string;
        } & {
            [key: string]: unknown;
        };
        /** GraphicNovelRecapRead */
        GraphicNovelRecapRead: {
            vocabulary_credit?: components["schemas"]["VocabularyCreditSummary"];
        } & {
            [key: string]: unknown;
        };
        /** GraphicNovelSceneRead */
        GraphicNovelSceneRead: {
            /** Atelier Session Id */
            atelier_session_id?: string | null;
            /** Attempts */
            attempts?: {
                [key: string]: unknown;
            }[];
            /** Brief */
            brief: string;
            /** Cache Key */
            cache_key: string;
            /** Cadence */
            cadence: string;
            /** Completed At */
            completed_at?: string | null;
            /** Created At */
            created_at?: string | null;
            /** Episode Index */
            episode_index?: number | null;
            /** Hook */
            hook?: {
                [key: string]: unknown;
            };
            /**
             * Id
             * Format: uuid
             */
            id: string;
            /** Image Model */
            image_model: string;
            /** Image Quality */
            image_quality: string;
            /** Mission Id */
            mission_id?: string | null;
            /** Panels */
            panels?: components["schemas"]["GraphicNovelPanelRead"][];
            /** Personal Input Item Id */
            personal_input_item_id?: string | null;
            /** Prompt Version */
            prompt_version: string;
            recap?: components["schemas"]["GraphicNovelRecapRead"];
            /** Script Payload */
            script_payload?: {
                [key: string]: unknown;
            };
            /** Selected Concept Ids */
            selected_concept_ids?: number[];
            /** Serial Thread Id */
            serial_thread_id?: string | null;
            /** Source Snapshot */
            source_snapshot?: {
                [key: string]: unknown;
            };
            /** Started At */
            started_at?: string | null;
            /** Status */
            status: string;
            /** Target Errata Ids */
            target_errata_ids?: string[];
            /** Target Vocabulary */
            target_vocabulary?: components["schemas"]["TargetVocabularyRead"][];
            /** Target Vocabulary Ids */
            target_vocabulary_ids?: number[];
            /** Title */
            title: string;
        } & {
            [key: string]: unknown;
        };
        /** GraphicNovelSceneResponse */
        GraphicNovelSceneResponse: {
            scene: components["schemas"]["GraphicNovelSceneRead"];
        };
        /** GraphicNovelTodayResponse */
        GraphicNovelTodayResponse: {
            active_scene?: components["schemas"]["GraphicNovelSceneRead"] | null;
            available_scene?: components["schemas"]["GraphicNovelSceneRead"] | null;
            /** Recent Completed */
            recent_completed?: components["schemas"]["GraphicNovelSceneRead"][];
            /** Recommendation */
            recommendation?: {
                [key: string]: unknown;
            };
        };
        /**
         * HeadlineArc
         * @description Red-thread design: where the gap is going and how far it is.
         */
        HeadlineArc: {
            /** Days Left */
            days_left: number;
            /** Gap Title Fr */
            gap_title_fr: string;
            /** Title Fr */
            title_fr: string;
            /** When Fr */
            when_fr: string;
        };
        /** HeadlineCastMember */
        HeadlineCastMember: {
            /** Id */
            id: string;
            /** Name */
            name: string;
        };
        /**
         * HeadlineStage
         * @description P12: where today's planned page plays, known before the day is opened: a tentpole's,
         *     or a gap day's once the night has written it (round 3: the prefetched scene's place).
         */
        HeadlineStage: {
            /** Key */
            key: string;
            /** Location Id */
            location_id: string | null;
            /** Locations */
            locations: (string | null)[];
        };
        /**
         * HelpKind
         * @enum {string}
         */
        HelpKind: "hint" | "translation" | "solution" | "suggested_response";
        /** HelpResult */
        HelpResult: {
            assistance_level: components["schemas"]["AssistanceLevel"];
            /** Content Fr */
            content_fr: string | null;
            /** Content Native */
            content_native: string | null;
            /**
             * Contract Version
             * @default 1
             * @constant
             */
            contract_version: 1;
            help_kind: components["schemas"]["HelpKind"];
            journey: components["schemas"]["JourneySnapshot"];
            /** Step Id */
            step_id: string;
        };
        /** HookRead */
        HookRead: {
            /**
             * Next Beat Kind
             * @default mission
             * @enum {string}
             */
            next_beat_kind?: "mission" | "feuilleton";
            /**
             * Teaser
             * @default
             */
            teaser?: string;
            /**
             * Text
             * @default
             */
            text?: string;
            /**
             * Unresolved Question
             * @default
             */
            unresolved_question?: string;
        } & {
            [key: string]: unknown;
        };
        /** HTTPValidationError */
        HTTPValidationError: {
            /** Detail */
            detail?: components["schemas"]["ValidationError"][];
        };
        /**
         * InfoboxRead
         * @description Schema for educational infobox content.
         */
        InfoboxRead: {
            /** Book Quote */
            book_quote?: string | null;
            /** Content */
            content: string;
            /** Grammar Note */
            grammar_note?: string | null;
            /** Title */
            title: string;
            /**
             * Type
             * @default grammar
             */
            type?: string;
        };
        /**
         * InputMode
         * @enum {string}
         */
        InputMode: "text" | "voice";
        /**
         * IntakeCapView
         * @description The weekly bound, as the learner sees it.
         */
        IntakeCapView: {
            /** Ceiling Usd */
            ceiling_usd: number;
            /** Enabled */
            enabled: boolean;
            /** Limit */
            limit: number;
            /** Remaining */
            remaining: number;
            /** Spent Usd */
            spent_usd: number;
            /** Used */
            used: number;
        };
        /**
         * IntakeEnvelope
         * @description One shape for every intake route, so the page renders one state machine.
         */
        IntakeEnvelope: {
            /** Artefact */
            artefact?: {
                [key: string]: unknown;
            } | null;
            /** Artefacts */
            artefacts?: {
                [key: string]: unknown;
            }[];
            cap: components["schemas"]["IntakeCapView"];
            /** Max Image Bytes */
            max_image_bytes?: number;
            /**
             * Max Text Chars
             * @default 6000
             */
            max_text_chars?: number;
            /**
             * Max Unknown Words
             * @default 8
             */
            max_unknown_words?: number;
            /** Mission */
            mission?: {
                [key: string]: unknown;
            } | null;
            /**
             * Version
             * @default intake-v1
             */
            version?: string;
        };
        /** IntakeTextRequest */
        IntakeTextRequest: {
            /**
             * Text
             * @default
             */
            text?: string;
        };
        /**
         * InterludeView
         * @description WP-98/99. The story is between seasons, named honestly, with its return date.
         */
        InterludeView: {
            /** Reason Fr */
            reason_fr: string | null;
            /** Returns On */
            returns_on: string | null;
        };
        /**
         * JournalCorrectionView
         * @description One correction in the foreground; the rest on demand.
         */
        JournalCorrectionView: {
            /**
             * Assessment Status
             * @default unavailable
             */
            assessment_status?: string;
            /**
             * Assessment Truncated
             * @default false
             */
            assessment_truncated?: boolean;
            check?: components["schemas"]["VerdictView"] | null;
            /** Checker */
            checker?: string | null;
            /**
             * Corrected Answer
             * @default
             */
            corrected_answer?: string;
            /** Errata */
            errata?: {
                [key: string]: unknown;
            }[];
            /** Explanation Language */
            explanation_language?: string | null;
            /** Failure Reason */
            failure_reason?: string | null;
            /** Foreground */
            foreground?: {
                [key: string]: unknown;
            } | null;
            /**
             * Retryable
             * @default false
             */
            retryable?: boolean;
            /** Verdict */
            verdict?: string | null;
        };
        /**
         * JournalCueView
         * @description What the learner sees *before* writing.
         *
         *     There is no ``setup_fr`` and no ``character_line_fr`` here, and there must never
         *     be: free recall with the scene on screen is copying. ``title_fr`` is the scene's
         *     name (#1138), the one «The scene as it was» is headed with, so the card and the
         *     reveal call one scene one thing; its words are given and recall nothing
         *     (``journal.given_by_cue``).
         */
        JournalCueView: {
            /** Character Name */
            character_name?: string | null;
            /** Days Ago */
            days_ago?: number | null;
            /** Location Name */
            location_name?: string | null;
            /** Scene Date */
            scene_date?: string | null;
            /** Title Fr */
            title_fr?: string | null;
        };
        /** JournalEntryView */
        JournalEntryView: {
            /** Content Recall */
            content_recall?: {
                [key: string]: unknown;
            } | null;
            correction?: components["schemas"]["JournalCorrectionView"] | null;
            cue: components["schemas"]["JournalCueView"];
            /** Entry Text */
            entry_text?: string | null;
            /**
             * Errata Recorded
             * @default 0
             */
            errata_recorded?: number;
            /** Followup Due On */
            followup_due_on: string;
            /** Id */
            id: string;
            /** Offered On */
            offered_on: string;
            /** Prompt Fr */
            prompt_fr: string;
            /** Reaction Fr */
            reaction_fr?: string | null;
            reveal?: components["schemas"]["JournalRevealView"] | null;
            /** Scene Date */
            scene_date: string;
            /** Status */
            status: string;
            /** Vocabulary Credit */
            vocabulary_credit?: {
                [key: string]: unknown;
            } | null;
        };
        /**
         * JournalEnvelope
         * @description One shape for every journal route.
         */
        JournalEnvelope: {
            entry?: components["schemas"]["JournalEntryView"] | null;
            followup?: components["schemas"]["JournalFollowupView"] | null;
            /**
             * Followup Offset Days
             * @default 7
             */
            followup_offset_days?: number;
            /**
             * Min Entry Words
             * @default 8
             */
            min_entry_words?: number;
            /**
             * Recall Offset Days
             * @default 1
             */
            recall_offset_days?: number;
            /** Status */
            status: string;
            /**
             * Version
             * @default journal-v1
             */
            version?: string;
        };
        /** JournalFollowupView */
        JournalFollowupView: {
            /**
             * Answered
             * @default false
             */
            answered?: boolean;
            /** Checked By */
            checked_by?: string | null;
            /** Corrections */
            corrections?: {
                [key: string]: unknown;
            }[] | null;
            /** Due On */
            due_on: string;
            /** Entry Id */
            entry_id: string;
            /** Facts Matched */
            facts_matched?: number | null;
            /** Facts Total */
            facts_total?: number | null;
            /** Prompt Fr */
            prompt_fr: string;
            /** Signal */
            signal?: string | null;
            /** Text */
            text?: string | null;
        };
        /**
         * JournalRevealView
         * @description The scene as it was. Attached only after the learner has written.
         */
        JournalRevealView: {
            /** Callback Fr */
            callback_fr?: string | null;
            /** Character Line Fr */
            character_line_fr?: string | null;
            /** Character Line Speaker */
            character_line_speaker?: string | null;
            /** Kept */
            kept?: {
                [key: string]: unknown;
            }[];
            /** Lines */
            lines?: {
                [key: string]: unknown;
            }[];
            /** Setup Fr */
            setup_fr?: string | null;
            /** Title Fr */
            title_fr?: string | null;
        };
        /** JourneyAdvanceRequest */
        JourneyAdvanceRequest: {
            /** Current Step Id */
            current_step_id: string;
            /** Expected Revision */
            expected_revision: number;
            /** Mutation Id */
            mutation_id: string;
            /**
             * Skip To Scene
             * @default false
             */
            skip_to_scene?: boolean;
        };
        /** JourneyAttemptRequest */
        JourneyAttemptRequest: {
            /** Expected Revision */
            expected_revision: number;
            /** Input */
            input: components["schemas"]["ChoiceAttemptInput"] | components["schemas"]["TilesAttemptInput"] | components["schemas"]["TextAttemptInput"] | components["schemas"]["VoiceAttemptInput"];
            /** Mutation Id */
            mutation_id: string;
        };
        /**
         * JourneyBecause
         * @description Why today's scene is this scene (WP-24, wired by WP-28).
         *
         *     Structured, never a rendered sentence: the server names the mistake and the
         *     component writes the French. ``kind`` is the only field a renderer may
         *     branch on, and an unknown kind must print nothing rather than guess —
         *     ``app/services/journey_errata.py::ErrataTarget.as_because`` produces it and
         *     ``app/services/journey_planner.py::plan_because`` decides whether the plan
         *     actually kept the target it names.
         */
        JourneyBecause: {
            /** Example */
            example: string | null;
            /** Kind */
            kind: string;
            /** Label */
            label: string;
            /** Reason */
            reason: string | null;
        };
        /**
         * JourneyChoiceRequest
         * @description Le Quartier phase 1: a gesture that is not an answer — the learner walks out
         *     (``walk_out``, ``at`` the panel they left during), answers a text while away
         *     (``margaux_text``, with their ``text``), or talks to someone in the room
         *     (``talk``, ``to`` whom; no ``text`` for the hello). Allowed after the day is
         *     finished too: the walk after the end card is where most talk happens.
         */
        JourneyChoiceRequest: {
            /** At */
            at?: string | null;
            /** Mutation Id */
            mutation_id: string;
            /** Storylet Id */
            storylet_id: string;
            /** Text */
            text?: string | null;
            /** To */
            to?: string | null;
        };
        /** JourneyChoiceResult */
        JourneyChoiceResult: {
            /** Beats */
            beats: components["schemas"]["StagePanel"][];
            /** Chips */
            chips: string[];
            /**
             * Contract Version
             * @default 1
             * @constant
             */
            contract_version: 1;
            correction: components["schemas"]["JourneyCorrection"] | null;
            /** Heard */
            heard: string | null;
            /** Learned */
            learned: components["schemas"]["StageLearned"][];
            /** People */
            people: components["schemas"]["StagePerson"][];
            /** Sets */
            sets: {
                [key: string]: boolean | number | string;
            };
            /** Storylet Id */
            storylet_id: string;
        };
        /** JourneyCorrection */
        JourneyCorrection: {
            /** Corrected Fr */
            corrected_fr: string;
            /**
             * Kind
             * @default edit
             * @enum {string}
             */
            kind?: "edit" | "pick" | "meaning" | "example";
            /** More */
            more?: components["schemas"]["MoreCorrection"][];
            /** Note Native */
            note_native: string;
            /** Notes Native */
            notes_native?: string[];
            solution?: components["schemas"]["JourneySolution"] | null;
            /** Span Fr */
            span_fr: string;
        };
        /** JourneyCreateRequest */
        JourneyCreateRequest: {
            /** Budget Seconds */
            budget_seconds?: (300 | 600 | 1200 | 1800) | null;
            /** Mutation Id */
            mutation_id: string;
            /** @default text */
            preferred_input_mode?: components["schemas"]["InputMode"];
            /**
             * Timezone
             * @default UTC
             */
            timezone?: string;
        };
        /** JourneyErrorBody */
        JourneyErrorBody: {
            detail: components["schemas"]["JourneyErrorDetail"];
        };
        /**
         * JourneyErrorCode
         * @enum {string}
         */
        JourneyErrorCode: "journey_version_conflict" | "idempotency_conflict" | "step_not_active" | "journey_not_active" | "empty_answer" | "journey_disabled" | "generation_unavailable" | "processing";
        /** JourneyErrorDetail */
        JourneyErrorDetail: {
            code: components["schemas"]["JourneyErrorCode"];
            /**
             * Current Revision
             * @default null
             */
            current_revision?: number | null;
            /** Message */
            message: string;
            /**
             * Refresh Href
             * @default null
             */
            refresh_href?: string | null;
            /**
             * Retry After Seconds
             * @default null
             */
            retry_after_seconds?: number | null;
        };
        /** JourneyFinishRequest */
        JourneyFinishRequest: {
            /** Expected Revision */
            expected_revision: number;
            /**
             * Finish Kind
             * @enum {string}
             */
            finish_kind: "complete" | "early";
            /** Mutation Id */
            mutation_id: string;
        };
        /** JourneyHelpRequest */
        JourneyHelpRequest: {
            /** Expected Revision */
            expected_revision: number;
            help_kind: components["schemas"]["HelpKind"];
            /** Mutation Id */
            mutation_id: string;
        };
        /** JourneyRecap */
        JourneyRecap: {
            /** Active Seconds */
            active_seconds: number | null;
            /** Can Dos Stamped */
            can_dos_stamped: string[];
            /** Capability Evidence */
            capability_evidence: components["schemas"]["CapabilityEvidence"][];
            chapter_closed: components["schemas"]["RecapChapterClosed"] | null;
            /** Collectible Ids */
            collectible_ids: string[];
            /**
             * Completion Kind
             * @enum {string}
             */
            completion_kind: "complete" | "early";
            /**
             * Consolidating
             * @default false
             */
            consolidating: boolean;
            /** Epreuve Line Fr */
            epreuve_line_fr: string | null;
            /** Epreuve Result */
            epreuve_result: ("passed" | "failed") | null;
            /** Estimated Core Seconds */
            estimated_core_seconds: number | null;
            forecast_line: components["schemas"]["RecapForecastLine"] | null;
            keepsake: components["schemas"]["RecapKeepsake"] | null;
            /** Level */
            level: string | null;
            level_up: components["schemas"]["RecapLevelUp"] | null;
            /** Margin Notes */
            margin_notes: components["schemas"]["MarginNote"][];
            mood: components["schemas"]["RecapMood"] | null;
            next_focus: components["schemas"]["NextFocus"] | null;
            objective_outcome: components["schemas"]["TaskOutcome"];
            /** Practiced Targets */
            practiced_targets: components["schemas"]["PracticedTarget"][];
            season_finished: components["schemas"]["RecapSeasonFinished"] | null;
            /**
             * Steps Done
             * @default 0
             */
            steps_done: number;
            story_outcome: components["schemas"]["StoryOutcome"] | null;
            teaser: components["schemas"]["RecapTeaser"] | null;
            /** Teaser Fr */
            teaser_fr: string | null;
            tomorrow: components["schemas"]["RecapTomorrow"] | null;
            /** Words */
            words: components["schemas"]["RecapWord"][];
        };
        /** JourneyRetryRequest */
        JourneyRetryRequest: {
            /** Mutation Id */
            mutation_id: string;
        };
        /**
         * JourneyRevisionRequest
         * @description Body for pause and resume.
         */
        JourneyRevisionRequest: {
            /** Expected Revision */
            expected_revision: number;
            /** Mutation Id */
            mutation_id: string;
        };
        /** JourneySnapshot */
        JourneySnapshot: {
            absence: components["schemas"]["AbsenceView"] | null;
            /**
             * Budget Seconds
             * @default 300
             * @enum {integer}
             */
            budget_seconds: 300 | 600 | 1200 | 1800;
            /** Cast Intro */
            cast_intro: components["schemas"]["CastIntroEntry"][] | null;
            /**
             * Contract Version
             * @default 1
             * @constant
             */
            contract_version: 1;
            /** Current Step Id */
            current_step_id: string | null;
            /**
             * Day Shape
             * @default standard
             */
            day_shape: string;
            /** Edition No */
            edition_no: number | null;
            epreuve: components["schemas"]["EpreuveView"] | null;
            /** Estimated Active Seconds */
            estimated_active_seconds: number;
            /** Id */
            id: string;
            interlude: components["schemas"]["InterludeView"] | null;
            /** Learner Level */
            learner_level: string | null;
            /**
             * Local Date
             * Format: date
             */
            local_date: string;
            mastery_today: components["schemas"]["MasteryToday"] | null;
            /**
             * Missed Days
             * @default 0
             */
            missed_days: number;
            recap: components["schemas"]["JourneyRecap"] | null;
            retry: components["schemas"]["RetryHint"] | null;
            /** Revision */
            revision: number;
            scenario: components["schemas"]["ScenarioDescriptor"];
            season_premiere: components["schemas"]["SeasonPremiereView"] | null;
            /** Special */
            special: "epreuve" | null;
            status: components["schemas"]["JourneyStatus"];
            /** Steps */
            steps: (components["schemas"]["SceneStep"] | components["schemas"]["RecallStep"] | components["schemas"]["RespondStep"] | components["schemas"]["ResolutionStep"] | components["schemas"]["RuleStep"] | components["schemas"]["ForgeStep"] | components["schemas"]["ReadStep"] | components["schemas"]["DeskStep"])[];
            /** Story How Native */
            story_how_native: string | null;
            /** Story Premise Native */
            story_premise_native: string | null;
            streak: components["schemas"]["StreakView"] | null;
            time_estimate: components["schemas"]["DayTimeEstimate"] | null;
            /** Timezone */
            timezone: string;
        };
        /**
         * JourneySolution
         * @description P5 (owner, 2026-11-13): a drill's solution waits for its retry.
         *
         *     La Forge's vocabulary (``app/services/solution_gate.py``): ``withheld`` while the
         *     item is still to be asked again. The correction then carries the learner's own
         *     span and the reason, and ``corrected_fr`` is empty.
         */
        JourneySolution: {
            /**
             * State
             * @enum {string}
             */
            state: "withheld" | "shown";
        };
        /**
         * JourneyStatus
         * @enum {string}
         */
        JourneyStatus: "preparing" | "active" | "paused" | "completed" | "ended_early" | "unavailable";
        /**
         * JourneyTomorrowRequest
         * @description «Demain»: the thread the learner picks for the season's next day, one of
         *     the finished recap's ``tomorrow.options``.
         */
        JourneyTomorrowRequest: {
            /** Expected Revision */
            expected_revision: number;
            /** Mutation Id */
            mutation_id: string;
            /** Premise Id */
            premise_id: string;
        };
        /**
         * KeepWordRequest
         * @description WP-78 «Garder»: a word tapped in the story, and the sentence it was in.
         */
        KeepWordRequest: {
            /** Journey Id */
            journey_id?: string | null;
            /** Line Key */
            line_key?: string | null;
            /** Panel Id */
            panel_id?: string | null;
            /** Revue Session Id */
            revue_session_id?: string | null;
            /** Sentence */
            sentence: string;
            /** Speaker Id */
            speaker_id?: string | null;
            /** Surface */
            surface?: string | null;
            /** Term */
            term: string;
        };
        /**
         * LapsedLetter
         * @description WP-99. A letter that went cold during the absence.
         */
        LapsedLetter: {
            /** Correspondent Name */
            correspondent_name: string | null;
            /** Mission Id */
            mission_id: string;
        };
        /**
         * LearningFocusRead
         * @description Normalized focus item for the current learning moment.
         */
        LearningFocusRead: {
            /** Key */
            key: string;
            /**
             * Kind
             * @enum {string}
             */
            kind: "vocabulary" | "grammar" | "error";
            /** Metadata */
            metadata?: {
                [key: string]: unknown;
            };
            /**
             * Priority
             * @default 0
             */
            priority?: number;
            /** State */
            state?: string | null;
            /** Subtitle */
            subtitle?: string | null;
            /** Title */
            title: string;
        };
        /**
         * LearningMomentChoiceRead
         * @description Selectable choice for an inline learning moment.
         */
        LearningMomentChoiceRead: {
            /** Key */
            key: string;
            /** Label */
            label: string;
        };
        /**
         * LearningMomentRead
         * @description Serializable inline learning moment attached to a session turn.
         */
        LearningMomentRead: {
            /** Body */
            body: string;
            /** Choices */
            choices?: components["schemas"]["LearningMomentChoiceRead"][];
            /**
             * Id
             * Format: uuid
             */
            id: string;
            /**
             * Input Mode
             * @enum {string}
             */
            input_mode: "free_text" | "single_choice" | "chips";
            /**
             * Kind
             * @enum {string}
             */
            kind: "conversation_turn" | "vocab_boost" | "vocab_check" | "grammar_challenge" | "grammar_repair" | "error_repair";
            /** Metadata */
            metadata?: {
                [key: string]: unknown;
            };
            /** Prefill Text */
            prefill_text?: string | null;
            /**
             * Source Type
             * @enum {string}
             */
            source_type: "vocabulary" | "grammar" | "error";
            /**
             * Status
             * @enum {string}
             */
            status: "pending" | "completed" | "skipped" | "expired";
            /** Title */
            title: string;
        };
        /**
         * LearningMomentResultRead
         * @description Outcome after resolving an inline learning moment.
         */
        LearningMomentResultRead: {
            /** Feedback Summary */
            feedback_summary: string;
            /** Is Correct */
            is_correct?: boolean | null;
            /**
             * Moment Id
             * Format: uuid
             */
            moment_id: string;
            /** Next Step Hint */
            next_step_hint?: string | null;
            /** Score 0 10 */
            score_0_10?: number | null;
        };
        /** LegacyResume */
        LegacyResume: {
            /** Href */
            href: string;
            /** Session Id */
            session_id: string;
        };
        /**
         * LevelCheckpointResultRequest
         * @description WP-L7: the story engine reports the band's épreuve.
         */
        LevelCheckpointResultRequest: {
            /** Band */
            band: string;
            /** Episode Id */
            episode_id?: string | null;
            /** Evidence */
            evidence?: {
                [key: string]: unknown;
            } | null;
            /** Passed */
            passed: boolean;
        };
        /** LevelPlanEpreuve */
        LevelPlanEpreuve: {
            /**
             * Attempts
             * @default 0
             */
            attempts?: number;
            /** Band */
            band: string;
            /**
             * Can Dos
             * @default 0
             */
            can_dos?: number;
            /** Retry After */
            retry_after?: string | null;
            /**
             * Staged In Story
             * @default false
             */
            staged_in_story?: boolean;
            /** State */
            state: string;
        };
        /**
         * LevelPlanEvidence
         * @description WP-45: a declared or placed level becomes measured after this many graded answers.
         */
        LevelPlanEvidence: {
            /**
             * Attempts Counted
             * @default 0
             */
            attempts_counted?: number;
            /** Attempts Required */
            attempts_required: number;
        };
        /**
         * LevelPlanGoal
         * @description The learner's goal level (Réglages), when it is above the band in force.
         */
        LevelPlanGoal: {
            /** Band */
            band: string;
            /** Bands Left */
            bands_left: number;
            /** Units Left */
            units_left: number;
            /** Weeks */
            weeks: number;
            /** Words Left */
            words_left: number;
        };
        /**
         * LevelPlanInvested
         * @description Practice time measured in the band in force (scenes, La Forge, the word deck).
         */
        LevelPlanInvested: {
            /**
             * Band Days
             * @default 0
             */
            band_days?: number;
            /**
             * Band Minutes
             * @default 0
             */
            band_minutes?: number;
            /** Band Since */
            band_since?: string | null;
            /**
             * Forge Minutes
             * @default 0
             */
            forge_minutes?: number;
            /**
             * Recent Minutes Per Day
             * @default 0
             */
            recent_minutes_per_day?: number;
            /**
             * Scenes Minutes
             * @default 0
             */
            scenes_minutes?: number;
            /**
             * Words Minutes
             * @default 0
             */
            words_minutes?: number;
        };
        /** LevelPlanLadderStep */
        LevelPlanLadderStep: {
            /** Band */
            band: string;
            /**
             * Goal
             * @default false
             */
            goal?: boolean;
            /** On */
            on?: string | null;
            /** State */
            state: string;
        };
        /**
         * LevelPlanReach
         * @description How far one coverage criterion alone reaches, band by band from A1.1.
         */
        LevelPlanReach: {
            /** Covered */
            covered?: string | null;
            /**
             * List Ends
             * @default false
             */
            list_ends?: boolean;
            /** Percent */
            percent?: number | null;
            /** Working */
            working?: string | null;
        };
        /**
         * LevelPlanResponse
         * @description ``GET /api/v1/progress/level`` — where the learner stands, what is left, what it costs.
         */
        LevelPlanResponse: {
            /** Band */
            band: string;
            /** Can Dos */
            can_dos?: {
                [key: string]: unknown;
            };
            epreuve: components["schemas"]["LevelPlanEpreuve"];
            /** Estimate Source */
            estimate_source: string;
            evidence?: components["schemas"]["LevelPlanEvidence"] | null;
            /** Generated At */
            generated_at: string;
            goal?: components["schemas"]["LevelPlanGoal"] | null;
            invested: components["schemas"]["LevelPlanInvested"];
            /** Label */
            label: string;
            /** Ladder */
            ladder?: components["schemas"]["LevelPlanLadderStep"][];
            /** Next Band */
            next_band?: string | null;
            /** Percent */
            percent: number;
            /** Placement Taken At */
            placement_taken_at?: string | null;
            rules: components["schemas"]["LevelPlanRules"];
            /** Skills */
            skills?: {
                [key: string]: components["schemas"]["LevelPlanReach"];
            };
            time: components["schemas"]["LevelPlanTime"];
            /** Verified */
            verified: boolean;
            /** Version */
            version: string;
            words: components["schemas"]["LevelPlanWords"];
        };
        /**
         * LevelPlanRule
         * @description One grammar unit of the band in force, and what it still needs.
         */
        LevelPlanRule: {
            /** Earliest Held On */
            earliest_held_on?: string | null;
            /** External Id */
            external_id?: string | null;
            /** Held On */
            held_on?: string | null;
            /** Id */
            id: number;
            /** Introduce From */
            introduce_from?: string | null;
            /** Missing */
            missing?: {
                [key: string]: unknown;
            }[];
            /** Name */
            name: string;
            /** Owed Today */
            owed_today?: string | null;
            /** Stage */
            stage: string;
            /** Titles */
            titles?: {
                [key: string]: string;
            };
        };
        /** LevelPlanRules */
        LevelPlanRules: {
            /** Held */
            held: number;
            /** Introduced */
            introduced: number;
            /** Items */
            items?: components["schemas"]["LevelPlanRule"][];
            /** Met */
            met: boolean;
            /** Not Started */
            not_started: number;
            /** Owed Today */
            owed_today: number;
            /** Per Week */
            per_week: number;
            /** Practising */
            practising: number;
            /** Required */
            required: number;
            /** To Go */
            to_go: number;
            /** Total */
            total: number;
        };
        /**
         * LevelPlanTime
         * @description How long the band in force still takes, and what that costs a day. Always an estimate.
         */
        LevelPlanTime: {
            /**
             * Active Days
             * @default 0
             */
            active_days?: number;
            /**
             * Active Days Required
             * @default 7
             */
            active_days_required?: number;
            /**
             * Capped
             * @default false
             */
            capped?: boolean;
            /** Dates */
            dates?: string[] | null;
            /** Earliest Days */
            earliest_days?: number | null;
            /** Earliest On */
            earliest_on?: string | null;
            /** Hours */
            hours?: number[] | null;
            /** Minutes Per Day */
            minutes_per_day?: number | null;
            /** Minutes Source */
            minutes_source?: string | null;
            /** Pace */
            pace?: string | null;
            /**
             * Pace Chosen
             * @default false
             */
            pace_chosen?: boolean;
            /** Planned Minutes Per Day */
            planned_minutes_per_day?: number | null;
            /** Range Days */
            range_days?: number[] | null;
            /**
             * Rules Per Week
             * @default 0
             */
            rules_per_week?: number;
            /** Status */
            status: string;
            /**
             * Words Per Day
             * @default 0
             */
            words_per_day?: number;
        };
        /** LevelPlanWords */
        LevelPlanWords: {
            /** Days For New */
            days_for_new: number;
            /** From Reading */
            from_reading: number;
            /** Known */
            known: number;
            /** Met */
            met: boolean;
            /** New Needed */
            new_needed: number;
            /** Not Met */
            not_met: number;
            /** On The Way */
            on_the_way: number;
            /** Per Day */
            per_day: number;
            /** Required */
            required: number;
            /** To Go */
            to_go: number;
            /** Total */
            total: number;
        };
        /**
         * LineAudioRequest
         * @description ``POST /daily-journeys/{journey_id}/steps/{step_id}/line-audio``.
         *
         *     ``text_fr`` must be a line that actually appears in that step for this
         *     learner (404 otherwise): the route never speaks arbitrary text.
         *     ``character_id`` is a hint for which speaker is meant when two say the same
         *     words; the voice is always the server's, from the line it matched.
         */
        LineAudioRequest: {
            /** Character Id */
            character_id?: string | null;
            /** Text Fr */
            text_fr: string;
        };
        /**
         * LineAudioResult
         * @description ``ready`` carries the clip to fetch; ``disabled`` means "use the device
         *     voice" (audio off on this deployment, the provider unavailable, or the
         *     learner's daily cap near). The four other fields are present only when
         *     ``ready``.
         */
        LineAudioResult: {
            /** Cached */
            cached?: boolean | null;
            /** Clip Id */
            clip_id?: string | null;
            /** Content Type */
            content_type?: string | null;
            /**
             * Status
             * @enum {string}
             */
            status: "ready" | "disabled";
            /** Voice */
            voice?: string | null;
        };
        /** LinkedVocabularyErratumRead */
        LinkedVocabularyErratumRead: {
            /** Error Category */
            error_category?: string | null;
            /** Linked Word Id */
            linked_word_id?: number | null;
            /** Review Mode */
            review_mode?: string | null;
            /** Task Error Type */
            task_error_type?: string | null;
        } & {
            [key: string]: unknown;
        };
        /**
         * LiveStoryListResponse
         * @description Collection of live stories in the learner's target language.
         */
        LiveStoryListResponse: {
            /** Items */
            items: components["schemas"]["LiveStoryRead"][];
            /** Topics Used */
            topics_used?: string[];
        };
        /**
         * LiveStoryRead
         * @description Live headline item for story-based quick start.
         */
        LiveStoryRead: {
            /** Id */
            id: string;
            /** Language */
            language: string;
            /** Source */
            source: string;
            /** Summary */
            summary?: string | null;
            /** Title */
            title: string;
            /** Url */
            url: string;
        };
        /**
         * LogoutRequest
         * @description Optional refresh token payload for explicit session logout.
         */
        LogoutRequest: {
            /** Refresh Token */
            refresh_token?: string | null;
        };
        /**
         * MarginNote
         * @description WP-97 «Les suites»: a consequence or callback paid back on this page,
         *     printed as a dated note in the margin («Parce que vous avez dit … — Nº 4»).
         *     Read from the scene's ``script_payload.margin_notes`` (the story lane).
         */
        MarginNote: {
            /** Cause Date */
            cause_date: string | null;
            /** Cause Edition No */
            cause_edition_no: number | null;
            /** Cause Scene Id */
            cause_scene_id: string | null;
            /** Character Id */
            character_id: string | null;
            /** Panel Id */
            panel_id: string | null;
            /** Panel Index */
            panel_index: number | null;
            /** Text Fr */
            text_fr: string;
        };
        /**
         * MasteryToday
         * @description WP-S7: mastery earned on the journey's local day.
         */
        MasteryToday: {
            /** Held Concept Ids */
            held_concept_ids: number[];
            /** Tested Out Concept Ids */
            tested_out_concept_ids: number[];
        };
        /** MemoRevoke */
        MemoRevoke: {
            /**
             * Reason
             * @default
             */
            reason?: string;
        };
        /**
         * MetricPoint
         * @description Time series datapoint.
         */
        MetricPoint: {
            /**
             * Date
             * Format: date
             */
            date: string;
            /** Value */
            value: number;
        };
        /** MissionAttemptResponse */
        MissionAttemptResponse: {
            /** Attempt */
            attempt: {
                [key: string]: unknown;
            };
            check?: components["schemas"]["VerdictView"] | null;
            correction: components["schemas"]["MissionCorrectionRead"];
            /** Errata */
            errata?: components["schemas"]["LinkedVocabularyErratumRead"][];
            mission: components["schemas"]["MissionRead"];
        };
        /** MissionCompleteResponse */
        MissionCompleteResponse: {
            mission: components["schemas"]["MissionRead"];
            /** Next Serial */
            next_serial?: {
                [key: string]: unknown;
            } | null;
            recap: components["schemas"]["MissionRecapRead"];
        };
        /** MissionCorrectionRead */
        MissionCorrectionRead: {
            /** Errata */
            errata?: components["schemas"]["LinkedVocabularyErratumRead"][];
            /** Vocabulary Events */
            vocabulary_events?: components["schemas"]["VocabularyEventRead"][];
        } & {
            [key: string]: unknown;
        };
        /** MissionCreateRequest */
        MissionCreateRequest: {
            /** Atelier Session Id */
            atelier_session_id?: string | null;
            /**
             * Cadence
             * @default weekly
             */
            cadence?: string;
            /** Custom Scenario */
            custom_scenario?: string | null;
            /** Desired Outcome */
            desired_outcome?: string | null;
            /** Episode Index */
            episode_index?: number | null;
            /**
             * Mission Type
             * @default message
             */
            mission_type?: string;
            /** Preferred Concept Ids */
            preferred_concept_ids?: number[] | null;
            /** Preferred Errata Ids */
            preferred_errata_ids?: string[] | null;
            /** Preferred Vocabulary Ids */
            preferred_vocabulary_ids?: number[] | null;
            /** Register */
            register?: string | null;
            /** Relationship */
            relationship?: string | null;
            /** Serial Thread Id */
            serial_thread_id?: string | null;
            /** Stakes Level */
            stakes_level?: number | null;
            /**
             * Use News
             * @default false
             */
            use_news?: boolean;
        };
        /** MissionRead */
        MissionRead: {
            /** Atelier Session Id */
            atelier_session_id?: string | null;
            /** Attempts */
            attempts?: {
                [key: string]: unknown;
            }[];
            /** Brief */
            brief: string;
            /** Cadence */
            cadence: string;
            /** Completed At */
            completed_at?: string | null;
            /** Created At */
            created_at?: string | null;
            /** Episode Index */
            episode_index?: number | null;
            /**
             * Id
             * Format: uuid
             */
            id: string;
            /** Iso Week */
            iso_week?: number | null;
            /** Iso Year */
            iso_year?: number | null;
            /**
             * Mission Format
             * @default chat_message
             */
            mission_format?: string;
            /** Mission Type */
            mission_type: string;
            /** Objectives */
            objectives?: {
                [key: string]: unknown;
            }[];
            /** Outcome */
            outcome?: {
                [key: string]: unknown;
            } | null;
            /** Prompt Payload */
            prompt_payload?: {
                [key: string]: unknown;
            };
            recap?: components["schemas"]["MissionRecapRead"];
            /** Selected Concept Ids */
            selected_concept_ids?: number[];
            /** Serial Thread Id */
            serial_thread_id?: string | null;
            /** Source Snapshot */
            source_snapshot?: {
                [key: string]: unknown;
            };
            /**
             * Stakes Level
             * @default 1
             */
            stakes_level?: number;
            /** Started At */
            started_at?: string | null;
            /** Status */
            status: string;
            /** Target Errata Ids */
            target_errata_ids?: string[];
            /** Target Vocabulary */
            target_vocabulary?: components["schemas"]["TargetVocabularyRead"][];
            /** Target Vocabulary Ids */
            target_vocabulary_ids?: number[];
            /** Title */
            title: string;
            /** Turns */
            turns?: {
                [key: string]: unknown;
            }[];
        } & {
            [key: string]: unknown;
        };
        /** MissionRecapRead */
        MissionRecapRead: {
            vocabulary_credit?: components["schemas"]["VocabularyCreditSummary"];
        } & {
            [key: string]: unknown;
        };
        /** MissionResponse */
        MissionResponse: {
            mission: components["schemas"]["MissionRead"];
        };
        /** MissionSubmitRequest */
        MissionSubmitRequest: {
            /**
             * Mode
             * @default writing
             */
            mode?: string;
            /**
             * Text
             * @default
             */
            text?: string;
        };
        /** MissionTodayResponse */
        MissionTodayResponse: {
            active_mission?: components["schemas"]["MissionRead"] | null;
            post_session_recommendation?: components["schemas"]["MissionRead"] | null;
            /** Recent Completed */
            recent_completed?: components["schemas"]["MissionRead"][];
            weekly_mission?: components["schemas"]["MissionRead"] | null;
        };
        /** MissionTurnCorrectionResponse */
        MissionTurnCorrectionResponse: {
            check?: components["schemas"]["VerdictView"] | null;
            correction: components["schemas"]["MissionCorrectionRead"];
            /** Errata */
            errata?: components["schemas"]["LinkedVocabularyErratumRead"][];
            mission: components["schemas"]["MissionRead"];
            /** User Turn */
            user_turn: {
                [key: string]: unknown;
            };
        };
        /** MissionTurnRequest */
        MissionTurnRequest: {
            /**
             * Mode
             * @default chat
             */
            mode?: string;
            /**
             * Text
             * @default
             */
            text?: string;
            /** Transcript Metadata */
            transcript_metadata?: {
                [key: string]: unknown;
            };
        };
        /** MissionTurnResponse */
        MissionTurnResponse: {
            /** Assistant Turn */
            assistant_turn?: {
                [key: string]: unknown;
            };
            check?: components["schemas"]["VerdictView"] | null;
            correction: components["schemas"]["MissionCorrectionRead"];
            /** Errata */
            errata?: components["schemas"]["LinkedVocabularyErratumRead"][];
            mission: components["schemas"]["MissionRead"];
            /** Outcome */
            outcome?: {
                [key: string]: unknown;
            };
            /** User Turn */
            user_turn: {
                [key: string]: unknown;
            };
        };
        /**
         * MoreCorrection
         * @description P3: one more correction of a scene reply, of other words than the first («A → B»).
         */
        MoreCorrection: {
            /** Corrected Fr */
            corrected_fr: string;
            /** Note Native */
            note_native: string;
            /** Notes Native */
            notes_native?: string[];
            /** Span Fr */
            span_fr: string;
        };
        /**
         * NarrativeChoiceRequest
         * @description Request to make a narrative branching choice.
         */
        NarrativeChoiceRequest: {
            /** Choice Id */
            choice_id: string;
        };
        /**
         * NarrativeChoiceResponse
         * @description Response for narrative choice.
         */
        NarrativeChoiceResponse: {
            /** Choice Recorded */
            choice_recorded: string;
            next_chapter?: components["schemas"]["ChapterRead"] | null;
            /** Next Chapter Id */
            next_chapter_id: string;
        };
        /**
         * NewWordsPace
         * @description Owner request, 2 Nov 2026: more new words a day, and what they bring.
         *
         *     ``cap_today`` is ``vocabulary_pace.effective_new_word_cap``: the learner's own
         *     number (throttled) plus today's extras. ``more`` is the «Noch 5 neue Wörter»
         *     offer, ``steps`` Réglages' choices.
         */
        NewWordsPace: {
            /** Can Add More */
            can_add_more: boolean;
            /** Cap Today */
            cap_today: number;
            /** Extra Today */
            extra_today: number;
            /** Goal */
            goal?: string | null;
            more: components["schemas"]["NewWordsStep"];
            /** Step */
            step: number;
            /** Steps */
            steps?: components["schemas"]["NewWordsStep"][];
            /**
             * Words Left
             * @default 0
             */
            words_left?: number;
            /** Words Per Day */
            words_per_day: number;
        };
        /**
         * NewWordsStep
         * @description One daily number of new words, and how much sooner it covers the goal's words.
         */
        NewWordsStep: {
            /** Days Sooner */
            days_sooner?: number | null;
            /** Words */
            words: number;
        };
        /** NextFocus */
        NextFocus: {
            /** Reason Native */
            reason_native: string;
            target: components["schemas"]["TargetRef"];
        };
        /** NextTurn */
        NextTurn: {
            prompt: components["schemas"]["RespondPrompt"];
            /** Step Id */
            step_id: string;
        };
        /**
         * NPCDetailRead
         * @description Full NPC details including personality.
         */
        NPCDetailRead: {
            /** Appearance Description */
            appearance_description?: string | null;
            /** Avatar Url */
            avatar_url?: string | null;
            /** Backstory */
            backstory?: string | null;
            /** Display Name */
            display_name?: string | null;
            /** Id */
            id: string;
            /** Name */
            name: string;
            /** Personality */
            personality?: {
                [key: string]: unknown;
            };
            /** Role */
            role?: string | null;
            /** Speech Pattern */
            speech_pattern?: {
                [key: string]: unknown;
            };
        };
        /**
         * NPCInSceneRead
         * @description NPC with relationship context for scene display.
         */
        NPCInSceneRead: {
            /** Avatar Url */
            avatar_url?: string | null;
            /** Display Name */
            display_name?: string | null;
            /** Id */
            id: string;
            /**
             * Mood
             * @default neutral
             */
            mood?: string;
            /** Name */
            name: string;
            /**
             * Relationship Level
             * @default 1
             */
            relationship_level?: number;
            /** Role */
            role?: string | null;
            /**
             * Trust
             * @default 0
             */
            trust?: number;
        };
        /**
         * NPCMemoryRead
         * @description Schema for NPC memory items.
         */
        NPCMemoryRead: {
            /** Content */
            content: string;
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            /** Id */
            id: string;
            /** Memory Type */
            memory_type: string;
            /** Player Quote */
            player_quote?: string | null;
            /** Scene Id */
            scene_id?: string | null;
            /**
             * Sentiment
             * @default neutral
             */
            sentiment?: string;
        };
        /**
         * NPCRelationshipRead
         * @description Schema for NPC relationship status.
         */
        NPCRelationshipRead: {
            /** First Interaction At */
            first_interaction_at?: string | null;
            /** Last Interaction At */
            last_interaction_at?: string | null;
            /**
             * Level
             * @default 1
             */
            level?: number;
            /**
             * Mood
             * @default neutral
             */
            mood?: string;
            /**
             * Negative Interactions
             * @default 0
             */
            negative_interactions?: number;
            /** Npc Avatar Url */
            npc_avatar_url?: string | null;
            /** Npc Id */
            npc_id: string;
            /** Npc Name */
            npc_name: string;
            /**
             * Positive Interactions
             * @default 0
             */
            positive_interactions?: number;
            /**
             * Total Interactions
             * @default 0
             */
            total_interactions?: number;
            /**
             * Trust
             * @default 0
             */
            trust?: number;
        };
        /**
         * NPCResponseRead
         * @description Schema for NPC response to player input.
         */
        NPCResponseRead: {
            /** Content */
            content: string;
            /** Emotion */
            emotion?: string | null;
            infobox?: components["schemas"]["InfoboxRead"] | null;
            /** Memory Added */
            memory_added?: string | null;
            /** New Mood */
            new_mood?: string | null;
            /**
             * New Relationship Level
             * @default 1
             */
            new_relationship_level?: number;
            /** Npc Id */
            npc_id: string;
            /** Npc Name */
            npc_name: string;
            /**
             * Relationship Delta
             * @default 0
             */
            relationship_delta?: number;
            /** Voice Url */
            voice_url?: string | null;
        };
        /**
         * ObjectiveRead
         * @description Schema for scene objectives.
         */
        ObjectiveRead: {
            /**
             * Completed
             * @default false
             */
            completed?: boolean;
            /** Description */
            description: string;
            /** Id */
            id: string;
            /**
             * Optional
             * @default false
             */
            optional?: boolean;
            /**
             * Type
             * @default task
             */
            type?: string;
        };
        /** PaceOption */
        PaceOption: {
            /** Exercises */
            exercises: number;
            /** Goal Weeks */
            goal_weeks: number;
            /** Minutes Today */
            minutes_today: number;
            /** Minutes Week 8 */
            minutes_week_8: number;
            /**
             * Pace
             * @enum {string}
             */
            pace: "ruhig" | "normal" | "schnell";
            /** Reviews Week 8 */
            reviews_week_8: number;
            /** Rules Per Week */
            rules_per_week: number;
            /** Words */
            words: number;
        };
        /**
         * PaceOptions
         * @description Round 3: the Tempo sheet — what each pace costs and when it reaches the goal.
         */
        PaceOptions: {
            /** Chosen */
            chosen: boolean;
            /**
             * Current
             * @enum {string}
             */
            current: "ruhig" | "normal" | "schnell";
            /** Goal */
            goal: string;
            /** Options */
            options: components["schemas"]["PaceOption"][];
            /** Units Left */
            units_left: number;
            /** Words Left */
            words_left: number;
        };
        /** PaceUpdate */
        PaceUpdate: {
            /**
             * Pace
             * @enum {string}
             */
            pace: "ruhig" | "normal" | "schnell";
        };
        /**
         * PasswordResetConfirm
         * @description Confirm a password reset with a one-time link token, or email plus code.
         *
         *     The six-digit code is the phone path (WP-71): no web host or universal link
         *     is needed. The link token stays accepted for emails already sent.
         */
        PasswordResetConfirm: {
            /** Code */
            code?: string | null;
            /** Email */
            email?: string | null;
            /** New Password */
            new_password: string;
            /** Token */
            token?: string | null;
        };
        /**
         * PasswordResetRequest
         * @description Request a password reset code (and link, where a public app URL exists).
         */
        PasswordResetRequest: {
            /**
             * Email
             * Format: email
             */
            email: string;
        };
        /**
         * PasswordResetRequestResponse
         * @description Enumeration-safe password reset request response.
         */
        PasswordResetRequestResponse: {
            /** Message */
            message: string;
            /** Reset Code */
            reset_code?: string | null;
            /** Reset Token */
            reset_token?: string | null;
            /** Reset Url */
            reset_url?: string | null;
        };
        /**
         * PlacementEnvelope
         * @description One shape for every placement route.
         */
        PlacementEnvelope: {
            /** Check */
            check?: {
                [key: string]: unknown;
            } | null;
            /**
             * Confidence
             * @default 0
             */
            confidence?: number;
            /** Estimate */
            estimate?: {
                [key: string]: unknown;
            } | null;
            /** Level */
            level?: string | null;
            /**
             * Offer
             * @default false
             */
            offer?: boolean;
            /** Prior */
            prior?: {
                [key: string]: unknown;
            } | null;
            prompt?: components["schemas"]["PlacementPromptView"] | null;
            /** Session Id */
            session_id?: string | null;
            /** Status */
            status: string;
            /**
             * Version
             * @default placement-v1
             */
            version?: string;
        };
        /**
         * PlacementOffer
         * @description WP-75 / WP-126: whether to offer the placement now. Never true at sign-up.
         */
        PlacementOffer: {
            /** Offer */
            offer: boolean;
            /** Reason */
            reason?: string | null;
            /**
             * Resume
             * @default false
             */
            resume?: boolean;
        };
        /**
         * PlacementPromptView
         * @description The turn on screen, or ``None`` when the conversation is over.
         */
        PlacementPromptView: {
            /** Band */
            band: string;
            /** Hint By Language */
            hint_by_language?: {
                [key: string]: string;
            };
            /** Hint Fr */
            hint_fr: string;
            /** Index */
            index: number;
            /**
             * Max Turns
             * @default 6
             */
            max_turns?: number;
            /** Prompt Fr */
            prompt_fr: string;
            /** Turns So Far */
            turns_so_far: number;
        };
        /** Position */
        Position: {
            /** Panel Index */
            panel_index: number;
        };
        /** PracticedTarget */
        PracticedTarget: {
            assistance_level: components["schemas"]["AssistanceLevel"];
            evidence_kind: components["schemas"]["EvidenceKind"];
            /** Practice Href */
            practice_href: string | null;
            target: components["schemas"]["TargetRef"];
        };
        /** PracticeIssue */
        PracticeIssue: {
            /** Category */
            category?: string | null;
            /** Correction */
            correction?: string | null;
            /** Issue */
            issue?: string | null;
            /** Sentence */
            sentence?: string | null;
            /** Translation */
            translation?: string | null;
            /** Word */
            word: string;
        };
        /** PracticeRequest */
        PracticeRequest: {
            /** Day */
            day: number;
            /** Rules */
            rules?: string[];
            /** Words */
            words?: components["schemas"]["StoryWordIn"][];
        };
        /** PredictionCheck */
        PredictionCheck: {
            /** Guess */
            guess: string;
            /** Supported */
            supported?: string | null;
            /** Verdict */
            verdict: string;
        };
        /**
         * ProgressDetail
         * @description Detailed view of a learner's progress for a word.
         */
        ProgressDetail: {
            /** Correct Count */
            correct_count: number;
            /** Difficulty */
            difficulty: number | null;
            /** Hint Count */
            hint_count: number;
            /** Incorrect Count */
            incorrect_count: number;
            /** Lapses */
            lapses: number;
            /** Last Review */
            last_review: string | null;
            /** Next Review */
            next_review: string | null;
            /** Proficiency Score */
            proficiency_score: number;
            /** Reps */
            reps: number;
            /** Reviews Logged */
            reviews_logged: number;
            /** Scheduled Days */
            scheduled_days: number | null;
            /** Stability */
            stability: number | null;
            /** State */
            state: string;
            /** Word Id */
            word_id: number;
        };
        /**
         * QueueWord
         * @description Vocabulary entry returned in the review queue.
         */
        QueueWord: {
            /** Difficulty Level */
            difficulty_level?: number | null;
            /** English Translation */
            english_translation?: string | null;
            /** French Translation */
            french_translation?: string | null;
            /** German Translation */
            german_translation?: string | null;
            /** Is New */
            is_new: boolean;
            /** Language */
            language: string;
            /** Next Review */
            next_review?: string | null;
            /** Part Of Speech */
            part_of_speech?: string | null;
            /** Scheduled Days */
            scheduled_days?: number | null;
            /** Scheduler */
            scheduler?: string | null;
            /** State */
            state: string;
            /** Word */
            word: string;
            /** Word Id */
            word_id: number;
        };
        /**
         * QuickStartRequest
         * @description Optional payload for quick-start customization.
         */
        QuickStartRequest: {
            /** Story Source */
            story_source?: string | null;
            /** Story Summary */
            story_summary?: string | null;
            /** Story Title */
            story_title?: string | null;
            /** Story Url */
            story_url?: string | null;
        };
        /** RadioBulletinView */
        RadioBulletinView: {
            /**
             * Audio
             * @enum {string}
             */
            audio: "ready" | "unavailable" | "text_only";
            /** Audio Reason */
            audio_reason?: ("spend_cap" | "tts_failed") | null;
            /** Band */
            band: string;
            dictee: components["schemas"]["RadioDictee"];
            /** Dossier Id */
            dossier_id: string;
            /** Guest Id */
            guest_id: string;
            /** Lines */
            lines: components["schemas"]["RadioLine"][];
            /** Seconds */
            seconds: number;
            stage: components["schemas"]["RadioStage"];
            /** Title Fr */
            title_fr: string;
            /** Topic */
            topic: string;
            /** Week */
            week: string;
        };
        /** RadioDictee */
        RadioDictee: {
            /** Line Index */
            line_index: number;
            /** Words */
            words: number;
        };
        /** RadioDicteeRequest */
        RadioDicteeRequest: {
            /** Band */
            band?: string | null;
            /**
             * Text
             * @default
             */
            text?: string;
        };
        /** RadioDicteeResult */
        RadioDicteeResult: {
            /** Expected Fr */
            expected_fr: string;
            /** Note */
            note?: string | null;
            /**
             * Outcome
             * @enum {string}
             */
            outcome: "met" | "partially_met" | "not_yet";
        };
        /** RadioHeardRequest */
        RadioHeardRequest: {
            /** Band */
            band?: string | null;
            /** Dictee */
            dictee?: ("met" | "partially_met" | "not_yet") | null;
        };
        /** RadioItem */
        RadioItem: {
            /** Dossier Id */
            dossier_id: string;
            /** Evergreen */
            evergreen: boolean;
            /** Title Fr */
            title_fr: string;
            /** Topic */
            topic: string;
        };
        /** RadioLine */
        RadioLine: {
            /** Claim Id */
            claim_id?: string | null;
            /** Clip Url */
            clip_url?: string | null;
            /** Index */
            index: number;
            /**
             * Role
             * @enum {string}
             */
            role: "lede" | "claim" | "uncertainty" | "guest" | "signoff";
            /** Speaker */
            speaker: string;
            /** Speaker Name */
            speaker_name: string;
            /** Text Fr */
            text_fr: string;
        };
        /** RadioStage */
        RadioStage: {
            /** Place Fr */
            place_fr: string;
            /** Plate Url */
            plate_url: string | null;
        };
        /** RadioWeekView */
        RadioWeekView: {
            /** Chip */
            chip: boolean;
            current: components["schemas"]["RadioItem"] | null;
            /** Heard */
            heard: string[];
            /** Heard Today */
            heard_today: boolean;
            /** Queue */
            queue: components["schemas"]["RadioItem"][];
            /** Seconds */
            seconds?: number | null;
            /** Week */
            week: string;
        };
        /**
         * ReadPrompt
         * @description WP-93 «Lecture»: a second page on a long rhythm, after the ending.
         *
         *     ``relecture`` is yesterday's page again (heard when ``audio_available``);
         *     ``coulisses`` is today's evening from another cast member's side, written
         *     after the day is planned. ``scene_id`` opens it through
         *     ``GET /api/v1/story-engine/episodes/{scene_id}`` once ``status`` is
         *     ``ready``; ``writing`` means poll the journey, ``unavailable`` means there
         *     is nothing to read today (the step is optional). Advanced, not answered.
         *     Projected on every read, never trusted from the stored plan alone.
         */
        ReadPrompt: {
            /**
             * Audio Available
             * @default false
             */
            audio_available: boolean;
            /** Character Id */
            character_id: string | null;
            /** Character Name */
            character_name: string | null;
            /** Scene Id */
            scene_id: string | null;
            /**
             * Status
             * @enum {string}
             */
            status: "ready" | "writing" | "unavailable";
            /** Title Fr */
            title_fr: string;
            /**
             * Variant
             * @enum {string}
             */
            variant: "relecture" | "coulisses";
        };
        /** ReadStep */
        ReadStep: {
            /**
             * Act
             * @default 1
             */
            act: number;
            /** Assistance Used */
            assistance_used: components["schemas"]["AssistanceLevel"][];
            /** Estimated Seconds */
            estimated_seconds: number;
            /** Id */
            id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "read";
            /** Ordinal */
            ordinal: number;
            prompt: components["schemas"]["ReadPrompt"];
            status: components["schemas"]["StepStatus"];
        };
        /**
         * RecallAnswerKey
         * @description WP-76. A key the client can check a pick against but cannot read.
         *
         *     ``digests`` are SHA-256 of ``salt + ":" + material`` (see
         *     ``app/services/journey_answer_key.py``). A preview only: the server's
         *     verdict on the attempt stays authoritative.
         */
        RecallAnswerKey: {
            /** Digests */
            digests: string[];
            /** Salt */
            salt: string;
            /**
             * Version
             * @default 1
             */
            version: number;
        };
        /**
         * RecallMet
         * @description WP-121 A.4: the Papier a recalled word was kept in, as one French line.
         */
        RecallMet: {
            /** Place Label Fr */
            place_label_fr: string;
        };
        /**
         * RecallOption
         * @description Never carries correctness: an option id says nothing about the answer.
         */
        RecallOption: {
            /** Character Id */
            character_id?: string | null;
            /** Id */
            id: string;
            /** Side */
            side?: ("fr" | "native") | null;
            /** Text Fr */
            text_fr: string;
        };
        /** RecallPrompt */
        RecallPrompt: {
            answer_key: components["schemas"]["RecallAnswerKey"] | null;
            /** Audio Url */
            audio_url?: string | null;
            /** Goal Native */
            goal_native: string | null;
            /** Help Available */
            help_available: components["schemas"]["HelpKind"][];
            /** Instruction Native */
            instruction_native: string;
            met?: components["schemas"]["RecallMet"] | null;
            /** Optional */
            optional: boolean;
            /** Options */
            options: components["schemas"]["RecallOption"][];
            /** Prompt Fr */
            prompt_fr: string | null;
            /** Retry */
            retry?: boolean | null;
            /** Role */
            role?: ("mistake" | "day_rule" | "review") | null;
            /** Slip Fr */
            slip_fr?: string | null;
            /** Source Fr */
            source_fr: string | null;
            speaker?: components["schemas"]["RecallSpeaker"] | null;
            target: components["schemas"]["TargetRef"];
            /**
             * Task Type
             * @enum {string}
             */
            task_type: "choice" | "tiles" | "short_answer" | "transform" | "classify" | "word_bank" | "match_pairs" | "listen_tap" | "unscramble" | "who_said" | "dictation";
        };
        /**
         * RecallSpeaker
         * @description #155: who says the line of today's scene a recall item is cut from — the
         *     face that asks the item and the name in «… te sourit» under a right answer.
         *     ``name`` is the cast registry's short name («Gus», never the world bible's
         *     «Augustin « Gus » de Roncourt»).
         */
        RecallSpeaker: {
            /** Id */
            id: string;
            /** Name */
            name: string;
        };
        /** RecallStep */
        RecallStep: {
            /**
             * Act
             * @default 1
             */
            act: number;
            /** Assistance Used */
            assistance_used: components["schemas"]["AssistanceLevel"][];
            /** Estimated Seconds */
            estimated_seconds: number;
            /** Id */
            id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "recall";
            /** Ordinal */
            ordinal: number;
            prompt: components["schemas"]["RecallPrompt"];
            status: components["schemas"]["StepStatus"];
        };
        /**
         * RecapChapterClosed
         * @description WP-96: the chapter today closed, for the «Fin du chapitre» colophon.
         */
        RecapChapterClosed: {
            /** Digest Fr */
            digest_fr: string | null;
            /** Index */
            index: number;
            /**
             * Title Fr
             * @default
             */
            title_fr: string;
        };
        /**
         * RecapForecastLine
         * @description WP-L8 — «At this rhythm: A1.2 around <month>» (the client writes it).
         */
        RecapForecastLine: {
            /** Band */
            band: string | null;
            /**
             * Measured
             * @default true
             */
            measured: boolean;
            /** Month */
            month: string;
            /** Range Days */
            range_days: number[];
            /** Rhythm */
            rhythm: string | null;
            /** Target */
            target: string;
        };
        /**
         * RecapKeepsake
         * @description The vignette minted for a completed day (WP-09 §4), finally shown.
         */
        RecapKeepsake: {
            /** Collectible Id */
            collectible_id: string;
            /** Image Url */
            image_url: string | null;
            /**
             * Local Date
             * Format: date
             */
            local_date: string;
            /** Location Name */
            location_name: string | null;
            /** Title Fr */
            title_fr: string;
        };
        /**
         * RecapLevelUp
         * @description The CEFR estimate moved up since the previous recap (shown once).
         */
        RecapLevelUp: {
            /** From Level */
            from_level: string;
            /**
             * Mastered Grammar
             * @default 0
             */
            mastered_grammar: number;
            /**
             * Mastered Vocabulary
             * @default 0
             */
            mastered_vocabulary: number;
            /** To Level */
            to_level: string;
        };
        /**
         * RecapMood
         * @description The day's character, as the living story's WP-61 mood ledger left them.
         *
         *     ``shift`` is ``None`` unless the ledger's last move was *this* journey's
         *     exchange (``last_event_id``), so a face never claims a change the day did
         *     not make. ``mood`` is the ledger's −2 … +2.
         */
        RecapMood: {
            /** Character Id */
            character_id: string;
            /** Character Name */
            character_name: string;
            /**
             * Mood
             * @default 0
             */
            mood: number;
            /** Shift */
            shift: ("warmer" | "colder" | "steady") | null;
        };
        /**
         * RecapSeasonFinished
         * @description WP-96: the season today finished — it becomes «Tome N».
         */
        RecapSeasonFinished: {
            /** Number */
            number: number;
            /**
             * Title Fr
             * @default
             */
            title_fr: string;
        };
        /**
         * RecapTeaser
         * @description «La suite demain» — one French line in a character's voice.
         *
         *     ``source``: ``engine`` (the living story's ``next_teaser``), ``resolution``
         *     (the resolution's last forward-looking line) or ``authored`` (a line per
         *     band that promises no plot point). Same order as WP-80's morning push.
         */
        RecapTeaser: {
            /** Character Id */
            character_id: string | null;
            /** Character Name */
            character_name: string | null;
            /** Open Fr */
            open_fr: string | null;
            /**
             * Source
             * @enum {string}
             */
            source: "engine" | "resolution" | "authored";
            /** Text Fr */
            text_fr: string;
        };
        /**
         * RecapTomorrow
         * @description «Demain» (steering read 2026-10-24): the threads the finished day offers
         *     for the season's next day, the plan's own first. ``picked`` is the learner's
         *     pick once made (``POST /daily-journeys/{id}/tomorrow``), else ``None``.
         */
        RecapTomorrow: {
            /** Options */
            options: components["schemas"]["RecapTomorrowOption"][];
            /** Picked */
            picked: string | null;
        };
        /**
         * RecapTomorrowOption
         * @description One thread the season's next day may follow, in short French.
         */
        RecapTomorrowOption: {
            /** Label Fr */
            label_fr: string;
            /**
             * Planned
             * @default false
             */
            planned: boolean;
            /** Premise Id */
            premise_id: string;
        };
        /**
         * RecapWord
         * @description One vocabulary target the day actually practised (not a "not yet").
         */
        RecapWord: {
            evidence_kind: components["schemas"]["EvidenceKind"];
            /** Id */
            id: string;
            /** Label Fr */
            label_fr: string;
            /** Label Native */
            label_native: string | null;
        };
        /**
         * RefreshTokenRequest
         * @description Request body for rotating an access/refresh token pair.
         */
        RefreshTokenRequest: {
            /** Refresh Token */
            refresh_token: string;
        };
        /**
         * RehearsalCapView
         * @description The weekly bound, as the learner sees it.
         */
        RehearsalCapView: {
            /** Limit */
            limit: number;
            /** Next Slot At */
            next_slot_at?: string | null;
            /** Remaining */
            remaining: number;
            /** Used */
            used: number;
        };
        /**
         * RehearsalEnvelope
         * @description One shape for every rehearsal route.
         */
        RehearsalEnvelope: {
            cap: components["schemas"]["RehearsalCapView"];
            /** Debrief Due */
            debrief_due?: {
                [key: string]: unknown;
            } | null;
            /**
             * Max Turns
             * @default 6
             */
            max_turns?: number;
            /**
             * Min Turns
             * @default 3
             */
            min_turns?: number;
            /** Rehearsal */
            rehearsal?: {
                [key: string]: unknown;
            } | null;
            /**
             * Version
             * @default rehearsal-v1
             */
            version?: string;
        };
        /** RelectureAnswerRequest */
        RelectureAnswerRequest: {
            /** Answer Fr */
            answer_fr: string;
            /**
             * Mode
             * @default text
             * @enum {string}
             */
            mode?: "text" | "voice";
        };
        /** RelectureOffer */
        RelectureOffer: {
            /** Closed At */
            closed_at?: string | null;
            /** Dossier Title Fr */
            dossier_title_fr: string;
            /**
             * Kind
             * @enum {string}
             */
            kind: "question" | "headline" | "caption";
            /** Place Label Fr */
            place_label_fr: string;
            /** Plate Url */
            plate_url?: string | null;
            /** Prompt Fr */
            prompt_fr: string;
            /** Session Id */
            session_id: string;
            /** Week */
            week: string;
        };
        /** RelectureOfferView */
        RelectureOfferView: {
            offer?: components["schemas"]["RelectureOffer"] | null;
        };
        /** RelecturePair */
        RelecturePair: {
            /** Asked At */
            asked_at: string;
            now: components["schemas"]["RelectureSide"];
            offer: components["schemas"]["RelectureOffer"];
            /** Romy Line Fr */
            romy_line_fr: string;
            /** Session Id */
            session_id: string;
            then: components["schemas"]["RelectureSide"];
        };
        /** RelectureSide */
        RelectureSide: {
            /** Label Fr */
            label_fr: string;
            /**
             * Spans
             * @default []
             */
            spans?: components["schemas"]["RelectureSpan"][];
            /** Text Fr */
            text_fr: string;
        };
        /** RelectureSpan */
        RelectureSpan: {
            /** End */
            end: number;
            /**
             * Flag
             * @enum {string}
             */
            flag: "register" | "grammar";
            /** Start */
            start: number;
        };
        /** ReleveClaim */
        ReleveClaim: {
            /** Attributed To */
            attributed_to?: string | null;
            /** Fr */
            fr: string;
            /** Id */
            id: string;
            /** Kind */
            kind: string;
            /** Quote */
            quote: string;
            source: components["schemas"]["ReleveSource"];
        };
        /** ReleveEntry */
        ReleveEntry: {
            /**
             * Caption By Learner
             * @default false
             */
            caption_by_learner?: boolean;
            /** Caption Fr */
            caption_fr?: string | null;
            /** Claims */
            claims: components["schemas"]["ReleveClaim"][];
            /** Closed At */
            closed_at: string | null;
            /** Headline Fr */
            headline_fr?: string | null;
            made?: components["schemas"]["ReleveMade"] | null;
            /** Period */
            period: string;
            /** Period Label */
            period_label: string;
            /** Picture Url */
            picture_url?: string | null;
            /**
             * Second
             * @default false
             */
            second?: boolean;
            /** Session Id */
            session_id: string;
            /** Sources */
            sources: components["schemas"]["ReleveSource"][];
            /** Title Fr */
            title_fr: string;
            /** Words */
            words: components["schemas"]["ReleveWord"][];
        };
        /** ReleveMade */
        ReleveMade: {
            /** Kind */
            kind: string;
            /** Text Fr */
            text_fr: string;
        };
        /** ReleveSource */
        ReleveSource: {
            /** Id */
            id: string;
            /** Name */
            name: string;
            /** Published At */
            published_at: string;
            /** Url */
            url: string;
        };
        /** ReleveView */
        ReleveView: {
            /** Entries */
            entries: components["schemas"]["ReleveEntry"][];
        };
        /** ReleveWord */
        ReleveWord: {
            /** Claim Id */
            claim_id: string;
            /** Fr */
            fr: string;
            /** Gloss */
            gloss: string;
            /**
             * Used
             * @default false
             */
            used?: boolean;
        };
        /** ResolutionPrompt */
        ResolutionPrompt: {
            /** Chapter Recap Fr */
            chapter_recap_fr: string | null;
            /** Character Line Fr */
            character_line_fr: string;
            /** Image Url */
            image_url: string | null;
            /**
             * Narrated
             * @default false
             */
            narrated: boolean;
            /** Outcome Key */
            outcome_key: string;
            /** Register Note Fr */
            register_note_fr: string | null;
            /** Register Reason Native */
            register_reason_native: string | null;
            /**
             * Story Pending
             * @default false
             */
            story_pending: boolean;
            /** Summary Native */
            summary_native: string;
        };
        /** ResolutionStep */
        ResolutionStep: {
            /**
             * Act
             * @default 1
             */
            act: number;
            /** Assistance Used */
            assistance_used: components["schemas"]["AssistanceLevel"][];
            /** Estimated Seconds */
            estimated_seconds: number;
            /** Id */
            id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "resolution";
            /** Ordinal */
            ordinal: number;
            prompt: components["schemas"]["ResolutionPrompt"];
            status: components["schemas"]["StepStatus"];
        };
        /**
         * RespondChoice
         * @description WP-113 «Le choix»: one card the learner can tap to answer the question.
         */
        RespondChoice: {
            /** Id */
            id: string;
            /** Label Fr */
            label_fr: string;
            /** Label Native */
            label_native: string | null;
        };
        /**
         * RespondLetter
         * @description WP-66 «jour de lettre»: the letter the learner is answering.
         *
         *     Public by construction — it is what the learner reads — and deliberately
         *     flat strings rather than a mission model: WP-64 owns the Courrier and this
         *     contract must not depend on its internals. ``None`` on every other shape.
         */
        RespondLetter: {
            /** Body Fr */
            body_fr: string;
            /** Correspondent Id */
            correspondent_id: string;
            /** Correspondent Name */
            correspondent_name: string;
            /** Mission Id */
            mission_id: string;
            /** Objective Native */
            objective_native: string;
            /** Subject Fr */
            subject_fr: string;
        };
        /** RespondPrompt */
        RespondPrompt: {
            /** Character Id */
            character_id: string;
            /** Character Line Audio Url */
            character_line_audio_url: string | null;
            /** Character Line Fr */
            character_line_fr: string;
            /** Character Name */
            character_name: string;
            /** Choices */
            choices: components["schemas"]["RespondChoice"][];
            /** Help Available */
            help_available: components["schemas"]["HelpKind"][];
            /** Input Modes */
            input_modes: components["schemas"]["InputMode"][];
            letter: components["schemas"]["RespondLetter"] | null;
            /** Max Turns */
            max_turns: number;
            /** Objective Native */
            objective_native: string;
            /** Repair Allowed */
            repair_allowed: boolean;
            /**
             * Spoken Reply
             * @default false
             */
            spoken_reply: boolean;
            /** Targets */
            targets: components["schemas"]["TargetRef"][];
            /** Thread */
            thread: components["schemas"]["ThreadExchange"][];
            /** Turn Index */
            turn_index: number;
        };
        /** RespondRequest */
        RespondRequest: {
            /**
             * Answer
             * @default
             */
            answer?: string;
            /** Turn Index */
            turn_index: number;
        };
        /** RespondStep */
        RespondStep: {
            /**
             * Act
             * @default 1
             */
            act: number;
            /** Assistance Used */
            assistance_used: components["schemas"]["AssistanceLevel"][];
            /** Estimated Seconds */
            estimated_seconds: number;
            /** Id */
            id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "respond";
            /** Ordinal */
            ordinal: number;
            prompt: components["schemas"]["RespondPrompt"];
            status: components["schemas"]["StepStatus"];
        };
        /** RetryHint */
        RetryHint: {
            /** After Seconds */
            after_seconds: number;
            /** Allowed */
            allowed: boolean;
        };
        /**
         * ReviewRequest
         * @description Payload for submitting a review.
         */
        ReviewRequest: {
            /**
             * Rating
             * @description FSRS rating from 0 (Again) to 3 (Easy)
             */
            rating: number;
            /** Response Time Ms */
            response_time_ms?: number | null;
            /** Word Id */
            word_id: number;
        };
        /**
         * ReviewResponse
         * @description Response after scheduling a review.
         */
        ReviewResponse: {
            /** Difficulty */
            difficulty: number;
            /**
             * Next Review
             * Format: date-time
             */
            next_review: string;
            /** Scheduled Days */
            scheduled_days: number;
            /** Stability */
            stability: number;
            /** State */
            state: string;
            /** Word Id */
            word_id: number;
        };
        /** RuleCardContrast */
        RuleCardContrast: {
            /** Right */
            right: string;
            /** Why */
            why?: {
                [key: string]: string;
            } | null;
            /** Wrong */
            wrong: string;
        };
        /** RuleCardExample */
        RuleCardExample: {
            /** Fr */
            fr: string;
            /** Tr */
            tr?: {
                [key: string]: string;
            } | null;
        };
        /**
         * RuleCardLink
         * @description A partner unit to compare with, by id, with its note and (when known) titles.
         */
        RuleCardLink: {
            /** Id */
            id: string;
            /** Note */
            note?: {
                [key: string]: string;
            } | null;
            /** Title */
            title?: {
                [key: string]: string;
            } | null;
        };
        /** RuleCardPattern */
        RuleCardPattern: {
            /**
             * Kind
             * @enum {string}
             */
            kind: "rows" | "table";
            /** Note */
            note?: {
                [key: string]: string;
            } | null;
            /** Rows */
            rows?: components["schemas"]["RuleCardRow"][];
            /** Verb */
            verb?: string | null;
        };
        /**
         * RuleCardPayload
         * @description The card, every authored language at once; the client picks the learner's.
         */
        RuleCardPayload: {
            contrast?: components["schemas"]["RuleCardContrast"] | null;
            /** Contrast With */
            contrast_with?: components["schemas"]["RuleCardLink"][] | null;
            example: components["schemas"]["RuleCardExample"];
            /** Examples */
            examples?: components["schemas"]["RuleCardExample"][] | null;
            /** From Scene */
            from_scene?: boolean | null;
            /** How */
            how?: {
                [key: string]: string;
            } | null;
            /** Keeps Speaker */
            keeps_speaker?: boolean | null;
            /** More */
            more?: {
                [key: string]: string;
            } | null;
            pattern?: components["schemas"]["RuleCardPattern"] | null;
            /** Rule */
            rule: {
                [key: string]: string;
            };
            /** Speaker */
            speaker?: string | null;
            /** Traps */
            traps?: components["schemas"]["RuleCardTrap"][] | null;
            /** Unvoiced */
            unvoiced?: boolean | null;
        };
        /** RuleCardRow */
        RuleCardRow: {
            /** Fr */
            fr: string;
            /** Label */
            label?: string | null;
            /** P */
            p?: string | null;
            /** Shape */
            shape?: string | null;
        };
        /**
         * RuleCardTrap
         * @description A real learner mistake, its fix and why (content program 2026-10-03).
         */
        RuleCardTrap: {
            /** Right */
            right: string;
            /** Why */
            why?: {
                [key: string]: string;
            } | null;
            /** Wrong */
            wrong: string;
        };
        /**
         * RulePrompt
         * @description WP-L4 «Règle»: the day's new grammar unit as its WP-L10 rule card.
         *
         *     What the learner reads, so it carries no answer key. The step is advanced,
         *     not answered; advancing it introduces the unit.
         */
        RulePrompt: {
            /** Concept Id */
            concept_id: number;
            /**
             * Review
             * @default false
             */
            review: boolean;
            rule_card: components["schemas"]["RuleCardPayload"];
            /** Scene Example Fr */
            scene_example_fr: string | null;
            /** Scene Example Speaker */
            scene_example_speaker: string | null;
            /**
             * Title Fr
             * @default
             */
            title_fr: string;
            /**
             * Title Native
             * @default
             */
            title_native: string;
        };
        /** RuleStep */
        RuleStep: {
            /**
             * Act
             * @default 1
             */
            act: number;
            /** Assistance Used */
            assistance_used: components["schemas"]["AssistanceLevel"][];
            /** Estimated Seconds */
            estimated_seconds: number;
            /** Id */
            id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "rule";
            /** Ordinal */
            ordinal: number;
            prompt: components["schemas"]["RulePrompt"];
            status: components["schemas"]["StepStatus"];
        };
        /**
         * RvAffiche
         * @description ``REVUE_QUARTIER_AFFICHE_ENABLED``: today's edition as the Quartier's Morris column
         *     shows it — the story's headline (our French: the lead desk's headline, else the dossier
         *     title) and whether this period's Papier is filed (the poster's «lu»).
         */
        RvAffiche: {
            /** Done */
            done: boolean;
            /** Dossier Id */
            dossier_id: string;
            /** Headline Fr */
            headline_fr: string;
        };
        /** RvAngle */
        RvAngle: {
            /** Fr */
            fr: string;
            /** Id */
            id: string;
            /**
             * Purpose
             * @enum {string}
             */
            purpose: "understand_change" | "explain_disagreement" | "choose_angle" | "prepare_dispatch";
        };
        /** RvAngleRef */
        RvAngleRef: {
            /** Fr */
            fr: string;
            /** Id */
            id: string;
        };
        /** RvBudget */
        RvBudget: {
            /** Minutes */
            minutes: number;
            /** Turns */
            turns: number;
        };
        /**
         * RvCaptionMake
         * @description «La légende»: ``option_id`` for the choice, ``text_fr`` for the written caption.
         */
        RvCaptionMake: {
            /**
             * Action
             * @constant
             */
            action: "caption";
            /**
             * Kind
             * @constant
             */
            kind: "caption";
            /** Option Id */
            option_id?: string | null;
            /** Text Fr */
            text_fr?: string | null;
        };
        /**
         * RvCaptionOffer
         * @description WP-119 §8.4 «La légende»: the caption under the story's picture. Every band writes it, at
         *     most ``max_words`` words, with the picture's words as chips (2026-10-23). ``options``: at
         *     A1–A2, after a refused try, three captions to choose from instead (one says what the
         *     picture shows); empty before. ``choice`` is no longer offered first.
         */
        RvCaptionOffer: {
            /**
             * Format
             * @enum {string}
             */
            format: "choice" | "write";
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "caption";
            /**
             * Max Words
             * @default 16
             */
            max_words?: number;
            /** Options */
            options?: components["schemas"]["RvCaptionOption"][];
            /** Picture Url */
            picture_url: string;
            /** Words */
            words?: components["schemas"]["RvGloss"][];
        };
        /** RvCaptionOption */
        RvCaptionOption: {
            /** Id */
            id: string;
            /** Text Fr */
            text_fr: string;
        };
        /**
         * RvCaptionResult
         * @description The caption filed under the picture. ``choice``: ``correct`` and ``answer_id`` (a wrong pick
         *     files the caption the picture shows, uncredited, like the headline); ``write``: graded by the
         *     rubric, refused (``accepted`` false, nothing filed) when a claim contradicts it.
         */
        RvCaptionResult: {
            /** Accepted */
            accepted: boolean;
            /** Answer Id */
            answer_id?: string | null;
            /** Correct */
            correct?: boolean | null;
            evidence?: components["schemas"]["RvEvidence"] | null;
            /**
             * Format
             * @enum {string}
             */
            format: "choice" | "write";
            /**
             * Kind
             * @default caption
             * @constant
             */
            kind?: "caption";
            line?: components["schemas"]["RvLineItem"] | null;
            made?: components["schemas"]["RvMade"] | null;
            /** Options */
            options?: components["schemas"]["RvCaptionOption"][];
        };
        /**
         * RvCardAssignment
         * @description The assignment a story is dealt for this learner («La photo»…): the chooser names it.
         */
        RvCardAssignment: {
            /** Key */
            key: string;
            /** Name Fr */
            name_fr: string;
        };
        /** RvCarteDePresse */
        RvCarteDePresse: {
            /** Pieces */
            pieces: number;
            /** Rubriques */
            rubriques: components["schemas"]["RvCarteRubrique"][];
            /** Since */
            since?: string | null;
        };
        /** RvCarteRubrique */
        RvCarteRubrique: {
            /** First On */
            first_on?: string | null;
            /** Pieces */
            pieces: number;
            /**
             * Rubrique
             * @enum {string}
             */
            rubrique: "opinion" | "fil" | "titre" | "intox" | "photo" | "micro";
        };
        /** RvClaim */
        RvClaim: {
            /** Attributed To */
            attributed_to?: string | null;
            /** Fr */
            fr: string;
            /** Id */
            id: string;
            /**
             * Kind
             * @enum {string}
             */
            kind: "fact" | "interpretation" | "forecast";
            /** Quote */
            quote: string;
            source: components["schemas"]["RvSource"];
        };
        /** RvClaimsItem */
        RvClaimsItem: {
            /** At */
            at: string;
            /** Claims */
            claims: components["schemas"]["RvClaim"][];
            /** Id */
            id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "claims";
            /** Seq */
            seq: number;
        };
        /** RvClosedWord */
        RvClosedWord: {
            /** Claim Id */
            claim_id?: string | null;
            /** Fr */
            fr: string;
            /** Gloss */
            gloss: string;
            /** Outcome */
            outcome?: ("correct" | "incorrect" | "unscored") | null;
            /** Used */
            used: boolean;
        };
        /** RvCloseResult */
        RvCloseResult: {
            closing: components["schemas"]["RvClosing"];
            session: components["schemas"]["RvSessionView"];
        };
        /** RvClosing */
        RvClosing: {
            /**
             * Colophon Fr
             * @default La suite la semaine prochaine.
             * @enum {string}
             */
            colophon_fr?: "La suite la semaine prochaine." | "La suite demain.";
            comptoir_page?: components["schemas"]["RvComptoirPage"] | null;
            dispatch: components["schemas"]["RvDispatch"];
            fil_page?: components["schemas"]["RvFilPage"] | null;
            intox_page?: components["schemas"]["RvIntoxPage"] | null;
            kept: components["schemas"]["RvKept"];
            micro_page?: components["schemas"]["RvMicroPage"] | null;
            photo_page?: components["schemas"]["RvPhotoPage"] | null;
            /** Question Kept Fr */
            question_kept_fr?: string | null;
            /** Romy Line Fr */
            romy_line_fr: string;
            titre_page?: components["schemas"]["RvTitrePage"] | null;
            vignette?: components["schemas"]["VignetteView"] | null;
        };
        /** RvComptoirCast */
        RvComptoirCast: {
            /** Id */
            id: string;
            /** Name Fr */
            name_fr: string;
            /** Reaction */
            reaction?: ("agree" | "disagree") | null;
            /** Role Fr */
            role_fr: string;
            /**
             * Stance
             * @enum {string}
             */
            stance: "pour" | "contre" | "nuance";
            take: components["schemas"]["RvComptoirText"];
        };
        /** RvComptoirComeback */
        RvComptoirComeback: {
            /** Index */
            index?: number | null;
            last_word: components["schemas"]["RvComptoirText"];
            /** Text Fr */
            text_fr: string;
        };
        /** RvComptoirFix */
        RvComptoirFix: {
            /** Answer Fr */
            answer_fr: string;
            caught: components["schemas"]["RvComptoirText"];
            claim?: components["schemas"]["RvClaim"] | null;
            /** Correct */
            correct: boolean;
            /** Line Fr */
            line_fr: string;
            /** Right Fr */
            right_fr: string;
            /** Wrong Fr */
            wrong_fr: string;
        };
        /**
         * RvComptoirIntox
         * @description Step 3. Who lied (``by``), the true value and the distractor are absent until the
         *     learner named the liar or used their two tries.
         */
        RvComptoirIntox: {
            ask?: components["schemas"]["RvComptoirText"] | null;
            /** By */
            by?: string | null;
            fix?: components["schemas"]["RvComptoirFix"] | null;
            /** Found */
            found?: boolean | null;
            hint_claim?: components["schemas"]["RvClaim"] | null;
            /** Options */
            options?: string[];
            /** Quotes */
            quotes: components["schemas"]["RvComptoirQuote"][];
            /** Resolved */
            resolved: boolean;
            /** Tries */
            tries: string[];
        };
        /**
         * RvComptoirKit
         * @description Step 4's material: A1 tiles, A2 frame and word bank, B1+ free text.
         */
        RvComptoirKit: {
            /** Bank */
            bank: components["schemas"]["RvComptoirText"][];
            /** Frames */
            frames: {
                [key: string]: components["schemas"]["RvComptoirText"];
            };
            /**
             * Input
             * @enum {string}
             */
            input: "tiles" | "frame" | "free";
            /** Opponents */
            opponents: {
                [key: string]: string;
            };
            phrase: components["schemas"]["RvComptoirText"];
            /** Reasons */
            reasons: {
                [key: string]: components["schemas"]["RvComptoirText"][];
            };
        };
        /**
         * RvComptoirMark
         * @description One of Romy's proof marks: the learner's words to look at again (``span_fr``, at
         *     ``start`` in ``draft_fr``) and what kind of slip it is; never the corrected words.
         */
        RvComptoirMark: {
            /** Concept Id */
            concept_id?: string | null;
            /** Concept Name */
            concept_name?: string | null;
            /** Is Day Rule */
            is_day_rule?: boolean | null;
            /** Is Recent Rule */
            is_recent_rule?: boolean | null;
            /**
             * Kind
             * @enum {string}
             */
            kind: "accord" | "conjugaison" | "genre" | "orthographe" | "mot" | "ordre" | "manque";
            /** Span Fr */
            span_fr: string;
            /**
             * Start
             * @default 0
             */
            start?: number;
            /** Why */
            why?: string | null;
        };
        /**
         * RvComptoirNote
         * @description «Le pourquoi», once the opinion is settled: one of Romy's marks with its rule in full
         *     (``why``, the learner's mother tongue; it may show the corrected form now), the same
         *     pattern in today's story (``example_fr``, found by the app, never written by the model)
         *     and the grammar rule La Forge brings back (``rule_id``, the Correcteur's rule names).
         */
        RvComptoirNote: {
            /** Concept Id */
            concept_id?: string | null;
            /** Concept Name */
            concept_name?: string | null;
            /** Example Fr */
            example_fr?: string | null;
            /** Is Day Rule */
            is_day_rule?: boolean | null;
            /** Is Recent Rule */
            is_recent_rule?: boolean | null;
            /**
             * Kind
             * @enum {string}
             */
            kind: "accord" | "conjugaison" | "genre" | "orthographe" | "mot" | "ordre" | "manque";
            /** Rule Id */
            rule_id?: string | null;
            /** Span Fr */
            span_fr: string;
            /** Why */
            why?: string | null;
        };
        /** RvComptoirOpinion */
        RvComptoirOpinion: {
            comeback?: components["schemas"]["RvComptoirComeback"] | null;
            /** Comebacks */
            comebacks: components["schemas"]["RvComptoirText"][];
            /** Draft Fr */
            draft_fr: string;
            /** Learner Fr */
            learner_fr: string;
            /** Marks */
            marks?: components["schemas"]["RvComptoirMark"][];
            /**
             * Max Tries
             * @default 2
             */
            max_tries?: number;
            /** Notes */
            notes?: components["schemas"]["RvComptoirNote"][];
            /** Printed Fr */
            printed_fr?: string | null;
            /**
             * Proof
             * @enum {string}
             */
            proof: "clean" | "marked" | "fixed" | "corrected" | "as_written";
            reply?: components["schemas"]["RvComptoirReply"] | null;
            /**
             * Stance
             * @enum {string}
             */
            stance: "pour" | "contre" | "nuance";
            /**
             * Tries
             * @default 0
             */
            tries?: number;
        };
        /**
         * RvComptoirPage
         * @description «La page»: Romy's vox pop, the learner's quote printed with the regulars'.
         */
        RvComptoirPage: {
            /** Dateline Fr */
            dateline_fr: string;
            intox?: components["schemas"]["RvComptoirPageIntox"] | null;
            mine: components["schemas"]["RvComptoirQuote"];
            /** Phrase Fr */
            phrase_fr: string;
            /** Proof */
            proof?: ("clean" | "marked" | "fixed" | "corrected" | "as_written") | null;
            /** Question Fr */
            question_fr: string;
            /** Quotes */
            quotes: components["schemas"]["RvComptoirQuote"][];
            /** Standfirst Fr */
            standfirst_fr: string;
            votes: components["schemas"]["RvComptoirVotes"];
            /** Words */
            words: string[];
        };
        /** RvComptoirPageIntox */
        RvComptoirPageIntox: {
            /** By */
            by: string;
            /** Name Fr */
            name_fr: string;
            /** Right Fr */
            right_fr: string;
            /** Source Name */
            source_name: string;
            /** Wrong Fr */
            wrong_fr: string;
        };
        /** RvComptoirQuote */
        RvComptoirQuote: {
            /** Cast Id */
            cast_id: string;
            /** Name Fr */
            name_fr: string;
            /** Quote Fr */
            quote_fr: string;
            /** Role Fr */
            role_fr: string;
            /**
             * Stance
             * @enum {string}
             */
            stance: "pour" | "contre" | "nuance";
        };
        /** RvComptoirRead */
        RvComptoirRead: {
            /** Dateline Fr */
            dateline_fr: string;
            lead: components["schemas"]["RvComptoirText"];
            /** Sources */
            sources: components["schemas"]["RvSource"][];
        };
        /** RvComptoirReply */
        RvComptoirReply: {
            /** By */
            by: string;
            line: components["schemas"]["RvComptoirText"];
            /** Name Fr */
            name_fr: string;
        };
        /** RvComptoirRequest */
        RvComptoirRequest: {
            /**
             * Act
             * @enum {string}
             */
            act: "vote" | "react" | "intox_who" | "intox_fix" | "opinion" | "opinion_fix" | "comeback";
            /** Guest Id */
            guest_id?: string | null;
            /** Index */
            index?: number | null;
            /**
             * Mode
             * @default text
             * @enum {string}
             */
            mode?: "text" | "voice";
            /** Reason Index */
            reason_index?: number | null;
            /** Text */
            text?: string | null;
            /** Value */
            value?: string | null;
        };
        /** RvComptoirResult */
        RvComptoirResult: {
            /** Error Fr */
            error_fr?: string | null;
            session: components["schemas"]["RvSessionView"];
        };
        /**
         * RvComptoirText
         * @description A line and its translation in the learner's gloss language (``None`` for French).
         */
        RvComptoirText: {
            /** Fr */
            fr: string;
            /** Tr */
            tr?: string | null;
        };
        /** RvComptoirView */
        RvComptoirView: {
            /**
             * Band
             * @enum {string}
             */
            band: "a1" | "a2" | "b1";
            /** Cast */
            cast: components["schemas"]["RvComptoirCast"][];
            /** Has Intox */
            has_intox: boolean;
            intox?: components["schemas"]["RvComptoirIntox"] | null;
            kit?: components["schemas"]["RvComptoirKit"] | null;
            opinion?: components["schemas"]["RvComptoirOpinion"] | null;
            question: components["schemas"]["RvComptoirText"];
            read: components["schemas"]["RvComptoirRead"];
            /**
             * Step
             * @enum {string}
             */
            step: "read" | "takes" | "intox" | "opinion" | "page";
            /** Steps */
            steps: ("read" | "takes" | "intox" | "opinion" | "page")[];
            /** Vote */
            vote?: ("pour" | "contre" | "nuance") | null;
        };
        /** RvComptoirVotes */
        RvComptoirVotes: {
            /** Contre */
            contre: number;
            /** Nuance */
            nuance: number;
            /** Pour */
            pour: number;
        };
        /** RvDispatch */
        RvDispatch: {
            /** Body Fr */
            body_fr: string[];
            /** Byline Fr */
            byline_fr: string;
            /**
             * Caption By Learner
             * @default false
             */
            caption_by_learner?: boolean;
            /** Caption Fr */
            caption_fr?: string | null;
            /** Contribution */
            contribution: [
                number,
                number
            ][];
            /** Headline Fr */
            headline_fr: string;
            /** Kicker Fr */
            kicker_fr: string;
            /** Picture Url */
            picture_url?: string | null;
            /** Sources */
            sources: components["schemas"]["RvSource"][];
        };
        /** RvDossierView */
        RvDossierView: {
            /** Evergreen */
            evergreen: boolean;
            /** Id */
            id: string;
            /** Sources */
            sources: components["schemas"]["RvSource"][];
            /** Summary Fr */
            summary_fr: string;
            /** Title Fr */
            title_fr: string;
            /**
             * Topic
             * @enum {string}
             */
            topic: "food" | "culture" | "city" | "sport" | "nature" | "work" | "politics";
        };
        /** RvEvidence */
        RvEvidence: {
            /** Capability Known */
            capability_known: boolean;
            /**
             * Fact Fit
             * @default not_applicable
             * @enum {string}
             */
            fact_fit?: "supported" | "unsupported" | "contradicted" | "not_applicable";
            /** Grader */
            grader: string;
            /**
             * Outcome
             * @enum {string}
             */
            outcome: "correct" | "incorrect" | "unscored";
            /**
             * Pending
             * @default false
             */
            pending?: boolean;
            /**
             * Register Note
             * @default ok
             * @enum {string}
             */
            register_note?: "ok" | "vous_to_tu" | "tu_to_vous";
            /** Words */
            words?: components["schemas"]["RvWordEvidence"][];
        };
        /**
         * RvFilConnector
         * @description A sequence word. ``tr`` (its gloss) and ``role`` only once the words step is resolved.
         */
        RvFilConnector: {
            /** Fr */
            fr: string;
            /** Id */
            id: string;
            /** Role */
            role?: ("first" | "middle" | "last") | null;
            /** Tr */
            tr?: string | null;
        };
        /** RvFiled */
        RvFiled: {
            /** Closed At */
            closed_at: string;
            dispatch?: components["schemas"]["RvDispatch"] | null;
            /** Dossier Id */
            dossier_id: string;
            made?: components["schemas"]["RvMade"] | null;
            /** Session Id */
            session_id: string;
            /** Title Fr */
            title_fr: string;
        };
        /**
         * RvFilError
         * @description Why an act was not recorded, for the copy in the learner's language: ``code`` and the
         *     strips or words it is about.
         */
        RvFilError: {
            /** After Key */
            after_key?: string | null;
            /** Code */
            code: string;
            /** Count */
            count?: number | null;
            /** Key */
            key?: string | null;
        };
        /**
         * RvFilHint
         * @description After a wrong order: the first strip out of place (``key``) happens after ``after_key``.
         */
        RvFilHint: {
            /** After Key */
            after_key: string;
            /** Key */
            key: string;
        };
        /**
         * RvFilMiss
         * @description A sequence word put where it does not fit: what it means and where it goes.
         */
        RvFilMiss: {
            /** Fr */
            fr: string;
            /** Id */
            id: string;
            /**
             * Needs
             * @enum {string}
             */
            needs: "first" | "middle" | "last";
            /** Position */
            position: number;
            /**
             * Role
             * @enum {string}
             */
            role: "first" | "middle" | "last";
            /** Tr */
            tr?: string | null;
        };
        /**
         * RvFilOrder
         * @description Step 2. ``strips`` in the order they were shown; ``solution`` (the keys in true order)
         *     only once the order is resolved (right, or two tries used).
         */
        RvFilOrder: {
            /** Correct */
            correct?: boolean | null;
            hint?: components["schemas"]["RvFilHint"] | null;
            /**
             * Max Tries
             * @default 2
             */
            max_tries?: number;
            /** Placed */
            placed?: string[];
            /**
             * Resolved
             * @default false
             */
            resolved?: boolean;
            /** Solution */
            solution?: string[];
            /** Strips */
            strips: components["schemas"]["RvFilStrip"][];
            /**
             * Tries
             * @default 0
             */
            tries?: number;
        };
        /**
         * RvFilPage
         * @description «La page»: the wire printed in order, the learner's telling under their name.
         */
        RvFilPage: {
            /** Dateline Fr */
            dateline_fr: string;
            /** Mine Fr */
            mine_fr: string;
            /** Phrase Fr */
            phrase_fr: string;
            /** Proof */
            proof?: ("clean" | "marked" | "fixed" | "corrected" | "as_written") | null;
            /** Strips */
            strips: components["schemas"]["RvFilPageStrip"][];
            /** Title Fr */
            title_fr: string;
            /** Words */
            words: string[];
        };
        /** RvFilPageStrip */
        RvFilPageStrip: {
            /** Connector Fr */
            connector_fr: string;
            /** Text Fr */
            text_fr: string;
        };
        /** RvFilRequest */
        RvFilRequest: {
            /**
             * Act
             * @enum {string}
             */
            act: "open" | "order" | "words" | "tell" | "tell_fix";
            /**
             * Mode
             * @default text
             * @enum {string}
             */
            mode?: "text" | "voice";
            /** Order */
            order?: string[] | null;
            /** Parts */
            parts?: string[] | null;
            /** Picks */
            picks?: string[] | null;
            /** Text */
            text?: string | null;
            /** Texts */
            texts?: string[] | null;
            /** Value */
            value?: string | null;
        };
        /** RvFilResult */
        RvFilResult: {
            error?: components["schemas"]["RvFilError"] | null;
            session: components["schemas"]["RvSessionView"];
        };
        /**
         * RvFilStrip
         * @description A dispatch of the wire at the learner's band. ``key`` is the session's own letter for
         *     it (``a``–``d`` in the order it was shown): it says nothing of the true order.
         */
        RvFilStrip: {
            /** Key */
            key: string;
            label?: components["schemas"]["RvComptoirText"] | null;
            text: components["schemas"]["RvComptoirText"];
        };
        /**
         * RvFilTell
         * @description Step 4. A1 builds two sentences from a sequence word and an event tile each (no model
         *     call); A2 completes the two ``frames``; B1+ write freely with ``min_connectors`` of the
         *     sequence words. From A2 Romy marks, the learner fixes (as at the counter).
         */
        RvFilTell: {
            /** Connectors */
            connectors?: components["schemas"]["RvFilConnector"][];
            /** Draft Fr */
            draft_fr?: string | null;
            /** Frames */
            frames?: components["schemas"]["RvComptoirText"][];
            /**
             * Input
             * @enum {string}
             */
            input: "tiles" | "frames" | "free";
            /** Learner Fr */
            learner_fr?: string | null;
            /** Marks */
            marks?: components["schemas"]["RvComptoirMark"][];
            /**
             * Max Tries
             * @default 2
             */
            max_tries?: number;
            /**
             * Min Connectors
             * @default 0
             */
            min_connectors?: number;
            /**
             * Min Words
             * @default 0
             */
            min_words?: number;
            /** Notes */
            notes?: components["schemas"]["RvComptoirNote"][];
            phrase: components["schemas"]["RvComptoirText"];
            /** Printed Fr */
            printed_fr?: string | null;
            /** Proof */
            proof?: ("clean" | "marked" | "fixed" | "corrected" | "as_written") | null;
            /** Tiles */
            tiles?: components["schemas"]["RvFilTile"][];
            /**
             * Tries
             * @default 0
             */
            tries?: number;
        };
        /** RvFilTile */
        RvFilTile: {
            /** Key */
            key: string;
            text: components["schemas"]["RvComptoirText"];
        };
        /** RvFilView */
        RvFilView: {
            /**
             * Band
             * @enum {string}
             */
            band: "a1" | "a2" | "b1";
            order?: components["schemas"]["RvFilOrder"] | null;
            read: components["schemas"]["RvComptoirRead"];
            /**
             * Step
             * @enum {string}
             */
            step: "read" | "order" | "words" | "tell" | "page";
            /** Steps */
            steps: ("read" | "order" | "words" | "tell" | "page")[];
            tell?: components["schemas"]["RvFilTell"] | null;
            /** Title Fr */
            title_fr: string;
            words?: components["schemas"]["RvFilWords"] | null;
        };
        /**
         * RvFilWords
         * @description Step 3. ``place``: A1 puts its four words on the four strips; ``choose``: from A2 each
         *     strip offers three (``options``), one per role.
         */
        RvFilWords: {
            /** Connectors */
            connectors: components["schemas"]["RvFilConnector"][];
            /** Correct */
            correct?: boolean | null;
            /**
             * Input
             * @enum {string}
             */
            input: "place" | "choose";
            /**
             * Max Tries
             * @default 2
             */
            max_tries?: number;
            /** Misses */
            misses?: components["schemas"]["RvFilMiss"][];
            /** Options */
            options?: string[][];
            /** Picked */
            picked?: string[];
            /**
             * Resolved
             * @default false
             */
            resolved?: boolean;
            /** Solution */
            solution?: string[];
            /** Strips */
            strips: components["schemas"]["RvComptoirText"][];
            /**
             * Tries
             * @default 0
             */
            tries?: number;
        };
        /** RvGloss */
        RvGloss: {
            /** Claim Id */
            claim_id: string;
            /** Fr */
            fr: string;
            /** Gloss */
            gloss: string;
        };
        /**
         * RvGuestItem
         * @description Phase 2: a guest speaks (one guest per Papier).
         */
        RvGuestItem: {
            /** At */
            at: string;
            /** Cast Id */
            cast_id: string;
            /** Glosses */
            glosses?: components["schemas"]["RvGloss"][];
            /** Id */
            id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "guest";
            /**
             * Move
             * @enum {string}
             */
            move: "enter" | "follow_up" | "disagree" | "moved";
            /** Position */
            position?: ("for" | "against" | "moved") | null;
            /** Reason */
            reason?: ("model_down" | "knowledge_refused" | "budget" | "no_match") | null;
            /** Reason Fr */
            reason_fr?: string | null;
            /** Seq */
            seq: number;
            /** Text Fr */
            text_fr: string;
        };
        /** RvHeadlineChoiceOffer */
        RvHeadlineChoiceOffer: {
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "headline_choice";
            /** Options */
            options: components["schemas"]["RvHeadlineOption"][];
        };
        /** RvHeadlineEvidence */
        RvHeadlineEvidence: {
            /** Claim Id */
            claim_id: string;
            /** Quote */
            quote: string;
            source: components["schemas"]["RvSource"];
        };
        /** RvHeadlineOption */
        RvHeadlineOption: {
            /** Id */
            id: string;
            /** Text Fr */
            text_fr: string;
        };
        /** RvHeadlinePick */
        RvHeadlinePick: {
            /**
             * Action
             * @constant
             */
            action: "pick";
            /**
             * Kind
             * @constant
             */
            kind: "headline_choice";
            /** Option Id */
            option_id: string;
        };
        /** RvHeadlinePickResult */
        RvHeadlinePickResult: {
            /** Answer Id */
            answer_id: string;
            /** Correct */
            correct: boolean;
            evidence: components["schemas"]["RvHeadlineEvidence"];
            /**
             * Kind
             * @default headline_choice
             * @constant
             */
            kind?: "headline_choice";
            line?: components["schemas"]["RvLineItem"] | null;
            made: components["schemas"]["RvMade"];
        };
        /** RvHeadlineWrite */
        RvHeadlineWrite: {
            /**
             * Action
             * @constant
             */
            action: "write";
            /**
             * Kind
             * @constant
             */
            kind: "headline_write";
            /** Text Fr */
            text_fr: string;
        };
        /** RvHeadlineWriteOffer */
        RvHeadlineWriteOffer: {
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "headline_write";
            /** Max Words */
            max_words: number;
        };
        /** RvHeadlineWriteResult */
        RvHeadlineWriteResult: {
            /** Accepted */
            accepted: boolean;
            evidence: components["schemas"]["RvEvidence"];
            /**
             * Kind
             * @default headline_write
             * @constant
             */
            kind?: "headline_write";
            line?: components["schemas"]["RvLineItem"] | null;
            made?: components["schemas"]["RvMade"] | null;
        };
        /**
         * RvIntoxCard
         * @description One statement. Before it is answered only ``key`` and ``text``; after, the verdict,
         *     ``why`` and, on a false statement or a miss, the source ``quote``.
         */
        RvIntoxCard: {
            /** Answer */
            answer?: ("vrai" | "faux") | null;
            /** Correct */
            correct?: boolean | null;
            /** Key */
            key: string;
            quote?: components["schemas"]["RvRubriqueQuote"] | null;
            text: components["schemas"]["RvComptoirText"];
            /** True */
            true?: boolean | null;
            why?: components["schemas"]["RvComptoirText"] | null;
            /** Wrong Fr */
            wrong_fr?: string | null;
        };
        /** RvIntoxFix */
        RvIntoxFix: {
            /**
             * Input
             * @enum {string}
             */
            input: "pick" | "write";
            /** Items */
            items: components["schemas"]["RvIntoxFixItem"][];
            phrase: components["schemas"]["RvComptoirText"];
        };
        /**
         * RvIntoxFixItem
         * @description A false statement to make true. A1–A2 pick (``options``: the true value and another
         *     of the same kind from the claims, per-session order); B1+ rewrite it. ``right_fr`` and
         *     ``fixed`` only once resolved (right, or two tries).
         */
        RvIntoxFixItem: {
            /** Attempts */
            attempts?: string[];
            /** Correct */
            correct?: boolean | null;
            fixed?: components["schemas"]["RvComptoirText"] | null;
            /** Key */
            key: string;
            /**
             * Max Tries
             * @default 2
             */
            max_tries?: number;
            /** Options */
            options?: string[];
            quote: components["schemas"]["RvRubriqueQuote"];
            /**
             * Resolved
             * @default false
             */
            resolved?: boolean;
            /** Right Fr */
            right_fr?: string | null;
            text: components["schemas"]["RvComptoirText"];
            /**
             * Tries
             * @default 0
             */
            tries?: number;
            /** Wrong Fr */
            wrong_fr: string;
        };
        /**
         * RvIntoxPage
         * @description «La page»: the five statements as they should read, the score, the corrections.
         */
        RvIntoxPage: {
            /** Dateline Fr */
            dateline_fr: string;
            /** Fixed */
            fixed: number;
            /** Lines */
            lines: components["schemas"]["RvIntoxPageLine"][];
            /** Phrase Fr */
            phrase_fr: string;
            /** Score */
            score: number;
            /** Title Fr */
            title_fr: string;
            /** Total */
            total: number;
            /** Words */
            words: string[];
        };
        /** RvIntoxPageLine */
        RvIntoxPageLine: {
            /** Answered Right */
            answered_right: boolean;
            /** Fixed Right */
            fixed_right?: boolean | null;
            /** Learner Fr */
            learner_fr?: string | null;
            /** Text Fr */
            text_fr: string;
            /** Was False */
            was_false: boolean;
            /** Wrong Fr */
            wrong_fr?: string | null;
        };
        /**
         * RvIntoxRound
         * @description Step 2: five statements one at a time; ``current`` is the one to answer.
         */
        RvIntoxRound: {
            /**
             * Answered
             * @default 0
             */
            answered?: number;
            /** Cards */
            cards: components["schemas"]["RvIntoxCard"][];
            /** Current */
            current?: string | null;
            /**
             * Score
             * @default 0
             */
            score?: number;
            /**
             * Total
             * @default 5
             */
            total?: number;
        };
        /** RvIntoxView */
        RvIntoxView: {
            /**
             * Band
             * @enum {string}
             */
            band: "a1" | "a2" | "b1";
            fix?: components["schemas"]["RvIntoxFix"] | null;
            read: components["schemas"]["RvComptoirRead"];
            round?: components["schemas"]["RvIntoxRound"] | null;
            /**
             * Step
             * @enum {string}
             */
            step: "read" | "round" | "fix" | "page";
            /** Steps */
            steps: ("read" | "round" | "fix" | "page")[];
            /** Title Fr */
            title_fr: string;
        };
        /** RvKept */
        RvKept: {
            /** Claims */
            claims: components["schemas"]["RvClaim"][];
            /** Words */
            words: components["schemas"]["RvClosedWord"][];
        };
        /** RvLineItem */
        RvLineItem: {
            /** At */
            at: string;
            /** Glosses */
            glosses?: components["schemas"]["RvGloss"][];
            /** Id */
            id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "line";
            /** Reason */
            reason?: ("model_down" | "knowledge_refused" | "budget" | "no_match") | null;
            /**
             * Role
             * @enum {string}
             */
            role: "purpose" | "place_note" | "look" | "reply" | "steer" | "fallback" | "make_intro" | "make_done" | "close";
            /** Seq */
            seq: number;
            /**
             * Speaker
             * @default romy_tremblay
             */
            speaker?: string;
            /** Text Fr */
            text_fr: string;
            /** Translation */
            translation?: string | null;
        };
        /** RvMade */
        RvMade: {
            /** Contribution */
            contribution: [
                number,
                number
            ][];
            /**
             * Kind
             * @enum {string}
             */
            kind: "headline_choice" | "headline_write" | "reader_question" | "short_report" | "caption" | "opinion" | "fil" | "titre" | "intox" | "photo" | "micro";
            /** Learner Fr */
            learner_fr?: string | null;
            /** Text Fr */
            text_fr: string;
        };
        /** RvMadeItem */
        RvMadeItem: {
            /** At */
            at: string;
            /** Id */
            id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "made";
            made: components["schemas"]["RvMade"];
            /** Seq */
            seq: number;
        };
        /** RvMakeOffer */
        RvMakeOffer: {
            intro?: components["schemas"]["RvLineItem"] | null;
            /** Options */
            options: (components["schemas"]["RvHeadlineChoiceOffer"] | components["schemas"]["RvHeadlineWriteOffer"] | components["schemas"]["RvReaderQuestionOffer"] | components["schemas"]["RvShortReportOffer"] | components["schemas"]["RvCaptionOffer"])[];
            /**
             * Recommended
             * @enum {string}
             */
            recommended: "headline_choice" | "headline_write" | "reader_question" | "short_report" | "caption" | "opinion" | "fil" | "titre" | "intox" | "photo" | "micro";
        };
        /** RvMatchRequest */
        RvMatchRequest: {
            /** Text */
            text: string;
            /** Week */
            week?: string | null;
        };
        /** RvMatchResult */
        RvMatchResult: {
            /** Match */
            match: string | null;
            /** Romy Line Fr */
            romy_line_fr?: string | null;
        };
        /**
         * RvMicroHint
         * @description A slip the app saw in a question («inversion», «question_word»): the rule, said in the
         *     learner's language, never the corrected question.
         */
        RvMicroHint: {
            /**
             * Code
             * @enum {string}
             */
            code: "inversion" | "question_word";
            /** Index */
            index: number;
        };
        /**
         * RvMicroHole
         * @description One of Romy's notes with a hole («Combien ? ___»).
         */
        RvMicroHole: {
            /**
             * Filled
             * @default false
             */
            filled?: boolean;
            hole: components["schemas"]["RvComptoirText"];
            /** Key */
            key: string;
        };
        /**
         * RvMicroInterview
         * @description Step 3: three turns. A1 picks a question tile; A2 completes a frame; B1+ write.
         */
        RvMicroInterview: {
            /**
             * Done
             * @default false
             */
            done?: boolean;
            /** Frames */
            frames?: components["schemas"]["RvComptoirText"][];
            /**
             * Free
             * @default true
             */
            free?: boolean;
            /** Holes */
            holes: components["schemas"]["RvMicroHole"][];
            /**
             * Input
             * @enum {string}
             */
            input: "tiles" | "frame" | "free";
            phrase: components["schemas"]["RvComptoirText"];
            /**
             * Spent
             * @default 0
             */
            spent?: number;
            /** Tiles */
            tiles?: components["schemas"]["RvMicroTile"][];
            /**
             * Total
             * @default 3
             */
            total?: number;
            /** Turns */
            turns?: components["schemas"]["RvMicroTurn"][];
            witness: components["schemas"]["RvRubriqueCast"];
        };
        /**
         * RvMicroNote
         * @description A hole to fill from the witness's line: A1–A2 pick (``options``), B1+ type.
         */
        RvMicroNote: {
            answer: components["schemas"]["RvComptoirText"];
            /** Attempts */
            attempts?: string[];
            /** Correct */
            correct?: boolean | null;
            hole: components["schemas"]["RvComptoirText"];
            /** Key */
            key: string;
            /**
             * Max Tries
             * @default 2
             */
            max_tries?: number;
            /** Options */
            options?: string[];
            /**
             * Resolved
             * @default false
             */
            resolved?: boolean;
            /**
             * Tries
             * @default 0
             */
            tries?: number;
            /** Value Fr */
            value_fr?: string | null;
        };
        /** RvMicroNotes */
        RvMicroNotes: {
            /**
             * Input
             * @enum {string}
             */
            input: "pick" | "write";
            /** Items */
            items: components["schemas"]["RvMicroNote"][];
        };
        /**
         * RvMicroPage
         * @description «La page»: the interview as Q&A under the learner's name, the facts' sources printed.
         */
        RvMicroPage: {
            /** Byline Fr */
            byline_fr: string;
            /** Dateline Fr */
            dateline_fr: string;
            /** Lines */
            lines: components["schemas"]["RvMicroPageLine"][];
            /** Notes */
            notes: components["schemas"]["RvMicroPageNote"][];
            /** Phrase Fr */
            phrase_fr: string;
            /** Proof */
            proof?: ("clean" | "marked" | "fixed" | "corrected" | "as_written") | null;
            /** Title Fr */
            title_fr: string;
            witness: components["schemas"]["RvRubriqueCast"];
            /** Words */
            words: string[];
        };
        /** RvMicroPageLine */
        RvMicroPageLine: {
            /** Answer Fr */
            answer_fr: string;
            /** Question Fr */
            question_fr: string;
            /** Source Name */
            source_name: string;
        };
        /** RvMicroPageNote */
        RvMicroPageNote: {
            /** Hole Fr */
            hole_fr: string;
            /** Right */
            right: boolean;
            /** Value Fr */
            value_fr: string;
        };
        /**
         * RvMicroPrepare
         * @description Step 2: what Romy still needs; the learner chooses ``need`` of them to go after.
         */
        RvMicroPrepare: {
            /** Chosen */
            chosen?: string[];
            /** Holes */
            holes: components["schemas"]["RvMicroHole"][];
            /**
             * Need
             * @default 3
             */
            need?: number;
        };
        /**
         * RvMicroReview
         * @description Step 5: the learner's questions with Romy's marks, fix-it-yourself first.
         */
        RvMicroReview: {
            /** Draft Fr */
            draft_fr?: string | null;
            /** Hints */
            hints?: components["schemas"]["RvMicroHint"][];
            /**
             * Input
             * @enum {string}
             */
            input: "tiles" | "write";
            /** Marks */
            marks?: components["schemas"]["RvComptoirMark"][];
            /**
             * Max Tries
             * @default 2
             */
            max_tries?: number;
            /** Notes */
            notes?: components["schemas"]["RvComptoirNote"][];
            /** Printed Fr */
            printed_fr?: string | null;
            /** Proof */
            proof?: ("clean" | "marked" | "fixed" | "corrected" | "as_written") | null;
            /** Questions */
            questions: string[];
            /**
             * Tries
             * @default 0
             */
            tries?: number;
        };
        /** RvMicroTile */
        RvMicroTile: {
            /** Key */
            key: string;
            text: components["schemas"]["RvComptoirText"];
        };
        /**
         * RvMicroTurn
         * @description One question and the witness's line. ``kind``: ``answer`` (a hole filled, ``hole_key``),
         *     ``again`` (asked before), ``shrug`` (the story cannot answer). ``spent``: it used a turn.
         *     A question's form is never judged here (the slips wait for «Relis tes questions»).
         */
        RvMicroTurn: {
            answer: components["schemas"]["RvComptoirText"];
            /** Hole Key */
            hole_key?: string | null;
            /**
             * Kind
             * @enum {string}
             */
            kind: "answer" | "again" | "shrug";
            /** Question Fr */
            question_fr: string;
            /** Spent */
            spent: boolean;
        };
        /** RvMicroView */
        RvMicroView: {
            /**
             * Band
             * @enum {string}
             */
            band: "a1" | "a2" | "b1";
            interview?: components["schemas"]["RvMicroInterview"] | null;
            notes?: components["schemas"]["RvMicroNotes"] | null;
            prepare?: components["schemas"]["RvMicroPrepare"] | null;
            read: components["schemas"]["RvComptoirRead"];
            review?: components["schemas"]["RvMicroReview"] | null;
            /**
             * Step
             * @enum {string}
             */
            step: "read" | "prepare" | "interview" | "notes" | "review" | "page";
            /** Steps */
            steps: ("read" | "prepare" | "interview" | "notes" | "review" | "page")[];
            /** Title Fr */
            title_fr: string;
        };
        /** RvMineItem */
        RvMineItem: {
            /** At */
            at: string;
            /** Id */
            id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "mine";
            /**
             * Mode
             * @default text
             * @enum {string}
             */
            mode?: "text" | "voice";
            /** Register Note */
            register_note?: ("vous_to_tu" | "tu_to_vous") | null;
            /** Seq */
            seq: number;
            /** Text Fr */
            text_fr: string;
        };
        /** RvNarrationItem */
        RvNarrationItem: {
            /** At */
            at: string;
            /** Id */
            id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "narration";
            /** Seq */
            seq: number;
            /** Text Fr */
            text_fr: string;
        };
        /** RvOffer */
        RvOffer: {
            affiche?: components["schemas"]["RvAffiche"] | null;
            /** Alternatives */
            alternatives: components["schemas"]["RvStoryCard"][];
            /** Choices */
            choices?: components["schemas"]["RvStoryCard"][] | null;
            /** Edition Date */
            edition_date?: string | null;
            /** Evergreen Only */
            evergreen_only: boolean;
            filed?: components["schemas"]["RvFiled"] | null;
            recommended: components["schemas"]["RvStoryCard"] | null;
            /**
             * Recommended Reason
             * @enum {string}
             */
            recommended_reason: "topic_least_recent" | "interests" | "first";
            resume?: components["schemas"]["RvResume"] | null;
            week: components["schemas"]["RvWeek"];
            /** Why Language */
            why_language?: ("en" | "de" | "fr") | null;
        };
        /**
         * RvPhotoBuild
         * @description Step 4: the learner's caption for a picture of their choice. A1 builds it from a thing
         *     seen and a fact (no model call); A2 completes ``frame``; B1+ write two sentences (what
         *     the picture shows, then the news). Then Romy's marks, the learner's fix, as «Le titre».
         */
        RvPhotoBuild: {
            /** Choices */
            choices: components["schemas"]["RvPhotoChoice"][];
            /** Draft Fr */
            draft_fr?: string | null;
            /** Facts */
            facts?: components["schemas"]["RvComptoirText"][];
            frame?: components["schemas"]["RvComptoirText"] | null;
            /**
             * Input
             * @enum {string}
             */
            input: "tiles" | "frame" | "free";
            /** Learner Fr */
            learner_fr?: string | null;
            /** Marks */
            marks?: components["schemas"]["RvComptoirMark"][];
            /**
             * Max Tries
             * @default 2
             */
            max_tries?: number;
            /** Max Words */
            max_words: number;
            /** Notes */
            notes?: components["schemas"]["RvComptoirNote"][];
            phrase: components["schemas"]["RvComptoirText"];
            /** Picture */
            picture?: string | null;
            /** Printed Fr */
            printed_fr?: string | null;
            /** Proof */
            proof?: ("clean" | "marked" | "fixed" | "corrected" | "as_written") | null;
            /**
             * Tries
             * @default 0
             */
            tries?: number;
        };
        /**
         * RvPhotoCaption
         * @description One caption of the lead picture; ``role`` and ``why`` for a wrong one picked, and for
         *     all once resolved.
         */
        RvPhotoCaption: {
            /** Key */
            key: string;
            /** Role */
            role?: ("right" | "wrong" | "other") | null;
            text: components["schemas"]["RvComptoirText"];
            why?: components["schemas"]["RvComptoirText"] | null;
        };
        /**
         * RvPhotoChoice
         * @description A picture «À toi» can caption, with what it shows (A1 tiles, the word bank from A2).
         */
        RvPhotoChoice: {
            picture: components["schemas"]["RvPhotoPicture"];
            /** Seen */
            seen: components["schemas"]["RvComptoirText"][];
        };
        /**
         * RvPhotoFix
         * @description «Qu'est-ce qui est faux ?»: A1–A2 pick (``options``), B1+ rewrite. ``right_fr`` and
         *     ``fixed`` only once resolved.
         */
        RvPhotoFix: {
            /** Attempts */
            attempts?: string[];
            /** Correct */
            correct?: boolean | null;
            fixed?: components["schemas"]["RvComptoirText"] | null;
            /**
             * Input
             * @enum {string}
             */
            input: "pick" | "write";
            /**
             * Max Tries
             * @default 2
             */
            max_tries?: number;
            /** Options */
            options?: string[];
            /**
             * Resolved
             * @default false
             */
            resolved?: boolean;
            /** Right Fr */
            right_fr?: string | null;
            text: components["schemas"]["RvComptoirText"];
            /**
             * Tries
             * @default 0
             */
            tries?: number;
            /** Wrong Fr */
            wrong_fr: string;
        };
        /**
         * RvPhotoLegende
         * @description Step 3: the lead picture and three captions: find the one with the wrong fact (two
         *     tries), then say what is wrong (``fix``).
         */
        RvPhotoLegende: {
            /** Captions */
            captions: components["schemas"]["RvPhotoCaption"][];
            /** Correct */
            correct?: boolean | null;
            fix?: components["schemas"]["RvPhotoFix"] | null;
            /**
             * Max Tries
             * @default 2
             */
            max_tries?: number;
            /** Picked */
            picked?: string[];
            picture: components["schemas"]["RvPhotoPicture"];
            /**
             * Resolved
             * @default false
             */
            resolved?: boolean;
            /** Solution */
            solution?: string | null;
            /**
             * Tries
             * @default 0
             */
            tries?: number;
        };
        /**
         * RvPhotoPage
         * @description «La page»: the picture printed large with the learner's caption, its credit, signed.
         */
        RvPhotoPage: {
            /** Caption Fr */
            caption_fr: string;
            /** Dateline Fr */
            dateline_fr: string;
            /** Phrase Fr */
            phrase_fr: string;
            picture: components["schemas"]["RvPhotoPicture"];
            /** Proof */
            proof?: ("clean" | "marked" | "fixed" | "corrected" | "as_written") | null;
            /** Title Fr */
            title_fr: string;
            /** Words */
            words: string[];
        };
        /**
         * RvPhotoPicture
         * @description One picture of the story as the player shows it (``key`` per session), with its credit
         *     and licence printed; never which one goes with the headline before it is found.
         */
        RvPhotoPicture: {
            /** Credit Fr */
            credit_fr: string;
            /** Height */
            height?: number | null;
            /** Key */
            key: string;
            /**
             * Kind
             * @enum {string}
             */
            kind: "illustration" | "photo";
            /** Licence */
            licence?: string | null;
            /** Licence Url */
            licence_url?: string | null;
            /** Source Url */
            source_url?: string | null;
            /** Url */
            url: string;
            /** Width */
            width?: number | null;
        };
        /**
         * RvPhotoPlanche
         * @description Step 2: «Laquelle va avec ce titre ?» — pick the picture for the day's headline (two
         *     tries; a miss says, in the mother tongue, what the picked picture shows), then ``seen``.
         */
        RvPhotoPlanche: {
            /** Correct */
            correct?: boolean | null;
            /** Headline Fr */
            headline_fr: string;
            /**
             * Max Tries
             * @default 2
             */
            max_tries?: number;
            /** Picked */
            picked?: string[];
            /** Pictures */
            pictures: components["schemas"]["RvPhotoPicture"][];
            /**
             * Resolved
             * @default false
             */
            resolved?: boolean;
            seen?: components["schemas"]["RvPhotoSeen"] | null;
            /** Shows */
            shows?: components["schemas"]["RvComptoirText"][];
            /** Solution */
            solution?: string | null;
            /**
             * Tries
             * @default 0
             */
            tries?: number;
        };
        /**
         * RvPhotoSeen
         * @description «Qu'est-ce qu'on voit ?»: tap the things THIS picture shows. After a miss, ``elsewhere``
         *     (tapped words another picture shows) and ``missing`` (how many are still to find), never
         *     which; ``solution`` only once resolved.
         */
        RvPhotoSeen: {
            /** Correct */
            correct?: boolean | null;
            /** Elsewhere */
            elsewhere?: number[];
            /**
             * Max Tries
             * @default 2
             */
            max_tries?: number;
            /**
             * Missing
             * @default 0
             */
            missing?: number;
            /** Picked */
            picked?: number[];
            /**
             * Resolved
             * @default false
             */
            resolved?: boolean;
            /** Solution */
            solution?: number[];
            /**
             * Tries
             * @default 0
             */
            tries?: number;
            /** Words */
            words: components["schemas"]["RvPhotoWord"][];
        };
        /** RvPhotoView */
        RvPhotoView: {
            /**
             * Band
             * @enum {string}
             */
            band: "a1" | "a2" | "b1";
            build?: components["schemas"]["RvPhotoBuild"] | null;
            legende?: components["schemas"]["RvPhotoLegende"] | null;
            planche?: components["schemas"]["RvPhotoPlanche"] | null;
            read: components["schemas"]["RvComptoirRead"];
            /**
             * Step
             * @enum {string}
             */
            step: "read" | "planche" | "legende" | "build" | "page";
            /** Steps */
            steps: ("read" | "planche" | "legende" | "build" | "page")[];
            /** Title Fr */
            title_fr: string;
        };
        /** RvPhotoWord */
        RvPhotoWord: {
            /** Index */
            index: number;
            text: components["schemas"]["RvComptoirText"];
        };
        /**
         * RvPicture
         * @description «Papier · photos» (2026-11-20): one picture of the story's gallery — a painted
         *     illustration (``Illustration · Le Papier``) or a real photo from Wikimedia Commons, with
         *     its French credit line (always printed), its licence and the link to its source.
         */
        RvPicture: {
            /**
             * Alt Fr
             * @default
             */
            alt_fr?: string;
            /** Caption Fr */
            caption_fr?: string | null;
            /** Credit Fr */
            credit_fr: string;
            /** Height */
            height?: number | null;
            /**
             * Kind
             * @enum {string}
             */
            kind: "illustration" | "photo";
            /** Licence */
            licence?: string | null;
            /** Licence Url */
            licence_url?: string | null;
            /** Source Url */
            source_url?: string | null;
            /** Url */
            url: string;
            /** Width */
            width?: number | null;
        };
        /** RvPlanView */
        RvPlanView: {
            angle: components["schemas"]["RvAngle"];
            /**
             * Band
             * @enum {string}
             */
            band: "A1" | "A2" | "B1" | "B2";
            budget: components["schemas"]["RvBudget"];
            /**
             * Chosen By
             * @enum {string}
             */
            chosen_by: "learner" | "recommended";
            /**
             * Gloss Language
             * @enum {string}
             */
            gloss_language: "en" | "de" | "fr";
            /** Make Options */
            make_options: ("headline_choice" | "headline_write" | "reader_question" | "short_report" | "caption" | "opinion" | "fil" | "titre" | "intox" | "photo" | "micro")[];
            support: components["schemas"]["RvSupport"];
            /**
             * Ui Language
             * @enum {string}
             */
            ui_language: "en" | "de" | "fr";
            /** Vocabulary */
            vocabulary: components["schemas"]["RvGloss"][];
        };
        /** RvQuestionDraft */
        RvQuestionDraft: {
            /** Contribution */
            contribution: [
                number,
                number
            ][];
            /** Learner Fr */
            learner_fr: string;
            /** Proposal Fr */
            proposal_fr: string;
            /** Why Native */
            why_native?: string | null;
        };
        /** RvQuestionPropose */
        RvQuestionPropose: {
            /**
             * Action
             * @constant
             */
            action: "propose";
            /**
             * Kind
             * @constant
             */
            kind: "reader_question";
            /** Text */
            text?: string | null;
        };
        /** RvQuestionProposeResult */
        RvQuestionProposeResult: {
            draft: components["schemas"]["RvQuestionDraft"];
            /**
             * Kind
             * @default reader_question
             * @constant
             */
            kind?: "reader_question";
        };
        /** RvQuestionSend */
        RvQuestionSend: {
            /**
             * Action
             * @constant
             */
            action: "send";
            /**
             * Kind
             * @constant
             */
            kind: "reader_question";
            /** Text Fr */
            text_fr: string;
        };
        /** RvQuestionSendResult */
        RvQuestionSendResult: {
            /**
             * Kind
             * @default reader_question
             * @constant
             */
            kind?: "reader_question";
            line?: components["schemas"]["RvLineItem"] | null;
            made: components["schemas"]["RvMade"];
        };
        /** RvQuickReply */
        RvQuickReply: {
            /** Label */
            label: string;
            /** Send Fr */
            send_fr: string;
        };
        /** RvReaderQuestionOffer */
        RvReaderQuestionOffer: {
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "reader_question";
            /** Seed Fr */
            seed_fr?: string | null;
            /** Uncertainty Fr */
            uncertainty_fr?: string | null;
        };
        /** RvResume */
        RvResume: {
            /**
             * Beat
             * @enum {string}
             */
            beat: "arrive" | "facts" | "pursue" | "make" | "close";
            /** Dossier Id */
            dossier_id: string;
            /** Open Question Fr */
            open_question_fr?: string | null;
            /** Session Id */
            session_id: string;
            /** Started At */
            started_at: string;
            /** Title Fr */
            title_fr: string;
        };
        /** RvRoom */
        RvRoom: {
            /**
             * Phase
             * @enum {string}
             */
            phase: "open" | "bouclage" | "boucle";
            /** Remaining Turns */
            remaining_turns: number;
            /** Used */
            used: number;
        };
        /**
         * RvRubriqueCast
         * @description Who proposes («Le titre»: Gus, who exaggerates by character).
         */
        RvRubriqueCast: {
            /** Id */
            id: string;
            /** Name Fr */
            name_fr: string;
            /** Role Fr */
            role_fr: string;
        };
        /**
         * RvRubriqueError
         * @description Why an act was not recorded, for the copy in the learner's language.
         */
        RvRubriqueError: {
            /** Code */
            code: string;
            /** Count */
            count?: number | null;
            /** Key */
            key?: string | null;
        };
        /**
         * RvRubriqueQuote
         * @description The outlet's verbatim words (≤ 40), its name, and the words in it that settle the
         *     point (``settles_fr``; empty: nothing is lit).
         */
        RvRubriqueQuote: {
            /** Quote Fr */
            quote_fr: string;
            /**
             * Settles Fr
             * @default
             */
            settles_fr?: string;
            /** Source Name */
            source_name: string;
        };
        /** RvRubriqueRequest */
        RvRubriqueRequest: {
            /**
             * Act
             * @enum {string}
             */
            act: "open" | "pick" | "trap" | "build" | "build_fix" | "answer" | "fix" | "choose" | "seen" | "caption" | "caption_fix" | "prepare" | "ask" | "note" | "review" | "review_fix";
            /** Key */
            key?: string | null;
            /** Keys */
            keys?: string[] | null;
            /**
             * Mode
             * @default text
             * @enum {string}
             */
            mode?: "text" | "voice";
            /** Parts */
            parts?: number[] | null;
            /** Text */
            text?: string | null;
            /** Value */
            value?: string | null;
            /** Words */
            words?: number[] | null;
        };
        /**
         * RvRubriqueResult
         * @description «Le titre», «L'intox express»: the session after one act, and why it was not recorded.
         */
        RvRubriqueResult: {
            error?: components["schemas"]["RvRubriqueError"] | null;
            session: components["schemas"]["RvSessionView"];
        };
        /** RvSessionView */
        RvSessionView: {
            artifact?: components["schemas"]["RvMade"] | null;
            /**
             * Beat
             * @enum {string}
             */
            beat: "arrive" | "facts" | "pursue" | "make" | "close";
            /** Closed At */
            closed_at?: string | null;
            closing?: components["schemas"]["RvClosing"] | null;
            comptoir?: components["schemas"]["RvComptoirView"] | null;
            dossier: components["schemas"]["RvDossierView"];
            fil?: components["schemas"]["RvFilView"] | null;
            /** Id */
            id: string;
            intox?: components["schemas"]["RvIntoxView"] | null;
            micro?: components["schemas"]["RvMicroView"] | null;
            /**
             * Mode
             * @default chat
             * @enum {string}
             */
            mode?: "chat" | "comptoir" | "fil" | "titre" | "intox" | "photo" | "micro";
            /**
             * Own Line
             * @default false
             */
            own_line?: boolean;
            photo?: components["schemas"]["RvPhotoView"] | null;
            plan: components["schemas"]["RvPlanView"];
            /** Quick Replies */
            quick_replies: components["schemas"]["RvQuickReply"][];
            room: components["schemas"]["RvRoom"];
            stage: components["schemas"]["RvStage"];
            /** Started At */
            started_at: string;
            /**
             * Status
             * @enum {string}
             */
            status: "active" | "closed" | "abandoned";
            /** Steer To Make */
            steer_to_make: boolean;
            /** Thread */
            thread: (components["schemas"]["RvNarrationItem"] | components["schemas"]["RvSummaryItem"] | components["schemas"]["RvLineItem"] | components["schemas"]["RvGuestItem"] | components["schemas"]["RvMineItem"] | components["schemas"]["RvClaimsItem"] | components["schemas"]["RvUncertaintyItem"] | components["schemas"]["RvShiftItem"] | components["schemas"]["RvMadeItem"])[];
            titre?: components["schemas"]["RvTitreView"] | null;
            week: components["schemas"]["RvWeek"];
            why?: components["schemas"]["RvWhy"] | null;
        };
        /** RvShiftItem */
        RvShiftItem: {
            angle?: components["schemas"]["RvAngleRef"] | null;
            /** At */
            at: string;
            /** Id */
            id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "shift";
            /**
             * Reason
             * @enum {string}
             */
            reason: "simplify" | "angle" | "bouclage" | "boucle";
            /** Seq */
            seq: number;
        };
        /** RvShortReport */
        RvShortReport: {
            /**
             * Action
             * @constant
             */
            action: "report";
            /**
             * Kind
             * @constant
             */
            kind: "short_report";
            /**
             * Mode
             * @default voice
             * @enum {string}
             */
            mode?: "text" | "voice";
            /** Transcript */
            transcript: string;
        };
        /** RvShortReportOffer */
        RvShortReportOffer: {
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "short_report";
            /**
             * Seconds
             * @default 30
             */
            seconds?: number;
        };
        /** RvShortReportResult */
        RvShortReportResult: {
            evidence: components["schemas"]["RvEvidence"];
            /**
             * Kind
             * @default short_report
             * @constant
             */
            kind?: "short_report";
            line?: components["schemas"]["RvLineItem"] | null;
            made: components["schemas"]["RvMade"];
        };
        /** RvSource */
        RvSource: {
            /** Id */
            id: string;
            /** Name */
            name: string;
            /** Published At */
            published_at: string;
            /** Url */
            url: string;
        };
        /**
         * RvSouvenir
         * @description One line in the mouth of a regular: French at the learner's band, with its translations.
         */
        RvSouvenir: {
            /** About Session Id */
            about_session_id: string;
            /** De */
            de: string;
            /** En */
            en: string;
            /**
             * Fact
             * @enum {string}
             */
            fact: "stance" | "headline" | "intox_score" | "fil" | "count" | "opinion" | "photo" | "micro";
            /** Fr */
            fr: string;
            /** Speaker Fr */
            speaker_fr: string;
            /** Speaker Id */
            speaker_id: string;
            /** Template Id */
            template_id: string;
        };
        /** RvSouvenirResult */
        RvSouvenirResult: {
            line?: components["schemas"]["RvSouvenir"] | null;
        };
        /** RvStage */
        RvStage: {
            /** Cast */
            cast: components["schemas"]["RvStageMember"][];
            /**
             * Dress
             * @enum {string}
             */
            dress: "coat" | "suit" | "apron" | "raincoat" | "sport" | "scarf_only" | "chef" | "hi_vis";
            /** Picture Words */
            picture_words?: components["schemas"]["RvGloss"][];
            /** Pictures */
            pictures?: components["schemas"]["RvPicture"][];
            /** Place Fr */
            place_fr: string;
            /** Place Id */
            place_id: string;
            /** Place Is Real */
            place_is_real: boolean;
            /**
             * Plate Kind
             * @default season
             * @enum {string}
             */
            plate_kind?: "story" | "painted" | "season" | "stand_in";
            /** Plate Place Id */
            plate_place_id: string;
            /**
             * Plate Switched
             * @default false
             */
            plate_switched?: boolean;
            /** Plate Url */
            plate_url: string | null;
            /** Plate Url Second */
            plate_url_second?: string | null;
        };
        /** RvStageMember */
        RvStageMember: {
            /** Hold */
            hold?: string | null;
            /** Id */
            id: string;
        };
        /** RvStartRequest */
        RvStartRequest: {
            /** Angle Id */
            angle_id?: string | null;
            /** Assignment */
            assignment?: string | null;
            /** Dossier Id */
            dossier_id?: string | null;
            /** Free Request */
            free_request?: string | null;
            /** Week */
            week?: string | null;
        };
        /** RvStoryCard */
        RvStoryCard: {
            assignment?: components["schemas"]["RvCardAssignment"] | null;
            /** Cast */
            cast?: string[] | null;
            /** Dossier Id */
            dossier_id: string;
            /** Evergreen */
            evergreen: boolean;
            /** Headline Fr */
            headline_fr?: string | null;
            /** Place Fr */
            place_fr: string;
            /** Plate Url */
            plate_url: string | null;
            /** Question Fr */
            question_fr?: string | null;
            stage: components["schemas"]["RvStage"];
            /** Summary Fr */
            summary_fr: string;
            /** Title Fr */
            title_fr: string;
            /**
             * Topic
             * @enum {string}
             */
            topic: "food" | "culture" | "city" | "sport" | "nature" | "work" | "politics";
            why?: components["schemas"]["RvWhy"] | null;
        };
        /**
         * RvSummaryItem
         * @description What happened (2026-10-18): the lead at the learner's band (B1+: the summary), shown as
         *     text with its translation where the band has the translate button, read aloud on a tap.
         */
        RvSummaryItem: {
            /** At */
            at: string;
            /** Glosses */
            glosses?: components["schemas"]["RvGloss"][];
            /** Id */
            id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "summary";
            /** Seq */
            seq: number;
            /**
             * Speaker
             * @default romy_tremblay
             */
            speaker?: string;
            /** Text Fr */
            text_fr: string;
            /** Translation */
            translation?: string | null;
        };
        /** RvSupport */
        RvSupport: {
            /**
             * Glosses
             * @enum {string}
             */
            glosses: "shown" | "tap" | "none";
            /** Level */
            level: number;
            /** Reading Target Words */
            reading_target_words: number;
            /**
             * Translation
             * @enum {string}
             */
            translation: "one_tap" | "on_request" | "none";
            /** Vocab Target */
            vocab_target: number;
        };
        /**
         * RvTitreBuild
         * @description Step 4. A1 builds from a ``subjects`` tile and a ``facts`` tile (no model call); A2
         *     completes ``frame``; B1+ write freely. Never with ``avoid_fr`` (the words that said too
         *     much). From A2 Romy marks, the learner fixes (as «Le fil»).
         */
        RvTitreBuild: {
            /** Avoid Fr */
            avoid_fr: string;
            /** Draft Fr */
            draft_fr?: string | null;
            /** Facts */
            facts?: components["schemas"]["RvComptoirText"][];
            frame?: components["schemas"]["RvComptoirText"] | null;
            /**
             * Input
             * @enum {string}
             */
            input: "tiles" | "frame" | "free";
            /** Learner Fr */
            learner_fr?: string | null;
            /** Marks */
            marks?: components["schemas"]["RvComptoirMark"][];
            /**
             * Max Tries
             * @default 2
             */
            max_tries?: number;
            /** Max Words */
            max_words: number;
            /** Notes */
            notes?: components["schemas"]["RvComptoirNote"][];
            phrase: components["schemas"]["RvComptoirText"];
            /** Printed Fr */
            printed_fr?: string | null;
            /** Proof */
            proof?: ("clean" | "marked" | "fixed" | "corrected" | "as_written") | null;
            /** Subjects */
            subjects?: components["schemas"]["RvComptoirText"][];
            /**
             * Tries
             * @default 0
             */
            tries?: number;
        };
        /**
         * RvTitreOption
         * @description One headline. ``role`` once the step is resolved; ``why`` and ``claim`` on a wrong
         *     headline the learner picked (and on both wrong ones once resolved).
         */
        RvTitreOption: {
            claim?: components["schemas"]["RvClaim"] | null;
            /** Key */
            key: string;
            /** Role */
            role?: ("honest" | "exaggerated" | "off") | null;
            text: components["schemas"]["RvComptoirText"];
            why?: components["schemas"]["RvComptoirText"] | null;
        };
        /**
         * RvTitrePage
         * @description «La page»: the story under the learner's headline, signed.
         */
        RvTitrePage: {
            /** Dateline Fr */
            dateline_fr: string;
            /** Headline Fr */
            headline_fr: string;
            /** Honest Fr */
            honest_fr: string;
            /** Lead Fr */
            lead_fr: string;
            /** Phrase Fr */
            phrase_fr: string;
            /** Proof */
            proof?: ("clean" | "marked" | "fixed" | "corrected" | "as_written") | null;
            /** Words */
            words: string[];
        };
        /**
         * RvTitreThree
         * @description Step 2. ``solution`` (the honest headline's key) only once resolved (right, or two tries).
         */
        RvTitreThree: {
            by: components["schemas"]["RvRubriqueCast"];
            /** Correct */
            correct?: boolean | null;
            /** Headlines */
            headlines: components["schemas"]["RvTitreOption"][];
            /**
             * Max Tries
             * @default 2
             */
            max_tries?: number;
            /** Picked */
            picked?: string[];
            /**
             * Resolved
             * @default false
             */
            resolved?: boolean;
            /** Solution */
            solution?: string | null;
            /**
             * Tries
             * @default 0
             */
            tries?: number;
        };
        /**
         * RvTitreTrap
         * @description Step 3: tap the word(s) of the exaggerated headline that say too much. ``fine``: what
         *     the last wrong try tapped that the claims do say (never the answer); ``solution`` (the
         *     words' indices) only once resolved.
         */
        RvTitreTrap: {
            claim?: components["schemas"]["RvClaim"] | null;
            /** Correct */
            correct?: boolean | null;
            /** Fine */
            fine?: number[];
            headline: components["schemas"]["RvComptoirText"];
            /**
             * Max Tries
             * @default 2
             */
            max_tries?: number;
            /** Picked */
            picked?: number[];
            /**
             * Resolved
             * @default false
             */
            resolved?: boolean;
            /** Solution */
            solution?: number[];
            /**
             * Tries
             * @default 0
             */
            tries?: number;
            why?: components["schemas"]["RvComptoirText"] | null;
            /** Words */
            words: components["schemas"]["RvTitreWord"][];
        };
        /** RvTitreView */
        RvTitreView: {
            /**
             * Band
             * @enum {string}
             */
            band: "a1" | "a2" | "b1";
            build?: components["schemas"]["RvTitreBuild"] | null;
            read: components["schemas"]["RvComptoirRead"];
            /**
             * Step
             * @enum {string}
             */
            step: "read" | "three" | "trap" | "build" | "page";
            /** Steps */
            steps: ("read" | "three" | "trap" | "build" | "page")[];
            three?: components["schemas"]["RvTitreThree"] | null;
            /** Title Fr */
            title_fr: string;
            trap?: components["schemas"]["RvTitreTrap"] | null;
        };
        /** RvTitreWord */
        RvTitreWord: {
            /** Fr */
            fr: string;
            /** Index */
            index: number;
        };
        /** RvTmCue */
        RvTmCue: {
            /**
             * Key
             * @enum {string}
             */
            key: "1" | "2" | "3";
            /**
             * Kind
             * @enum {string}
             */
            kind: "picture" | "gloss";
            picture?: components["schemas"]["RvPicture"] | null;
            /** Text */
            text?: string | null;
        };
        /**
         * RvTmGap
         * @description One sentence of the story's own text (its lead or its summary) with the word taken out.
         */
        RvTmGap: {
            /** After Fr */
            after_fr: string;
            /** Before Fr */
            before_fr: string;
            /** Correct */
            correct?: boolean | null;
            miss?: components["schemas"]["RvTmGapMiss"] | null;
            /**
             * Resolved
             * @default false
             */
            resolved?: boolean;
            /** Sentence Fr */
            sentence_fr?: string | null;
            /** Solution */
            solution?: string | null;
            /**
             * Source
             * @enum {string}
             */
            source: "lead" | "summary";
            /**
             * Tries
             * @default 0
             */
            tries?: number;
        };
        /** RvTmGapMiss */
        RvTmGapMiss: {
            /** Gloss */
            gloss: string;
            /**
             * Word Key
             * @enum {string}
             */
            word_key: "a" | "b" | "c";
        };
        /** RvTmMatch */
        RvTmMatch: {
            /** Correct */
            correct?: boolean | null;
            /** Misses */
            misses?: components["schemas"]["RvTmMiss"][];
            /**
             * Resolved
             * @default false
             */
            resolved?: boolean;
            /** Solution */
            solution?: {
                [key: string]: string;
            } | null;
            /**
             * Tries
             * @default 0
             */
            tries?: number;
        };
        /** RvTmMiss */
        RvTmMiss: {
            /**
             * Cue Key
             * @enum {string}
             */
            cue_key: "1" | "2" | "3";
            /**
             * Word Key
             * @enum {string}
             */
            word_key: "a" | "b" | "c";
        };
        /** RvTmWord */
        RvTmWord: {
            /** Bare Fr */
            bare_fr: string;
            /** Fr */
            fr: string;
            /** Gloss */
            gloss?: string | null;
            /**
             * Key
             * @enum {string}
             */
            key: "a" | "b" | "c";
        };
        /** RvTroisMots */
        RvTroisMots: {
            /** Cues */
            cues: components["schemas"]["RvTmCue"][];
            gap?: components["schemas"]["RvTmGap"] | null;
            /**
             * Kept Now
             * @default 0
             */
            kept_now?: number;
            match: components["schemas"]["RvTmMatch"];
            /** Session Id */
            session_id: string;
            /**
             * Step
             * @enum {string}
             */
            step: "match" | "gap" | "done";
            /** Words */
            words: components["schemas"]["RvTmWord"][];
        };
        /** RvTroisMotsRequest */
        RvTroisMotsRequest: {
            /**
             * Act
             * @enum {string}
             */
            act: "match" | "gap";
            /** Pairs */
            pairs?: {
                [key: string]: "1" | "2" | "3";
            } | null;
            /** Word */
            word?: ("a" | "b" | "c") | null;
        };
        /** RvTroisMotsResult */
        RvTroisMotsResult: {
            /** Error */
            error?: ("pair_all" | "unknown_key" | "out_of_order") | null;
            round?: components["schemas"]["RvTroisMots"] | null;
        };
        /** RvTurnRequest */
        RvTurnRequest: {
            /** Client Turn Id */
            client_turn_id?: string | null;
            /**
             * Mode
             * @default text
             * @enum {string}
             */
            mode?: "text" | "voice";
            /** Text */
            text: string;
        };
        /** RvTurnResult */
        RvTurnResult: {
            /**
             * Beat
             * @enum {string}
             */
            beat: "arrive" | "facts" | "pursue" | "make" | "close";
            evidence: components["schemas"]["RvEvidence"];
            /** Items */
            items: (components["schemas"]["RvNarrationItem"] | components["schemas"]["RvSummaryItem"] | components["schemas"]["RvLineItem"] | components["schemas"]["RvGuestItem"] | components["schemas"]["RvMineItem"] | components["schemas"]["RvClaimsItem"] | components["schemas"]["RvUncertaintyItem"] | components["schemas"]["RvShiftItem"] | components["schemas"]["RvMadeItem"])[];
            /**
             * Own Line
             * @default false
             */
            own_line?: boolean;
            /** Quick Replies */
            quick_replies: components["schemas"]["RvQuickReply"][];
            room: components["schemas"]["RvRoom"];
            /** Steer To Make */
            steer_to_make: boolean;
            support: components["schemas"]["RvSupport"];
        };
        /** RvUncertaintyItem */
        RvUncertaintyItem: {
            /** At */
            at: string;
            /** Id */
            id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "uncertainty";
            /** Seq */
            seq: number;
            /** Text Fr */
            text_fr: string;
        };
        /** RvUneItem */
        RvUneItem: {
            /** Corrections Fr */
            corrections_fr?: string[];
            /** Filed On */
            filed_on: string;
            /** Filed Weekday Fr */
            filed_weekday_fr: string;
            picture?: components["schemas"]["RvPicture"] | null;
            /**
             * Role
             * @enum {string}
             */
            role: "headline" | "caption" | "quote" | "vox" | "brief" | "rectificatif";
            /**
             * Rubrique
             * @enum {string}
             */
            rubrique: "opinion" | "fil" | "titre" | "intox" | "photo" | "micro";
            /** Score */
            score?: number | null;
            /** Session Id */
            session_id: string;
            /** Stance */
            stance?: ("pour" | "contre" | "nuance") | null;
            /** Story Title Fr */
            story_title_fr: string;
            /** Text Fr */
            text_fr: string;
            /** Total */
            total?: number | null;
        };
        /** RvUneSemaine */
        RvUneSemaine: {
            /** Dateline Fr */
            dateline_fr: string;
            /**
             * Due Today
             * @default false
             */
            due_today?: boolean;
            /** Items */
            items: components["schemas"]["RvUneItem"][];
            /** Lexique */
            lexique: string[];
            /** Pieces */
            pieces: number;
            /** Rubriques Filed */
            rubriques_filed: number;
            /**
             * Rubriques Total
             * @default 6
             */
            rubriques_total?: number;
            week: components["schemas"]["RvWeek"];
        };
        /** RvVoixDictee */
        RvVoixDictee: {
            /** Max Tries */
            max_tries: number;
            /** Text Fr */
            text_fr: string;
            /** Words */
            words: number;
        };
        /** RvVoixDicteeRequest */
        RvVoixDicteeRequest: {
            /**
             * Attempt
             * @default 1
             */
            attempt?: number;
            /** Text */
            text: string;
        };
        /** RvVoixDicteeResult */
        RvVoixDicteeResult: {
            /** Answer Fr */
            answer_fr: string;
            /** Attempt */
            attempt: number;
            /** Expected Fr */
            expected_fr?: string | null;
            /** Marks */
            marks: components["schemas"]["RvVoixMark"][];
            /** Max Tries */
            max_tries: number;
            /** Note */
            note?: string | null;
            /**
             * Outcome
             * @enum {string}
             */
            outcome: "met" | "partially_met" | "not_yet";
            /** Resolved */
            resolved: boolean;
        };
        /** RvVoixLine */
        RvVoixLine: {
            /**
             * Kind
             * @enum {string}
             */
            kind: "lead" | "take" | "reply" | "last_word";
            /** Speaker Id */
            speaker_id: string;
            /** Text Fr */
            text_fr: string;
        };
        /** RvVoixManifest */
        RvVoixManifest: {
            /**
             * Audio
             * @enum {string}
             */
            audio: "ready" | "device";
            dictee?: components["schemas"]["RvVoixDictee"] | null;
            /** Lines */
            lines: components["schemas"]["RvVoixLine"][];
            /** Newsreader Id */
            newsreader_id: string;
        };
        /** RvVoixMark */
        RvVoixMark: {
            /**
             * Kind
             * @enum {string}
             */
            kind: "accord" | "conjugaison" | "genre" | "orthographe" | "mot" | "ordre" | "manque";
            /** Span Fr */
            span_fr: string;
            /**
             * Start
             * @default 0
             */
            start?: number;
        };
        /** RvWeek */
        RvWeek: {
            /** Iso */
            iso: string;
            /** Label */
            label: string;
            /** Range */
            range: string;
        };
        /**
         * RvWhy
         * @description «Papier · le choix» (2026-11-22): why pedagogy offered a story — the learner's due words its
         *     French contains, the rule it gives occasion to use, the interest it meets, and its score.
         */
        RvWhy: {
            /** Due Words */
            due_words: string[];
            interest?: components["schemas"]["RvWhyInterest"] | null;
            rule?: components["schemas"]["RvWhyRule"] | null;
            /**
             * Score
             * @default 0
             */
            score?: number;
        };
        /**
         * RvWhyInterest
         * @description The learner's interest a story meets: the story's topic when it matched, and their word.
         */
        RvWhyInterest: {
            /** Topic */
            topic: string;
            /** Word */
            word: string;
        };
        /**
         * RvWhyRule
         * @description The grammar rule a story gives occasion to use: its id, its name in the mother tongue,
         *     and whether it is the day's own (else the most recent of the week's).
         */
        RvWhyRule: {
            /** Id */
            id: string;
            /** Name */
            name: string;
            /** Today */
            today: boolean;
        };
        /** RvWordEvidence */
        RvWordEvidence: {
            /** Capability Known */
            capability_known: boolean;
            /** Fr */
            fr: string;
            /**
             * Outcome
             * @enum {string}
             */
            outcome: "correct" | "incorrect" | "unscored";
        };
        /** SayRequest */
        SayRequest: {
            /**
             * Mode
             * @default text
             */
            mode?: string;
            /** Text */
            text: string;
        };
        /** ScenarioDescriptor */
        ScenarioDescriptor: {
            /** Character Id */
            character_id: string;
            /** Character Name */
            character_name: string;
            /** Content Version */
            content_version: string;
            epreuve: components["schemas"]["EpreuveView"] | null;
            /** Estimated Seconds */
            estimated_seconds: number;
            /** Image Url */
            image_url: string | null;
            /**
             * Level Band
             * @enum {string}
             */
            level_band: "A1" | "A2" | "B1" | "B2" | "C1";
            /** Location Id */
            location_id: string;
            /** Location Name */
            location_name: string;
            /** Objective Key */
            objective_key: string;
            /** Objective Native */
            objective_native: string;
            /** Scenario Key */
            scenario_key: string;
            /** Serial Episode Id */
            serial_episode_id: string | null;
            /** Serial Thread Id */
            serial_thread_id: string | null;
            /** Special */
            special: "epreuve" | null;
            /** Title Fr */
            title_fr: string;
        };
        /**
         * ScenePanel
         * @description One panel of an authored scene's page (2026-09-25).
         */
        ScenePanel: {
            /** Alt Native */
            alt_native: string | null;
            /** Dialogue */
            dialogue: components["schemas"]["ScenePanelLine"][];
            /** Id */
            id: string;
            /**
             * Image Status
             * @default unavailable
             * @enum {string}
             */
            image_status: "panel_art" | "setting_reference" | "unavailable";
            /** Image Url */
            image_url: string | null;
            /** Index */
            index: number;
            /**
             * Narration Fr
             * @default
             */
            narration_fr: string;
            /** Plate Url */
            plate_url: string | null;
        };
        /** ScenePanelLine */
        ScenePanelLine: {
            /** Character Id */
            character_id: string;
            /** Character Name */
            character_name: string | null;
            /** Mood */
            mood: string | null;
            /** Text Fr */
            text_fr: string;
            /** Text Native */
            text_native: string | null;
        };
        /** ScenePrompt */
        ScenePrompt: {
            /**
             * Audio Available
             * @default false
             */
            audio_available: boolean;
            /** Character Line Audio Url */
            character_line_audio_url: string | null;
            /** Character Line Fr */
            character_line_fr: string | null;
            /** Image Url */
            image_url: string | null;
            /**
             * Listen First
             * @default false
             */
            listen_first: boolean;
            /** Margin Notes */
            margin_notes: components["schemas"]["MarginNote"][] | null;
            /** Objective Native */
            objective_native: string;
            /** Panels */
            panels: components["schemas"]["ScenePanel"][] | null;
            /** Premise Native */
            premise_native: string | null;
            /** Previously Fr */
            previously_fr: string[] | null;
            /** Reread Native */
            reread_native: string | null;
            season_part: components["schemas"]["SeasonPart"] | null;
            /** Setup Fr */
            setup_fr: string;
            /** Setup Native */
            setup_native: string;
            stage: components["schemas"]["SceneStage"] | null;
        };
        /**
         * SceneRead
         * @description Schema for scene rendering.
         */
        SceneRead: {
            /** Atmosphere */
            atmosphere?: string | null;
            /** Chapter Id */
            chapter_id: string;
            /** Choices */
            choices?: components["schemas"]["ChoiceOptionRead"][];
            /**
             * Estimated Duration Minutes
             * @default 10
             */
            estimated_duration_minutes?: number;
            /** Id */
            id: string;
            /**
             * Interaction Type
             * @default free_input
             */
            interaction_type?: string;
            /** Location */
            location?: string | null;
            /** Narration */
            narration: string;
            /** Npcs Present */
            npcs_present?: components["schemas"]["NPCInSceneRead"][];
            /** Objectives */
            objectives?: components["schemas"]["ObjectiveRead"][];
        };
        /**
         * SceneStage
         * @description Le Quartier phase 1: today's authored page, movement by movement, each with
         *     its id, for the 3D to stage.
         */
        SceneStage: {
            /** Band */
            band: string | null;
            /** Can Do Native */
            can_do_native: string | null;
            /** Day */
            day: string;
            /** Key */
            key: string;
            /** Language */
            language: string | null;
            /** Location Id */
            location_id: string | null;
            /** Movements */
            movements: (components["schemas"]["StagePanel"] | components["schemas"]["StageTurn"] | components["schemas"]["StageHook"])[];
            /** Number */
            number: number | null;
            /** Season Id */
            season_id: string;
            /** Segment */
            segment: string;
            /** Story Date Fr */
            story_date_fr: string | null;
            /** Storylets */
            storylets: components["schemas"]["StageStorylet"][];
            /** Title Fr */
            title_fr: string;
        };
        /** SceneStep */
        SceneStep: {
            /**
             * Act
             * @default 1
             */
            act: number;
            /** Assistance Used */
            assistance_used: components["schemas"]["AssistanceLevel"][];
            /** Estimated Seconds */
            estimated_seconds: number;
            /** Id */
            id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "scene";
            /** Ordinal */
            ordinal: number;
            prompt: components["schemas"]["ScenePrompt"];
            status: components["schemas"]["StepStatus"];
        };
        /**
         * SceneTransitionRead
         * @description Schema for scene transition information.
         */
        SceneTransitionRead: {
            /**
             * Chapter Change
             * @default false
             */
            chapter_change?: boolean;
            /** New Chapter Title */
            new_chapter_title?: string | null;
            /** Next Scene Id */
            next_scene_id: string;
            /** Transition Narration */
            transition_narration?: string | null;
        };
        /** SeasonFrontierRead */
        SeasonFrontierRead: {
            /** Frontier */
            frontier?: string | null;
            /** Season */
            season: string;
            /** Segments */
            segments: string[];
        };
        /**
         * SeasonPart
         * @description Which part of a scripted season a page belongs to (``t1``, ``g1``, ``e1``…).
         */
        SeasonPart: {
            /** Day In Segment */
            day_in_segment: number | null;
            /** Kind */
            kind: ("tentpole" | "gap") | null;
            /** Season Id */
            season_id: string;
            /** Segment */
            segment: string;
        };
        /**
         * SeasonPremiereView
         * @description WP-98/99. Today's scene opens a season: «Nouvelle saison».
         */
        SeasonPremiereView: {
            /** Logline Fr */
            logline_fr: string | null;
            /** Number */
            number: number;
            /** Title Fr */
            title_fr: string;
        };
        /** SerialAdvanceRequest */
        SerialAdvanceRequest: {
            /** Hook */
            hook?: components["schemas"]["HookRead"] | {
                [key: string]: unknown;
            } | null;
            /** Mission Id */
            mission_id?: string | null;
            /** Scene Id */
            scene_id?: string | null;
            /** State Delta */
            state_delta?: components["schemas"]["StateDelta"] | {
                [key: string]: unknown;
            } | null;
        } & {
            [key: string]: unknown;
        };
        /** SerialAvatarRequest */
        SerialAvatarRequest: {
            /** Avatar Builder */
            avatar_builder?: {
                [key: string]: unknown;
            };
            /**
             * Description
             * @default
             */
            description?: string;
            /**
             * Mode
             * @default avatar
             * @enum {string}
             */
            mode?: "avatar" | "pov";
            /** Reference Images */
            reference_images?: string[];
        } & {
            [key: string]: unknown;
        };
        /** SerialThreadCreateRequest */
        SerialThreadCreateRequest: {
            /** News Seed */
            news_seed?: {
                [key: string]: unknown;
            } | null;
            /** State */
            state?: {
                [key: string]: unknown;
            } | null;
            /** World Bible */
            world_bible?: {
                [key: string]: unknown;
            } | null;
        } & {
            [key: string]: unknown;
        };
        /** SerialThreadRead */
        SerialThreadRead: {
            /** Created At */
            created_at?: string | null;
            /**
             * Current Episode Index
             * @default 0
             */
            current_episode_index?: number;
            /** Episodes */
            episodes?: components["schemas"]["EpisodeRead"][];
            /**
             * Id
             * Format: uuid
             */
            id: string;
            /** News Seed */
            news_seed?: {
                [key: string]: unknown;
            };
            /** State */
            state?: {
                [key: string]: unknown;
            };
            /**
             * Status
             * @default active
             */
            status?: string;
            /** Updated At */
            updated_at?: string | null;
            /**
             * User Id
             * Format: uuid
             */
            user_id: string;
            world_bible?: components["schemas"]["WorldBibleRead"];
        } & {
            [key: string]: unknown;
        };
        /**
         * SessionCreateRequest
         * @description Payload for starting a learning session.
         */
        SessionCreateRequest: {
            /**
             * Anki Direction
             * @description Preferred Anki card direction for the session
             */
            anki_direction?: ("fr_to_de" | "de_to_fr" | "both") | null;
            /**
             * Conversation Style
             * @description High-level conversation style such as tutor, casual, exam-prep
             * @default tutor
             */
            conversation_style?: string;
            /**
             * Difficulty Preference
             * @description Optional learner difficulty preference
             */
            difficulty_preference?: string | null;
            /**
             * Generate Greeting
             * @description Whether to immediately create an assistant greeting
             * @default true
             */
            generate_greeting?: boolean;
            /** Planned Duration Minutes */
            planned_duration_minutes: number;
            /**
             * Scenario
             * @description Roleplay scenario context (e.g. 'Bakery', 'Train Station')
             */
            scenario?: string | null;
            /** Topic */
            topic?: string | null;
        };
        /**
         * SessionMessageListResponse
         * @description Paginated collection of session messages.
         */
        SessionMessageListResponse: {
            /** Items */
            items: components["schemas"]["SessionMessageRead"][];
            /** Total */
            total: number;
        };
        /**
         * SessionMessageRead
         * @description Response model for persisted conversation messages.
         */
        SessionMessageRead: {
            /** Content */
            content: string;
            /**
             * Created At
             * Format: date-time
             */
            created_at: string;
            error_feedback?: components["schemas"]["ErrorFeedback"] | null;
            /**
             * Id
             * Format: uuid
             */
            id: string;
            /** Learning Focus */
            learning_focus?: components["schemas"]["LearningFocusRead"][];
            pending_moment?: components["schemas"]["LearningMomentRead"] | null;
            /**
             * Sender
             * @enum {string}
             */
            sender: "user" | "assistant";
            /** Sequence Number */
            sequence_number: number;
            /** Suggested Words Used */
            suggested_words_used?: number[];
            /** Target Details */
            target_details?: components["schemas"]["TargetWordRead"][];
            /** Target Words */
            target_words?: number[];
            /** Words Used */
            words_used?: number[];
            /**
             * Xp Earned
             * @default 0
             */
            xp_earned?: number;
        };
        /**
         * SessionMessageRequest
         * @description Payload for sending a learner message within a session.
         */
        SessionMessageRequest: {
            /** Content */
            content: string;
            /**
             * Suggested Word Ids
             * @description Identifiers of suggested words the learner actually attempted to use
             */
            suggested_word_ids?: number[] | null;
        };
        /**
         * SessionMomentSubmitRequest
         * @description Payload for resolving an inline learning moment.
         */
        SessionMomentSubmitRequest: {
            /** Answer Text */
            answer_text?: string | null;
            /** Selected Choice */
            selected_choice?: string | null;
            /**
             * Skipped
             * @default false
             */
            skipped?: boolean;
        };
        /**
         * SessionMomentSubmitResponse
         * @description Response returned after resolving an inline learning moment.
         */
        SessionMomentSubmitResponse: {
            assistant_turn?: components["schemas"]["AssistantTurnRead"] | null;
            moment_result: components["schemas"]["LearningMomentResultRead"];
            next_moment?: components["schemas"]["LearningMomentRead"] | null;
            session: components["schemas"]["SessionOverview"];
        };
        /**
         * SessionOverview
         * @description High-level view of a session.
         */
        SessionOverview: {
            /** Accuracy Rate */
            accuracy_rate: number | null;
            /** Anki Direction */
            anki_direction?: string | null;
            /** Completed At */
            completed_at?: string | null;
            /** Conversation Style */
            conversation_style?: string | null;
            /**
             * Id
             * Format: uuid
             */
            id: string;
            /** Planned Duration Minutes */
            planned_duration_minutes: number;
            /**
             * Started At
             * Format: date-time
             */
            started_at: string;
            /** Status */
            status: string;
            /** Topic */
            topic?: string | null;
            /** Words Practiced */
            words_practiced: number;
            /** Xp Earned */
            xp_earned: number;
        };
        /**
         * SessionStartResponse
         * @description Response returned when a new session is created.
         */
        SessionStartResponse: {
            assistant_turn?: components["schemas"]["AssistantTurnRead"] | null;
            session: components["schemas"]["SessionOverview"];
        };
        /**
         * SessionStatusUpdate
         * @description Update the status of a session.
         */
        SessionStatusUpdate: {
            /**
             * Status
             * @enum {string}
             */
            status: "in_progress" | "paused" | "completed" | "abandoned";
        };
        /**
         * SessionSummaryResponse
         * @description Aggregate statistics for a session.
         */
        SessionSummaryResponse: {
            /** Accuracy Rate */
            accuracy_rate: number;
            /** Correct Responses */
            correct_responses: number;
            /** Error Examples */
            error_examples?: {
                [key: string]: unknown;
            }[];
            /** Flashcard Words */
            flashcard_words?: components["schemas"]["TargetWordRead"][];
            /** Incorrect Responses */
            incorrect_responses: number;
            /** New Words Introduced */
            new_words_introduced: number;
            /** Practice Items */
            practice_items?: components["schemas"]["PracticeIssue"][];
            /** Status */
            status: string;
            /** Success Examples */
            success_examples?: {
                [key: string]: unknown;
            }[];
            /** Words Practiced */
            words_practiced: number;
            /** Words Reviewed */
            words_reviewed: number;
            /** Xp Earned */
            xp_earned: number;
        };
        /**
         * SessionTurnResponse
         * @description Response returned after a learner message is processed.
         */
        SessionTurnResponse: {
            assistant_turn: components["schemas"]["AssistantTurnRead"];
            /**
             * Combo Count
             * @description Number of target words used in this turn (combo bonus)
             * @default 0
             */
            combo_count?: number;
            error_feedback: components["schemas"]["ErrorFeedback"];
            session: components["schemas"]["SessionOverview"];
            user_message: components["schemas"]["SessionMessageRead"];
            /** Word Feedback */
            word_feedback: components["schemas"]["SessionTurnWordFeedback"][];
            /** Xp Awarded */
            xp_awarded: number;
        };
        /**
         * SessionTurnWordFeedback
         * @description Detailed learner feedback for a targeted vocabulary item.
         */
        SessionTurnWordFeedback: {
            error?: components["schemas"]["DetectedErrorRead"] | null;
            /** Had Error */
            had_error: boolean;
            /** Is New */
            is_new: boolean;
            /** Rating */
            rating: number | null;
            /** Translation */
            translation?: string | null;
            /** Was Used */
            was_used: boolean;
            /** Word */
            word: string;
            /** Word Id */
            word_id: number;
        };
        /** Share */
        Share: {
            /**
             * Asked
             * @default 0
             */
            asked?: number;
            /**
             * Right
             * @default 0
             */
            right?: number;
        };
        /**
         * StageCueLine
         * @description A line of a gesture's storylet: ``asked`` as the learner turns to the door,
         *     ``back`` when they come back (during the panel ``during``, when one is named),
         *     ``text`` a message while they are away, ``answer`` the reply to theirs.
         */
        StageCueLine: {
            /** Direction */
            direction: string | null;
            /** During */
            during: string | null;
            /** From Fr */
            from_fr: string | null;
            /** Id */
            id: string;
            /**
             * Kind
             * @default speech
             * @enum {string}
             */
            kind: "speech" | "caption" | "sms" | "letter" | "card" | "toi" | "all";
            /** Mood */
            mood: string | null;
            /** Name */
            name: string | null;
            /**
             * Role
             * @enum {string}
             */
            role: "asked" | "back" | "text" | "answer";
            /** Text Fr */
            text_fr: string;
            /** Text Native */
            text_native: string | null;
            /** Who */
            who: string;
        };
        /** StageHook */
        StageHook: {
            /** Id */
            id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "hook";
            panel: components["schemas"]["StagePanel"];
            /**
             * Role
             * @enum {string}
             */
            role: "midpoint" | "a_suivre";
        };
        /**
         * StageLearned
         * @description Something the learner now knows from what they were told.
         */
        StageLearned: {
            /** Id */
            id: string;
            /** Text Fr */
            text_fr: string;
            /** Text Native */
            text_native: string | null;
        };
        /**
         * StageLine
         * @description One line of an authored page, as the page writes it.
         */
        StageLine: {
            /** Direction */
            direction: string | null;
            /**
             * Kind
             * @default speech
             * @enum {string}
             */
            kind: "speech" | "caption" | "sms" | "letter" | "card" | "toi" | "all";
            /** Mood */
            mood: string | null;
            /** Name */
            name: string | null;
            /** Text Fr */
            text_fr: string;
            /** Text Native */
            text_native: string | null;
            /** Who */
            who: string;
        };
        /** StagePanel */
        StagePanel: {
            /** Diegetic */
            diegetic: string[];
            /**
             * Flashback
             * @default false
             */
            flashback: boolean;
            /** Id */
            id: string;
            /** In Frame */
            in_frame: string[];
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "panel";
            /** Lines */
            lines: components["schemas"]["StageLine"][];
            /** Location Id */
            location_id: string | null;
            /**
             * Silence
             * @default false
             */
            silence: boolean;
            /** Visual */
            visual: string | null;
        };
        /**
         * StagePerson
         * @description Someone the learner may talk to in their own French.
         */
        StagePerson: {
            bye: components["schemas"]["StageLine"] | null;
            hello: components["schemas"]["StageLine"] | null;
            /** Name */
            name: string | null;
            /**
             * Register
             * @enum {string}
             */
            register: "tu" | "vous";
            /** Who */
            who: string;
        };
        /**
         * StageStorylet
         * @description A gesture that is not an answer, sent with ``POST …/choices``.
         */
        StageStorylet: {
            /** After Seconds */
            after_seconds: number | null;
            /** Chips */
            chips: string[];
            /**
             * Cue
             * @enum {string}
             */
            cue: "walk_out" | "away" | "talk";
            /** Id */
            id: string;
            /** Lines */
            lines: components["schemas"]["StageCueLine"][];
            /** People */
            people: components["schemas"]["StagePerson"][];
            /** Who */
            who: string | null;
        };
        /**
         * StageTurn
         * @description A question, answered through the attempts endpoint: a free turn, or a «Le
         *     choix» asked as one (``choice``: the 2D shows its cards; French text routes too).
         */
        StageTurn: {
            /**
             * Choice
             * @default false
             */
            choice: boolean;
            /** Id */
            id: string;
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            kind: "turn";
            /** Only After */
            only_after: {
                [key: string]: string[];
            } | null;
            panel: components["schemas"]["StagePanel"];
            /** Task Native */
            task_native: string | null;
            /** To */
            to: string;
            /** To Name */
            to_name: string | null;
        };
        /** StartRequest */
        StartRequest: {
            /**
             * Restart
             * @default false
             */
            restart?: boolean;
        };
        /** StateDelta */
        StateDelta: {
            /**
             * Reason
             * @default
             */
            reason?: string;
            /** Set */
            set?: {
                [key: string]: unknown;
            };
            /** Source */
            source?: {
                [key: string]: unknown;
            };
        } & {
            [key: string]: unknown;
        };
        /** StateRequest */
        StateRequest: {
            /** Etat */
            etat: {
                [key: string]: unknown;
            };
            /** Owner */
            owner: string;
            /** Rev */
            rev: number;
        };
        /** StateView */
        StateView: {
            /** Etat */
            etat: {
                [key: string]: unknown;
            } | null;
            /** Owner */
            owner: string;
            /** Rev */
            rev: number;
        };
        /**
         * StepStatus
         * @enum {string}
         */
        StepStatus: "pending" | "active" | "completed" | "skipped";
        /** StoryArchive */
        StoryArchive: {
            current: components["schemas"]["ArchiveCurrent"];
            /** Seasons */
            seasons?: components["schemas"]["ArchiveSeason"][];
        };
        /** StoryChapterRead */
        StoryChapterRead: {
            /**
             * Finale
             * @default null
             */
            finale?: boolean | null;
            /** Id */
            id: string;
            /**
             * Interlude
             * @default null
             */
            interlude?: boolean | null;
            /**
             * Letter Beat
             * @default null
             */
            letter_beat?: string | null;
            /**
             * Shape
             * @default null
             */
            shape?: string | null;
            /** Title Fr */
            title_fr: string;
        };
        /** StoryDialogueRead */
        StoryDialogueRead: {
            /** Character Id */
            character_id: string;
            /**
             * Character Name
             * @default null
             */
            character_name?: string | null;
            /**
             * Grammar Marks
             * @default null
             */
            grammar_marks?: components["schemas"]["GrammarMarkRead"][] | null;
            /**
             * Mood
             * @default null
             */
            mood?: string | null;
            /** Text Fr */
            text_fr: string;
            /**
             * Text Native
             * @default null
             */
            text_native?: string | null;
        };
        /** StoryEpisodePageRead */
        StoryEpisodePageRead: {
            /** Episodes */
            episodes: components["schemas"]["StoryEpisodeRead"][];
            /** Next Cursor */
            next_cursor: string | null;
        };
        /** StoryEpisodeRead */
        StoryEpisodeRead: {
            /**
             * Act
             * @default 1
             */
            act?: number;
            /**
             * Act Role
             * @default null
             */
            act_role?: string | null;
            chapter: components["schemas"]["StoryChapterRead"] | null;
            grammar_focus: components["schemas"]["GrammarFocusRead"] | null;
            /** Id */
            id: string;
            /** Journey Id */
            journey_id: string | null;
            /** @default null */
            page?: components["schemas"]["StoryPageRead"] | null;
            /** Panel Index */
            panel_index: number;
            /** Panels */
            panels: components["schemas"]["StoryPanelRead"][];
            resolution: components["schemas"]["StoryResolutionRead"] | null;
            /** Scene Id */
            scene_id: string;
            /** Serial Episode Id */
            serial_episode_id: string | null;
            /** Serial Thread Id */
            serial_thread_id: string;
            /**
             * Status
             * @enum {string}
             */
            status: "available" | "completed" | "abandoned";
            /** Title Fr */
            title_fr: string;
        };
        /**
         * StoryInputRequest
         * @description Request for player input in a story.
         */
        StoryInputRequest: {
            /** Choice Id */
            choice_id?: string | null;
            /** Content */
            content: string;
            /** Conversation History */
            conversation_history?: {
                [key: string]: unknown;
            }[] | null;
            /**
             * Is Voice
             * @default false
             */
            is_voice?: boolean;
            /** Target Npc Id */
            target_npc_id?: string | null;
        };
        /**
         * StoryInputResponse
         * @description Full response to player input in a story.
         */
        StoryInputResponse: {
            /** Achievements Unlocked */
            achievements_unlocked?: string[];
            /** Consequences */
            consequences?: components["schemas"]["ConsequenceRead"][];
            /** Errors Detected */
            errors_detected?: {
                [key: string]: unknown;
            }[];
            /** Minted Collectibles */
            minted_collectibles?: {
                [key: string]: unknown;
            }[];
            npc_response?: components["schemas"]["NPCResponseRead"] | null;
            scene_transition?: components["schemas"]["SceneTransitionRead"] | null;
            /** Updated Flags */
            updated_flags?: string[];
            /** Xp Breakdown */
            xp_breakdown?: {
                [key: string]: unknown;
            }[];
            /**
             * Xp Earned
             * @default 0
             */
            xp_earned?: number;
        };
        /** StoryOutcome */
        StoryOutcome: {
            /** Callback Fr */
            callback_fr: string | null;
            /** Outcome Key */
            outcome_key: string;
            /** Serial Episode Id */
            serial_episode_id: string | null;
            /** Serial Thread Id */
            serial_thread_id: string | null;
        };
        /** StoryPageLineRead */
        StoryPageLineRead: {
            /** Character Id */
            character_id: string;
            /**
             * Character Name
             * @default null
             */
            character_name?: string | null;
            /**
             * Kind
             * @enum {string}
             */
            kind: "speech" | "you" | "sms" | "letter" | "card";
            /**
             * Mood
             * @default null
             */
            mood?: string | null;
            /** Text Fr */
            text_fr: string;
            /**
             * Text Native
             * @default null
             */
            text_native?: string | null;
            /** You */
            you: boolean;
        };
        /**
         * StoryPageRead
         * @description WP-110: a completed day as one page — the scene, the learner's lines as
         *     balloons, the reactions, the solve, the drawn ending — and «À suivre…».
         */
        StoryPageRead: {
            /**
             * A Suivre Fr
             * @default null
             */
            a_suivre_fr?: string | null;
            /** Rows */
            rows: components["schemas"]["StoryPageRowRead"][];
        };
        /** StoryPageRowRead */
        StoryPageRowRead: {
            /**
             * Alt Native
             * @default null
             */
            alt_native?: string | null;
            /** Dialogue */
            dialogue: components["schemas"]["StoryPageLineRead"][];
            /**
             * Flashback
             * @default false
             */
            flashback?: boolean;
            /** Id */
            id: string;
            /**
             * Image Status
             * @enum {string}
             */
            image_status: "panel_art" | "rendering" | "setting_reference" | "unavailable";
            /** Image Url */
            image_url: string | null;
            /**
             * Movement
             * @enum {string}
             */
            movement: "act" | "turn" | "reaction" | "solve" | "ending";
            /** Narration Fr */
            narration_fr: string;
            /**
             * Plate Url
             * @default null
             */
            plate_url?: string | null;
            /**
             * Silence
             * @default false
             */
            silence?: boolean;
        };
        /** StoryPanelRead */
        StoryPanelRead: {
            /**
             * Alt Native
             * @default null
             */
            alt_native?: string | null;
            /** Dialogue */
            dialogue: components["schemas"]["StoryDialogueRead"][];
            /** Id */
            id: string;
            /**
             * Image Status
             * @enum {string}
             */
            image_status: "panel_art" | "rendering" | "setting_reference" | "unavailable";
            /** Image Url */
            image_url: string | null;
            /** Index */
            index: number;
            /** Narration Fr */
            narration_fr: string;
            /**
             * Plate Url
             * @default null
             */
            plate_url?: string | null;
        };
        /** StoryPositionRead */
        StoryPositionRead: {
            /** Panel Index */
            panel_index: number;
            /** Scene Id */
            scene_id: string;
        };
        /**
         * StoryProgressRead
         * @description Schema for user's story progress.
         */
        StoryProgressRead: {
            /** Book Quotes Unlocked */
            book_quotes_unlocked?: string[];
            /**
             * Completion Percentage
             * @default 0
             */
            completion_percentage?: number;
            /** Current Chapter Id */
            current_chapter_id?: string | null;
            /** Current Chapter Title */
            current_chapter_title?: string | null;
            /** Current Scene Id */
            current_scene_id?: string | null;
            /** Last Played At */
            last_played_at?: string | null;
            /** Philosophical Learnings */
            philosophical_learnings?: string[];
            /** Started At */
            started_at?: string | null;
            /**
             * Status
             * @default in_progress
             */
            status?: string;
            /** Story Flags */
            story_flags?: {
                [key: string]: unknown;
            };
            /** Story Id */
            story_id: string;
        };
        /** StoryResolutionRead */
        StoryResolutionRead: {
            /** Summary Native */
            summary_native: string | null;
            /** Text Fr */
            text_fr: string | null;
        };
        /**
         * StoryStartResponse
         * @description Response when starting a story.
         */
        StoryStartResponse: {
            chapter: components["schemas"]["ChapterRead"];
            progress: components["schemas"]["StoryProgressRead"];
            scene: components["schemas"]["SceneRead"];
        };
        /**
         * StoryWithProgressRead
         * @description Story with optional progress information.
         */
        StoryWithProgressRead: {
            /** Cover Image Url */
            cover_image_url?: string | null;
            /**
             * Estimated Duration Minutes
             * @default 60
             */
            estimated_duration_minutes?: number;
            /** Id */
            id: string;
            /**
             * Is Unlocked
             * @default true
             */
            is_unlocked?: boolean;
            progress?: components["schemas"]["StoryProgressRead"] | null;
            /** Source Author */
            source_author?: string | null;
            /** Source Book */
            source_book?: string | null;
            /** Subtitle */
            subtitle?: string | null;
            /** Target Levels */
            target_levels?: string[];
            /** Themes */
            themes?: string[];
            /** Title */
            title: string;
        };
        /** StoryWordIn */
        StoryWordIn: {
            /** Form */
            form?: string | null;
            /** Fr */
            fr: string;
            /** Line */
            line: string;
            /**
             * Line Tr
             * @default
             */
            line_tr?: string;
            /** Tr */
            tr: string;
        };
        /**
         * StreakCalendarDay
         * @description One learner-local day of «Vos sceaux» (WP-D5).
         */
        StreakCalendarDay: {
            /**
             * Completed
             * @default 0
             */
            completed?: number;
            /**
             * Date
             * Format: date
             */
            date: string;
            /** Edition No */
            edition_no?: number | null;
            /**
             * Is Today
             * @default false
             */
            is_today?: boolean;
            /** Seal Variant */
            seal_variant?: string | null;
            /**
             * Sealed
             * @default false
             */
            sealed?: boolean;
            /**
             * State
             * @default missed
             */
            state?: string;
        };
        /**
         * StreakInfo
         * @description The streak number and its calendar, read from the same rows (WP-D5).
         */
        StreakInfo: {
            /** Calendar */
            calendar?: components["schemas"]["StreakCalendarDay"][];
            /** Current Streak */
            current_streak: number;
            /**
             * Freeze Available
             * @default false
             */
            freeze_available?: boolean;
            /** Longest Streak */
            longest_streak: number;
            /** Timezone */
            timezone?: string | null;
            /** Today */
            today?: string | null;
            /**
             * Today Done
             * @default false
             */
            today_done?: boolean;
        };
        /**
         * StreakInfoRead
         * @description Grammar streak information.
         */
        StreakInfoRead: {
            /** Current Streak */
            current_streak: number;
            /** Is Active Today */
            is_active_today: boolean;
            /** Last Review Date */
            last_review_date: string | null;
            /** Longest Streak */
            longest_streak: number;
        };
        /**
         * StreakView
         * @description WP-80. The practice streak, checked against the learner's local date.
         *
         *     ``days`` is 0 the moment a day was missed without a banked «jour de
         *     relâche»; ``freeze_used_on`` is the local day the last one covered.
         */
        StreakView: {
            /** Days */
            days: number;
            /** Freeze Available */
            freeze_available: boolean;
            /** Freeze Used On */
            freeze_used_on: string | null;
            /** Today Done */
            today_done: boolean;
        };
        /** TalkRequest */
        TalkRequest: {
            /**
             * Again
             * @default false
             */
            again?: boolean;
            /** Chosen */
            chosen?: {
                [key: string]: string;
            };
            /**
             * Helped
             * @default false
             */
            helped?: boolean;
            /** Talk */
            talk: string;
            /** Text */
            text: string;
            /** Turn */
            turn: number;
        };
        /**
         * TargetedErrorRead
         * @description Error pattern being targeted in the assistant's response.
         */
        TargetedErrorRead: {
            /** Category */
            category: string;
            /** Context */
            context?: string | null;
            /** Correction */
            correction?: string | null;
            /**
             * Lapses
             * @default 0
             */
            lapses?: number;
            /** Pattern */
            pattern?: string | null;
            /**
             * Reps
             * @default 0
             */
            reps?: number;
        };
        /**
         * TargetKind
         * @enum {string}
         */
        TargetKind: "vocabulary" | "grammar" | "error";
        /** TargetRef */
        TargetRef: {
            /**
             * Concept Title
             * @default false
             */
            concept_title: boolean;
            /** Id */
            id: string;
            kind: components["schemas"]["TargetKind"];
            /** Label Fr */
            label_fr: string;
            /** Label Native */
            label_native: string | null;
        };
        /** TargetVocabularyRead */
        TargetVocabularyRead: {
            /** Bucket */
            bucket?: string | null;
            /** Example Sentence */
            example_sentence?: string | null;
            /** Example Translation */
            example_translation?: string | null;
            /** Priority Score */
            priority_score?: number | null;
            /** Scheduler */
            scheduler?: string | null;
            /** Translation */
            translation?: string | null;
            /** Word */
            word: string;
            /** Word Id */
            word_id: number;
        } & {
            [key: string]: unknown;
        };
        /**
         * TargetWordRead
         * @description Metadata about a vocabulary item targeted in a turn.
         */
        TargetWordRead: {
            /** Familiarity */
            familiarity?: ("new" | "learning" | "familiar") | null;
            /** Hint Sentence */
            hint_sentence?: string | null;
            /** Hint Translation */
            hint_translation?: string | null;
            /** Is New */
            is_new: boolean;
            /** Translation */
            translation?: string | null;
            /** Word */
            word: string;
            /** Word Id */
            word_id: number;
        };
        /**
         * TaskOutcome
         * @enum {string}
         */
        TaskOutcome: "met" | "partially_met" | "not_yet" | "unscored";
        /** TextAttemptInput */
        TextAttemptInput: {
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            mode: "text";
            /** Text */
            text: string;
        };
        /**
         * ThreadExchange
         * @description WP-89 «Le fil»: one exchange of the reply conversation, as it happened.
         *
         *     ``character_fr`` is the character's answer to ``learner_fr``; ``correction``
         *     is the one public correction that turn earned, if any. Additive to contract
         *     v1: a reloaded client redraws the conversation from it.
         */
        ThreadExchange: {
            /** Character Fr */
            character_fr: string;
            /** Character Lines */
            character_lines: components["schemas"]["ThreadLine"][];
            correction: components["schemas"]["JourneyCorrection"] | null;
            /** Learner Fr */
            learner_fr: string;
            prompt_line: components["schemas"]["ThreadLine"] | null;
            /**
             * Unchecked
             * @default false
             */
            unchecked: boolean;
        };
        /**
         * ThreadLine
         * @description One spoken line of a many-voiced reply: who says it and what.
         */
        ThreadLine: {
            /** Speaker Id */
            speaker_id: string | null;
            /** Speaker Name */
            speaker_name: string | null;
            /** Text Fr */
            text_fr: string;
        };
        /** TilesAttemptInput */
        TilesAttemptInput: {
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            mode: "tiles";
            /** Tile Ids */
            tile_ids?: string[];
        };
        /**
         * TimeExtension
         * @description WP-128 — one optional extension of the day, with its own estimate.
         *
         *     ``words`` (the drill), ``letter`` (one Courrier reply), ``forge`` (La Forge's
         *     block), ``reading`` (the «Lecture») and ``desk`` (a Revue desk). None of them
         *     is part of the core the rhythm budgets, and none is a completion requirement.
         *     ``in_day``: planned inside today's journey (Soutenu/Intensif's folded forge
         *     and «Lecture», a desk); otherwise an activity of its own, offered beside it.
         */
        TimeExtension: {
            /**
             * In Day
             * @default false
             */
            in_day: boolean;
            /**
             * Kind
             * @enum {string}
             */
            kind: "words" | "letter" | "forge" | "reading" | "desk";
            /** Seconds */
            seconds: number;
        };
        /** TodayEnvelope */
        TodayEnvelope: {
            absence: components["schemas"]["AbsenceView"] | null;
            available: components["schemas"]["ScenarioDescriptor"] | null;
            because: components["schemas"]["JourneyBecause"] | null;
            /**
             * Contract Version
             * @default 1
             * @constant
             */
            contract_version: 1;
            /**
             * Control Language
             * @enum {string}
             */
            control_language: "en" | "de" | "fr";
            /** Enabled */
            enabled: boolean;
            forge: components["schemas"]["ForgeEntry"] | null;
            headline: components["schemas"]["EpisodeHeadline"] | null;
            interlude: components["schemas"]["InterludeView"] | null;
            /**
             * Is Warm
             * @default false
             */
            is_warm: boolean;
            journey: components["schemas"]["JourneySnapshot"] | null;
            /** Learner Level */
            learner_level: string | null;
            legacy_resume: components["schemas"]["LegacyResume"] | null;
            /**
             * Local Date
             * Format: date
             */
            local_date: string;
            /**
             * Missed Days
             * @default 0
             */
            missed_days: number;
            /**
             * Practice Href
             * @default /atelier?mode=practice
             */
            practice_href: string;
            season_premiere: components["schemas"]["SeasonPremiereView"] | null;
            session: components["schemas"]["DaySession"] | null;
            streak: components["schemas"]["StreakView"] | null;
            time_estimate: components["schemas"]["DayTimeEstimate"] | null;
            /** Timezone */
            timezone: string;
        };
        /**
         * Token
         * @description Token response returned after successful authentication.
         */
        Token: {
            /** Access Token */
            access_token: string;
            /** Refresh Token */
            refresh_token: string;
            /**
             * Token Type
             * @default bearer
             */
            token_type?: string;
        };
        /** TranslateRequest */
        TranslateRequest: {
            /** Text */
            text: string;
        };
        /**
         * TTSRequest
         * @description Request body for text-to-speech.
         */
        TTSRequest: {
            /** Provider */
            provider?: string | null;
            /** Text */
            text: string;
            /**
             * Voice
             * @description Voice ID or name (e.g. nova, Rachel)
             * @default nova
             */
            voice?: string;
        };
        /** TurnRequest */
        TurnRequest: {
            /**
             * Mode
             * @default text
             */
            mode?: string;
            /**
             * Text
             * @default
             */
            text?: string;
            /** Turn Index */
            turn_index: number;
        };
        /**
         * UnifiedQueueItem
         * @description Cross-mode learning item returned by the unified SRS queue.
         */
        UnifiedQueueItem: {
            /** Display Subtitle */
            display_subtitle: string;
            /** Display Title */
            display_title: string;
            /** Due Since Days */
            due_since_days: number;
            /** Estimated Seconds */
            estimated_seconds: number;
            /** Id */
            id: string;
            /** Item Type */
            item_type: string;
            /** Level */
            level: string;
            /** Metadata */
            metadata?: {
                [key: string]: unknown;
            };
            /** Original Id */
            original_id?: string | number | null;
            /** Priority Score */
            priority_score: number;
        };
        /**
         * UnifiedQueueResponse
         * @description Unified SRS queue response.
         */
        UnifiedQueueResponse: {
            /** Interleaving Mode */
            interleaving_mode: string;
            /** Queue */
            queue: components["schemas"]["UnifiedQueueItem"][];
            summary: components["schemas"]["UnifiedQueueSummary"];
            /** Time Budget Minutes */
            time_budget_minutes?: number | null;
        };
        /**
         * UnifiedQueueSummary
         * @description Unified workload summary across vocabulary, grammar, and errata.
         */
        UnifiedQueueSummary: {
            /** By Type */
            by_type: {
                [key: string]: components["schemas"]["UnifiedQueueTypeSummary"];
            };
            /** Estimated Minutes */
            estimated_minutes: number;
            /** Total Due */
            total_due: number;
            /**
             * Total New
             * @default 0
             */
            total_new?: number;
        };
        /**
         * UnifiedQueueTypeSummary
         * @description Due-count summary for one SRS item type.
         */
        UnifiedQueueTypeSummary: {
            /** Due */
            due: number;
            /** Minutes */
            minutes: number;
            /**
             * New
             * @default 0
             */
            new?: number;
        };
        /**
         * UserCreate
         * @description Schema for user registration input.
         *
         *     WP-75: email and password are the only required fields. Every profile field
         *     has a default (``UserBase``) and moves to Réglages; ``starting_point`` is
         *     the one question sign-up still asks.
         */
        UserCreate: {
            /**
             * Achievement Notifications
             * @default true
             */
            achievement_notifications?: boolean;
            /**
             * Auto Play Pronunciation
             * @default true
             */
            auto_play_pronunciation?: boolean;
            /**
             * Cefr Estimate
             * @default A1.1
             */
            cefr_estimate?: string;
            /** Cefr Estimate Payload */
            cefr_estimate_payload?: {
                [key: string]: unknown;
            } | null;
            /**
             * Cefr Target Level
             * @default A1.2
             */
            cefr_target_level?: string;
            /**
             * Daily Goal Minutes
             * @default 10
             */
            daily_goal_minutes?: number;
            /**
             * Daily Goal Xp
             * @default 50
             */
            daily_goal_xp?: number;
            /** Default Vocab Direction */
            default_vocab_direction?: string | null;
            /**
             * Email
             * Format: email
             */
            email: string;
            /**
             * Font Size
             * @default medium
             */
            font_size?: string;
            /** Full Name */
            full_name?: string | null;
            /**
             * Grammar Correction Level
             * @default moderate
             */
            grammar_correction_level?: string;
            /**
             * Interests
             * @description Comma-separated interest topics for personalized content
             * @default
             */
            interests?: string;
            /**
             * Learning Motivation
             * @default
             */
            learning_motivation?: string;
            /**
             * Max Reviews Per Day
             * @default 200
             */
            max_reviews_per_day?: number;
            /**
             * Native Language
             * @default en
             */
            native_language?: string;
            /**
             * New Words Per Day
             * @default 10
             */
            new_words_per_day?: number;
            /**
             * Notifications Enabled
             * @default true
             */
            notifications_enabled?: boolean;
            /** Password */
            password: string;
            /**
             * Practice Reminders
             * @default true
             */
            practice_reminders?: boolean;
            /** Preferred Session Time */
            preferred_session_time?: string | null;
            /**
             * Proficiency Level
             * @default beginner
             */
            proficiency_level?: string;
            /**
             * Reminder Time
             * @default 09:00
             */
            reminder_time?: string;
            /**
             * Serial Edition Notifications
             * @default true
             */
            serial_edition_notifications?: boolean;
            /**
             * Show Grammar Explanations
             * @default true
             */
            show_grammar_explanations?: boolean;
            /**
             * Speaking Comfort
             * @default warming_up
             */
            speaking_comfort?: string;
            /** Starting Point */
            starting_point?: ("new" | "some" | "comfortable" | "confident" | "advanced") | null;
            /**
             * Streak Notifications
             * @default true
             */
            streak_notifications?: boolean;
            /**
             * Target Language
             * @default fr
             */
            target_language?: string;
            /**
             * Text To Speech Enabled
             * @default true
             */
            text_to_speech_enabled?: boolean;
            /**
             * Theme
             * @default system
             */
            theme?: string;
            /**
             * Tts Speed
             * @default 1.0
             */
            tts_speed?: string;
            /**
             * Voice Input Enabled
             * @default true
             */
            voice_input_enabled?: boolean;
            /**
             * Weekly Email Summary
             * @default true
             */
            weekly_email_summary?: boolean;
        };
        /**
         * UserEmailChange
         * @description Email change payload for the current user.
         */
        UserEmailChange: {
            /** Current Password */
            current_password: string;
            /**
             * New Email
             * Format: email
             */
            new_email: string;
        };
        /**
         * UserLogin
         * @description Schema for user login request.
         */
        UserLogin: {
            /**
             * Email
             * Format: email
             */
            email: string;
            /** Password */
            password: string;
        };
        /**
         * UserPasswordChange
         * @description Password change payload for the current user.
         */
        UserPasswordChange: {
            /** Current Password */
            current_password: string;
            /** New Password */
            new_password: string;
        };
        /**
         * UserRead
         * @description Schema returned after user registration or retrieval.
         */
        UserRead: {
            /**
             * Achievement Notifications
             * @default true
             */
            achievement_notifications?: boolean;
            /**
             * Address Preference
             * @default neutral
             * @enum {string}
             */
            address_preference?: "feminine" | "masculine" | "neutral";
            /**
             * Auto Play Pronunciation
             * @default true
             */
            auto_play_pronunciation?: boolean;
            /**
             * Cefr Estimate
             * @default A1.1
             */
            cefr_estimate?: string;
            /** Cefr Estimate Payload */
            cefr_estimate_payload?: {
                [key: string]: unknown;
            } | null;
            /**
             * Cefr Target Level
             * @default A1.2
             */
            cefr_target_level?: string;
            /** Current Streak */
            current_streak: number;
            /**
             * Daily Goal Minutes
             * @default 10
             */
            daily_goal_minutes?: number;
            /**
             * Daily Goal Xp
             * @default 50
             */
            daily_goal_xp?: number;
            /** Default Vocab Direction */
            default_vocab_direction?: string | null;
            /**
             * Email
             * Format: email
             */
            email: string;
            /**
             * Font Size
             * @default medium
             */
            font_size?: string;
            /** Full Name */
            full_name?: string | null;
            /**
             * Grammar Correction Level
             * @default moderate
             */
            grammar_correction_level?: string;
            /**
             * Id
             * Format: uuid
             */
            id: string;
            /**
             * Interests
             * @description Comma-separated interest topics for personalized content
             * @default
             */
            interests?: string;
            /** Is Active */
            is_active: boolean;
            /** Is Verified */
            is_verified: boolean;
            /** Last Activity Date */
            last_activity_date: string | null;
            /**
             * Learning Motivation
             * @default
             */
            learning_motivation?: string;
            /** Level */
            level: number;
            /** Longest Streak */
            longest_streak: number;
            /**
             * Max Reviews Per Day
             * @default 200
             */
            max_reviews_per_day?: number;
            /**
             * Native Language
             * @default en
             */
            native_language?: string;
            /**
             * New Words Per Day
             * @default 10
             */
            new_words_per_day?: number;
            /**
             * Notifications Enabled
             * @default true
             */
            notifications_enabled?: boolean;
            /** Pending Email */
            pending_email?: string | null;
            /**
             * Practice Reminders
             * @default true
             */
            practice_reminders?: boolean;
            /** Preferred Session Time */
            preferred_session_time?: string | null;
            /**
             * Proficiency Level
             * @default beginner
             */
            proficiency_level?: string;
            /**
             * Reminder Time
             * @default 09:00
             */
            reminder_time?: string;
            /**
             * Role
             * @default user
             */
            role?: string;
            /**
             * Serial Edition Notifications
             * @default true
             */
            serial_edition_notifications?: boolean;
            /**
             * Serial Onboarding Seen
             * @default false
             */
            serial_onboarding_seen?: boolean;
            /**
             * Show Grammar Explanations
             * @default true
             */
            show_grammar_explanations?: boolean;
            /**
             * Speaking Comfort
             * @default warming_up
             */
            speaking_comfort?: string;
            /**
             * Streak Notifications
             * @default true
             */
            streak_notifications?: boolean;
            /** Subscription Expires At */
            subscription_expires_at: string | null;
            /** Subscription Tier */
            subscription_tier: string;
            /**
             * Target Language
             * @default fr
             */
            target_language?: string;
            /**
             * Text To Speech Enabled
             * @default true
             */
            text_to_speech_enabled?: boolean;
            /**
             * Theme
             * @default system
             */
            theme?: string;
            /** Total Xp */
            total_xp: number;
            /**
             * Tts Speed
             * @default 1.0
             */
            tts_speed?: string;
            /**
             * Voice Input Enabled
             * @default true
             */
            voice_input_enabled?: boolean;
            /**
             * Weekly Email Summary
             * @default true
             */
            weekly_email_summary?: boolean;
        };
        /**
         * UserSettingsRead
         * @description Current account, learning, notification, appearance, audio, and grammar settings.
         */
        UserSettingsRead: {
            /** Achievement Notifications */
            achievement_notifications: boolean;
            /**
             * Address Preference
             * @default neutral
             * @enum {string}
             */
            address_preference?: "feminine" | "masculine" | "neutral";
            /** Auto Play Pronunciation */
            auto_play_pronunciation: boolean;
            /**
             * Cefr Estimate
             * @default A1.1
             */
            cefr_estimate?: string;
            /** Cefr Estimate Payload */
            cefr_estimate_payload?: {
                [key: string]: unknown;
            } | null;
            /**
             * Cefr Target Level
             * @default A1.2
             */
            cefr_target_level?: string;
            /** Daily Goal Minutes */
            daily_goal_minutes: number;
            /** Daily Goal Xp */
            daily_goal_xp: number;
            /** Daily Pace */
            daily_pace?: ("ruhig" | "normal" | "schnell") | null;
            /** Default Vocab Direction */
            default_vocab_direction: string;
            /**
             * Email
             * Format: email
             */
            email: string;
            /** Episode Audio Enabled */
            episode_audio_enabled?: boolean;
            /** Font Size */
            font_size: string;
            /** Full Name */
            full_name?: string | null;
            /** Grammar Correction Level */
            grammar_correction_level: string;
            /**
             * Id
             * Format: uuid
             */
            id: string;
            /** Interests */
            interests: string;
            /** Is Active */
            is_active: boolean;
            /** Is Verified */
            is_verified: boolean;
            /** Learning Motivation */
            learning_motivation: string;
            /**
             * Max Reviews Per Day
             * @default 200
             */
            max_reviews_per_day?: number;
            /** Native Language */
            native_language: string;
            /** New Words Per Day */
            new_words_per_day: number;
            /** Notifications Enabled */
            notifications_enabled: boolean;
            /** Pending Email */
            pending_email?: string | null;
            /** Practice Reminders */
            practice_reminders: boolean;
            /** Preferred Session Time */
            preferred_session_time?: string | null;
            /** Proficiency Level */
            proficiency_level: string;
            /** Reminder Time */
            reminder_time: string;
            /**
             * Rhythm
             * @default regulier
             * @enum {string}
             */
            rhythm?: "leger" | "regulier" | "soutenu" | "intensif";
            /** Role */
            role: string;
            /** Serial Edition Notifications */
            serial_edition_notifications: boolean;
            /** Show Grammar Explanations */
            show_grammar_explanations: boolean;
            /** Speaking Comfort */
            speaking_comfort: string;
            /** Streak Notifications */
            streak_notifications: boolean;
            /** Target Language */
            target_language: string;
            /** Text To Speech Enabled */
            text_to_speech_enabled: boolean;
            /** Theme */
            theme: string;
            /**
             * Timezone
             * @default Europe/Paris
             */
            timezone?: string | null;
            /** Tts Speed */
            tts_speed: string;
            /** Updated At */
            updated_at?: string | null;
            /** Voice Input Enabled */
            voice_input_enabled: boolean;
            /** Weekly Email Summary */
            weekly_email_summary: boolean;
        };
        /**
         * UserSettingsUpdate
         * @description Partial settings update payload for the current user.
         */
        UserSettingsUpdate: {
            /** Achievement Notifications */
            achievement_notifications?: boolean | null;
            /** Address Preference */
            address_preference?: ("feminine" | "masculine" | "neutral") | null;
            /** Auto Play Pronunciation */
            auto_play_pronunciation?: boolean | null;
            /** Cefr Target Level */
            cefr_target_level?: string | null;
            /** Daily Goal Minutes */
            daily_goal_minutes?: number | null;
            /** Daily Goal Xp */
            daily_goal_xp?: number | null;
            /** Daily Pace */
            daily_pace?: ("ruhig" | "normal" | "schnell") | null;
            /** Default Vocab Direction */
            default_vocab_direction?: ("fr_to_de" | "de_to_fr" | "fr_to_en" | "en_to_fr" | "mixed") | null;
            /** Font Size */
            font_size?: ("small" | "medium" | "large") | null;
            /** Full Name */
            full_name?: string | null;
            /** Grammar Correction Level */
            grammar_correction_level?: ("strict" | "moderate" | "lenient") | null;
            /** Interests */
            interests?: string | null;
            /** Learning Motivation */
            learning_motivation?: string | null;
            /** Max Reviews Per Day */
            max_reviews_per_day?: number | null;
            /** Native Language */
            native_language?: string | null;
            /** New Words Per Day */
            new_words_per_day?: number | null;
            /** Notifications Enabled */
            notifications_enabled?: boolean | null;
            /** Practice Reminders */
            practice_reminders?: boolean | null;
            /** Preferred Session Time */
            preferred_session_time?: string | null;
            /** Proficiency Level */
            proficiency_level?: ("beginner" | "A1" | "A2" | "B1" | "B2" | "C1" | "C2") | null;
            /** Reminder Time */
            reminder_time?: string | null;
            /** Rhythm */
            rhythm?: ("leger" | "regulier" | "soutenu" | "intensif") | null;
            /** Serial Edition Notifications */
            serial_edition_notifications?: boolean | null;
            /** Show Grammar Explanations */
            show_grammar_explanations?: boolean | null;
            /** Speaking Comfort */
            speaking_comfort?: ("warming_up" | "ready" | "confident") | null;
            /** Streak Notifications */
            streak_notifications?: boolean | null;
            /** Target Language */
            target_language?: string | null;
            /** Text To Speech Enabled */
            text_to_speech_enabled?: boolean | null;
            /** Theme */
            theme?: ("light" | "dark" | "system") | null;
            /** Timezone */
            timezone?: string | null;
            /** Tts Speed */
            tts_speed?: string | null;
            /** Voice Input Enabled */
            voice_input_enabled?: boolean | null;
            /** Weekly Email Summary */
            weekly_email_summary?: boolean | null;
        };
        /**
         * UserUpdate
         * @description Schema for partial updates to the current user profile.
         */
        UserUpdate: {
            /** Achievement Notifications */
            achievement_notifications?: boolean | null;
            /** Address Preference */
            address_preference?: ("feminine" | "masculine" | "neutral") | null;
            /** Auto Play Pronunciation */
            auto_play_pronunciation?: boolean | null;
            /** Cefr Target Level */
            cefr_target_level?: string | null;
            /** Daily Goal Minutes */
            daily_goal_minutes?: number | null;
            /** Daily Goal Xp */
            daily_goal_xp?: number | null;
            /** Default Vocab Direction */
            default_vocab_direction?: string | null;
            /** Font Size */
            font_size?: string | null;
            /** Full Name */
            full_name?: string | null;
            /** Grammar Correction Level */
            grammar_correction_level?: string | null;
            /** Interests */
            interests?: string | null;
            /** Learning Motivation */
            learning_motivation?: string | null;
            /** Max Reviews Per Day */
            max_reviews_per_day?: number | null;
            /** Native Language */
            native_language?: string | null;
            /** New Words Per Day */
            new_words_per_day?: number | null;
            /** Notifications Enabled */
            notifications_enabled?: boolean | null;
            /** Practice Reminders */
            practice_reminders?: boolean | null;
            /** Preferred Session Time */
            preferred_session_time?: string | null;
            /** Proficiency Level */
            proficiency_level?: string | null;
            /** Reminder Time */
            reminder_time?: string | null;
            /** Serial Edition Notifications */
            serial_edition_notifications?: boolean | null;
            /** Show Grammar Explanations */
            show_grammar_explanations?: boolean | null;
            /** Speaking Comfort */
            speaking_comfort?: string | null;
            /** Streak Notifications */
            streak_notifications?: boolean | null;
            /** Target Language */
            target_language?: string | null;
            /** Text To Speech Enabled */
            text_to_speech_enabled?: boolean | null;
            /** Theme */
            theme?: string | null;
            /** Tts Speed */
            tts_speed?: string | null;
            /** Voice Input Enabled */
            voice_input_enabled?: boolean | null;
            /** Weekly Email Summary */
            weekly_email_summary?: boolean | null;
        };
        /** ValidationError */
        ValidationError: {
            /** Location */
            loc: (string | number)[];
            /** Message */
            msg: string;
            /** Error Type */
            type: string;
        };
        /** VerdictEditView */
        VerdictEditView: {
            /**
             * By
             * @default model
             * @enum {string}
             */
            by?: "key" | "model" | "rules";
            /** End */
            end: number;
            /**
             * Note
             * @default
             */
            note?: string;
            /** Replacement */
            replacement: string;
            /** Rule Id */
            rule_id?: string | null;
            /** Span */
            span: string;
            /** Start */
            start: number;
        };
        /** VerdictView */
        VerdictView: {
            /**
             * Call
             * @enum {string}
             */
            call: "ok" | "empty" | "failed" | "pending" | "not_called";
            /**
             * Checked By
             * @enum {string}
             */
            checked_by: "key" | "model" | "rules" | "none";
            /** Checked Since */
            checked_since?: string | null;
            /** Corrected */
            corrected?: string | null;
            /** Counts */
            counts: boolean;
            /** Edits */
            edits?: components["schemas"]["VerdictEditView"][];
            /** Failure */
            failure?: ("timeout" | "provider_error" | "invalid_output" | "no_model" | "no_check_target") | null;
            /**
             * Outcome
             * @enum {string}
             */
            outcome: "right" | "partly" | "not_yet" | "not_checked";
            /**
             * Retryable
             * @default false
             */
            retryable?: boolean;
        };
        /** VignettesResponse */
        VignettesResponse: {
            /** Vignettes */
            vignettes: components["schemas"]["VignetteView"][];
        };
        /**
         * VignetteView
         * @description One minted vignette with everything the stamp needs.
         */
        VignetteView: {
            /** Dossier Id */
            dossier_id: string;
            /** Headline Fr */
            headline_fr: string;
            /** Id */
            id: string;
            /** Kept Contribution */
            kept_contribution: boolean;
            /**
             * Minted At
             * Format: date-time
             */
            minted_at: string;
            /** Pictogram Svg */
            pictogram_svg: string;
            /** Place Label Fr */
            place_label_fr: string;
            /**
             * Ring
             * @enum {string}
             */
            ring: "headline" | "question" | "report";
            /** Session Id */
            session_id: string;
            /** Week */
            week: string;
        };
        /**
         * VocabularyBiographyEvent
         * @description One entry in the word's memory thread.
         */
        VocabularyBiographyEvent: {
            /** Description */
            description?: string | null;
            /** Event Type */
            event_type: string;
            /** Id */
            id: string;
            /** Label */
            label: string;
            /** Metadata */
            metadata?: {
                [key: string]: unknown;
            };
            /** Occurred At */
            occurred_at?: string | null;
            /** Source Id */
            source_id?: string | null;
            /** Source Type */
            source_type: string;
        };
        /**
         * VocabularyBiographyExample
         * @description One remembered or dictionary-backed example for a vocabulary word.
         */
        VocabularyBiographyExample: {
            /** Occurred At */
            occurred_at?: string | null;
            /** Sentence */
            sentence: string;
            /**
             * Source
             * @default dictionary
             */
            source?: string;
            /** Translation */
            translation?: string | null;
        };
        /**
         * VocabularyBiographyOrigin
         * @description Where a word first enters the learner-facing system.
         */
        VocabularyBiographyOrigin: {
            /** Created At */
            created_at?: string | null;
            /** Deck Name */
            deck_name?: string | null;
            /** Frequency Rank */
            frequency_rank?: number | null;
            /**
             * Imported
             * @default false
             */
            imported?: boolean;
            /** Label */
            label: string;
            /**
             * Source Type
             * @default deck
             */
            source_type?: string;
        };
        /**
         * VocabularyBiographyProgress
         * @description Human-readable SRS state for a word biography.
         */
        VocabularyBiographyProgress: {
            /** Difficulty */
            difficulty?: number | null;
            /** Due At */
            due_at?: string | null;
            /**
             * Fragility Label
             * @default New thread
             */
            fragility_label?: string;
            /**
             * Fragility Level
             * @default new
             */
            fragility_level?: string;
            /** Fragility Reason */
            fragility_reason?: string | null;
            /** Interval Days */
            interval_days?: number | null;
            /**
             * Lapses
             * @default 0
             */
            lapses?: number;
            /** Last Review */
            last_review?: string | null;
            /** Next Review */
            next_review?: string | null;
            /** Phase */
            phase?: string | null;
            /**
             * Proficiency Score
             * @default 0
             */
            proficiency_score?: number;
            /** Progress Id */
            progress_id?: string | null;
            /**
             * Reps
             * @default 0
             */
            reps?: number;
            /** Retrievability */
            retrievability?: number | null;
            /** Scheduled Days */
            scheduled_days?: number | null;
            /** Scheduler */
            scheduler?: string | null;
            /** Stability */
            stability?: number | null;
            /**
             * State
             * @default new
             */
            state?: string;
            /**
             * Times Seen
             * @default 0
             */
            times_seen?: number;
            /**
             * Times Used Correctly
             * @default 0
             */
            times_used_correctly?: number;
            /**
             * Times Used Incorrectly
             * @default 0
             */
            times_used_incorrectly?: number;
        };
        /**
         * VocabularyBiographyResponse
         * @description A compact, resilient biography for a vocabulary word.
         */
        VocabularyBiographyResponse: {
            /**
             * Context Event Count
             * @default 0
             */
            context_event_count?: number;
            /** Examples */
            examples?: components["schemas"]["VocabularyBiographyExample"][];
            /**
             * Linked Errata Count
             * @default 0
             */
            linked_errata_count?: number;
            origin: components["schemas"]["VocabularyBiographyOrigin"];
            progress: components["schemas"]["VocabularyBiographyProgress"];
            /** Revisited In */
            revisited_in?: components["schemas"]["VocabularyBiographyRevisit"][];
            /** Timeline */
            timeline?: components["schemas"]["VocabularyBiographyEvent"][];
            word: components["schemas"]["VocabularyWordRead"];
        };
        /**
         * VocabularyBiographyRevisit
         * @description WP-93 «revu dans l'épisode du 12»: a story page that brought the word back.
         */
        VocabularyBiographyRevisit: {
            /** Date */
            date: string;
            /** Scene Id */
            scene_id?: string | null;
            /** Scene Title Fr */
            scene_title_fr: string;
        };
        /** VocabularyCreditSummary */
        VocabularyCreditSummary: {
            /**
             * Missed Target
             * @default 0
             */
            missed_target?: number;
            /**
             * Produced Correct
             * @default 0
             */
            produced_correct?: number;
            /**
             * Produced Incorrect
             * @default 0
             */
            produced_incorrect?: number;
            /**
             * Recognized
             * @default 0
             */
            recognized?: number;
            /**
             * Seen Context
             * @default 0
             */
            seen_context?: number;
        } & {
            [key: string]: unknown;
        };
        /**
         * VocabularyDueContextResponse
         * @description Bucketed due-context vocabulary for mobile practice surfaces.
         */
        VocabularyDueContextResponse: {
            /**
             * Algorithm
             * @default fsrs_retrievability_v1
             */
            algorithm?: string;
            /** Deck Order */
            deck_order?: number[];
            /** Due Words */
            due_words: components["schemas"]["VocabularyRecommendationItem"][];
            /** Fragile Words */
            fragile_words: components["schemas"]["VocabularyRecommendationItem"][];
            /** Linked Words */
            linked_words: components["schemas"]["VocabularyRecommendationItem"][];
            /** New Words */
            new_words: components["schemas"]["VocabularyRecommendationItem"][];
            /** New Words Left Today */
            new_words_left_today?: number | null;
            summary: components["schemas"]["VocabularyDueContextSummary"];
            /** Topic Compatible Words */
            topic_compatible_words: components["schemas"]["VocabularyRecommendationItem"][];
        };
        /**
         * VocabularyDueContextSummary
         * @description Selected counts for a contextual vocabulary review bundle.
         */
        VocabularyDueContextSummary: {
            /** Due */
            due: number;
            /** Due Total */
            due_total?: number | null;
            /** Fragile */
            fragile: number;
            /** Linked */
            linked: number;
            /** New */
            new: number;
            /** Topic Compatible */
            topic_compatible: number;
            /** Total */
            total: number;
        };
        /** VocabularyEventRead */
        VocabularyEventRead: {
            /** Event Type */
            event_type: string;
            /** Reason */
            reason?: string | null;
            /** Word Id */
            word_id: number;
        } & {
            [key: string]: unknown;
        };
        /**
         * VocabularyHeatmapEntry
         * @description Vocabulary mastery bin.
         */
        VocabularyHeatmapEntry: {
            /** Count */
            count: number;
            /** State */
            state: string;
        };
        /**
         * VocabularyHeatmapResponse
         * @description Heatmap payload summarising vocabulary states.
         */
        VocabularyHeatmapResponse: {
            /** States */
            states?: components["schemas"]["VocabularyHeatmapEntry"][];
            /** Total */
            total: number;
        };
        /**
         * VocabularyListResponse
         * @description Paginated vocabulary response payload.
         */
        VocabularyListResponse: {
            /** Items */
            items: components["schemas"]["VocabularyWordRead"][];
            /** Total */
            total: number;
        };
        /**
         * VocabularyMasteryMapCell
         * @description One tiny cell in the French 5000 mastery map.
         */
        VocabularyMasteryMapCell: {
            /** Frequency Rank */
            frequency_rank?: number | null;
            /**
             * Is Due
             * @default false
             */
            is_due?: boolean;
            /**
             * Lapses
             * @default 0
             */
            lapses?: number;
            /** Mastery State */
            mastery_state: string;
            /**
             * Proficiency Score
             * @default 0
             */
            proficiency_score?: number;
            /** Word */
            word: string;
            /** Word Id */
            word_id: number;
        };
        /**
         * VocabularyMasteryMapResponse
         * @description Typographic map of the imported French 5000 deck.
         */
        VocabularyMasteryMapResponse: {
            /** Cells */
            cells: components["schemas"]["VocabularyMasteryMapCell"][];
            /**
             * Deck Label
             * @default French 5000
             */
            deck_label?: string;
            summary: components["schemas"]["VocabularyMasteryMapSummary"];
        };
        /**
         * VocabularyMasteryMapSummary
         * @description Aggregate counts for the French 5000 mastery map.
         */
        VocabularyMasteryMapSummary: {
            /** Building */
            building: number;
            /** Due */
            due: number;
            /** Fragile */
            fragile: number;
            /** Mastered */
            mastered: number;
            /** New */
            new: number;
            /** Solid */
            solid: number;
            /** Total */
            total: number;
        };
        /**
         * VocabularyRecommendationItem
         * @description Vocabulary card selected for today's SRS work.
         */
        VocabularyRecommendationItem: {
            /** Bucket */
            bucket: string;
            /** Deck Name */
            deck_name?: string | null;
            /** Difficulty */
            difficulty?: number | null;
            /** Direction */
            direction?: string | null;
            /** Due At */
            due_at?: string | null;
            /** Episodic Anchor */
            episodic_anchor?: {
                [key: string]: unknown;
            } | null;
            /** Example Form */
            example_form?: string | null;
            /** Example Sentence */
            example_sentence?: string | null;
            /** Example Translation */
            example_translation?: string | null;
            /** Gender */
            gender?: string | null;
            /** Interval Days */
            interval_days?: number | null;
            /**
             * Is New
             * @default false
             */
            is_new?: boolean;
            /**
             * Kept Word
             * @default false
             */
            kept_word?: boolean;
            /** Ladder */
            ladder?: string | null;
            /** Language */
            language: string;
            /**
             * Lapses
             * @default 0
             */
            lapses?: number;
            /** Last Review */
            last_review?: string | null;
            /**
             * Leech
             * @default false
             */
            leech?: boolean;
            /** Next Review */
            next_review?: string | null;
            /** Number */
            number?: string | null;
            /** Part Of Speech */
            part_of_speech?: string | null;
            /** Phase */
            phase?: string | null;
            /** Priority Score */
            priority_score: number;
            /**
             * Proficiency Score
             * @default 0
             */
            proficiency_score?: number;
            /** Progress Id */
            progress_id?: string | null;
            /** Recommendation Reason */
            recommendation_reason?: {
                [key: string]: unknown;
            } | null;
            /** Rescue Cue */
            rescue_cue?: {
                [key: string]: unknown;
            } | null;
            /** Retrievability */
            retrievability?: number | null;
            /** Scene Cue */
            scene_cue?: {
                [key: string]: unknown;
            } | null;
            /**
             * Scene Word
             * @default false
             */
            scene_word?: boolean;
            /** Scheduled Days */
            scheduled_days?: number | null;
            /** Scheduler */
            scheduler?: string | null;
            /** Stability */
            stability?: number | null;
            /** State */
            state: string;
            /** Topic Tags */
            topic_tags?: string[];
            /** Translation */
            translation?: string | null;
            /** Translation Language */
            translation_language?: string | null;
            translations: components["schemas"]["VocabularyRecommendationTranslations"];
            /** Word */
            word: string;
            /** Word Id */
            word_id: number;
        };
        /**
         * VocabularyRecommendationResponse
         * @description Ranked vocabulary recommendations for the daily learning loop.
         */
        VocabularyRecommendationResponse: {
            /**
             * Algorithm
             * @default fsrs_retrievability_v1
             */
            algorithm?: string;
            /** Items */
            items: components["schemas"]["VocabularyRecommendationItem"][];
            summary: components["schemas"]["VocabularyRecommendationSummary"];
        };
        /**
         * VocabularyRecommendationSummary
         * @description Counts for each recommendation bucket.
         */
        VocabularyRecommendationSummary: {
            /** Due */
            due: number;
            /** Fragile */
            fragile: number;
            /** New */
            new: number;
            /** Total */
            total: number;
        };
        /**
         * VocabularyRecommendationTranslations
         * @description Translation hints for a recommended vocabulary item.
         */
        VocabularyRecommendationTranslations: {
            /** De */
            de?: string | null;
            /** En */
            en?: string | null;
            /** Fr */
            fr?: string | null;
        };
        /**
         * VocabularyWordRead
         * @description Representation of a vocabulary word.
         */
        VocabularyWordRead: {
            /** Definition */
            definition?: string | null;
            /** Difficulty Level */
            difficulty_level?: number | null;
            /** English Translation */
            english_translation?: string | null;
            /** Example Sentence */
            example_sentence?: string | null;
            /** Example Translation */
            example_translation?: string | null;
            /** French Translation */
            french_translation?: string | null;
            /** Frequency Rank */
            frequency_rank?: number | null;
            /** Gender */
            gender?: string | null;
            /** German Translation */
            german_translation?: string | null;
            /** Id */
            id: number;
            /** Language */
            language: string;
            /** Normalized Word */
            normalized_word: string;
            /** Number */
            number?: string | null;
            /** Part Of Speech */
            part_of_speech?: string | null;
            /** Topic Tags */
            topic_tags?: string[];
            /** Translation */
            translation?: string | null;
            /** Translation Language */
            translation_language?: string | null;
            /** Usage Notes */
            usage_notes?: string | null;
            /** Word */
            word: string;
        };
        /** VoiceAttemptInput */
        VoiceAttemptInput: {
            /**
             * @description discriminator enum property added by openapi-typescript
             * @enum {string}
             */
            mode: "voice";
            /** Text */
            text: string;
            /** Transcript Ref */
            transcript_ref?: string | null;
        };
        /**
         * WeeklyDossierResponse
         * @description Editorial weekly digest generated from local learning telemetry.
         */
        WeeklyDossierResponse: {
            /** Fragile Threads */
            fragile_threads: components["schemas"]["WeeklyDossierThread"][];
            /** Headline */
            headline: string;
            /** Next Actions */
            next_actions: components["schemas"]["WeeklyDossierThread"][];
            /**
             * Period End
             * Format: date-time
             */
            period_end: string;
            /**
             * Period Start
             * Format: date-time
             */
            period_start: string;
            stats: components["schemas"]["WeeklyDossierStats"];
            /** Strengths */
            strengths: components["schemas"]["WeeklyDossierThread"][];
        };
        /**
         * WeeklyDossierStats
         * @description Deterministic weekly learning stats for the editorial progress mirror.
         */
        WeeklyDossierStats: {
            /**
             * Feuilleton Scenes Completed
             * @default 0
             */
            feuilleton_scenes_completed?: number;
            /**
             * Missions Completed
             * @default 0
             */
            missions_completed?: number;
            /**
             * Repairs Filed
             * @default 0
             */
            repairs_filed?: number;
            /**
             * Story Words Read
             * @default 0
             */
            story_words_read?: number;
            /**
             * Vocabulary Reviews
             * @default 0
             */
            vocabulary_reviews?: number;
            /**
             * Words Produced
             * @default 0
             */
            words_produced?: number;
            /**
             * Words Seen
             * @default 0
             */
            words_seen?: number;
        };
        /**
         * WeeklyDossierThread
         * @description One highlighted strength, fragile item, or suggested next action.
         */
        WeeklyDossierThread: {
            /**
             * Count
             * @default 0
             */
            count?: number;
            /** Subtitle */
            subtitle?: string | null;
            /** Title */
            title: string;
            /**
             * Tone
             * @default neutral
             */
            tone?: string;
        };
        /**
         * WordExposureRequest
         * @description Payload for tracking hint/translation interactions.
         */
        WordExposureRequest: {
            /**
             * Exposure Type
             * @enum {string}
             */
            exposure_type: "hint" | "translation" | "flag";
            /** Word Id */
            word_id: number;
        };
        /** WorldBibleRead */
        WorldBibleRead: {
            /** Cast */
            cast?: {
                [key: string]: unknown;
            }[];
            /** Logline */
            logline?: string | null;
            /** Protagonist */
            protagonist?: {
                [key: string]: unknown;
            };
            /** Register Map */
            register_map?: {
                [key: string]: unknown;
            };
            /** Season Arcs */
            season_arcs?: {
                [key: string]: unknown;
            }[];
            /** Setting */
            setting?: {
                [key: string]: unknown;
            };
        } & {
            [key: string]: unknown;
        };
        /** WorldMarkRead */
        WorldMarkRead: {
            /** Day */
            day?: number | null;
            /** Id */
            id?: string | null;
            /** Kind */
            kind: string;
            /** Location Id */
            location_id?: string | null;
            /**
             * Look
             * @default
             */
            look?: string;
            /** Name Fr */
            name_fr: string;
            /**
             * Said
             * @default 0
             */
            said?: number;
            /**
             * Times
             * @default 1
             */
            times?: number;
        };
        /** WorldOrderRead */
        WorldOrderRead: {
            /** Kind */
            kind: string;
            /** Lives */
            lives: number;
            /** Location Id */
            location_id?: string | null;
            /**
             * Look
             * @default
             */
            look?: string;
            /** Name Fr */
            name_fr: string;
            /**
             * Said
             * @default 0
             */
            said?: number;
            /** Times */
            times: number;
        };
        /** WorldOrdersRead */
        WorldOrdersRead: {
            /** Orders */
            orders: components["schemas"]["WorldOrderRead"][];
            /** Season */
            season: string;
        };
        /** WorldStateRead */
        WorldStateRead: {
            /** Flags */
            flags: {
                [key: string]: unknown;
            };
            /** Marks */
            marks: components["schemas"]["WorldMarkRead"][];
            /** Season */
            season?: string | null;
        };
        /** WriteRequest */
        WriteRequest: {
            /**
             * Text
             * @default
             */
            text?: string;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    list_achievements_api_v1_achievements_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["app__schemas__achievement__AchievementRead"][];
                };
            };
        };
    };
    check_achievements_api_v1_achievements_check_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AchievementUnlockResponse"];
                };
            };
        };
    };
    get_my_achievements_api_v1_achievements_my_get: {
        parameters: {
            query?: {
                /** @description Include locked achievements */
                include_locked?: boolean;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AchievementProgressResponse"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    record_client_error_api_v1_analytics_client_error_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ClientErrorRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    record_anonymous_client_error_api_v1_analytics_client_error_anonymous_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AnonymousClientErrorRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_error_patterns_api_v1_analytics_errors_get: {
        parameters: {
            query?: {
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorPatternsResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_error_list_api_v1_analytics_errors_list_get: {
        parameters: {
            query?: {
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_error_summary_api_v1_analytics_errors_summary_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorSummary"];
                };
            };
        };
    };
    read_pilot_cohorts_api_v1_analytics_pilot_cohorts_get: {
        parameters: {
            query?: {
                include_synthetic?: boolean;
                weeks?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_pilot_daily_api_v1_analytics_pilot_daily_get: {
        parameters: {
            query?: {
                day?: string | null;
                user_id?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_pilot_forge_api_v1_analytics_pilot_forge_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
        };
    };
    read_pilot_gold_api_v1_analytics_pilot_gold_get: {
        parameters: {
            query?: {
                days?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_pilot_memos_api_v1_analytics_pilot_memos_get: {
        parameters: {
            query?: {
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    revoke_pilot_memo_api_v1_analytics_pilot_memos__memo_id__revoke_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                memo_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MemoRevoke"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_pilot_operations_api_v1_analytics_pilot_ops_get: {
        parameters: {
            query?: {
                weeks?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_statistics_api_v1_analytics_statistics_get: {
        parameters: {
            query?: {
                days?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AnalyticsStatisticsResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_streak_api_v1_analytics_streak_get: {
        parameters: {
            query?: {
                window_days?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StreakInfo"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_analytics_summary_api_v1_analytics_summary_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AnalyticsSummary"];
                };
            };
        };
    };
    read_vocabulary_heatmap_api_v1_analytics_vocabulary_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VocabularyHeatmapResponse"];
                };
            };
        };
    };
    get_due_cards_api_v1_anki_due_cards_get: {
        parameters: {
            query?: {
                limit?: number;
                scheduler_type?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    import_anki_cards_api_v1_anki_import_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_import_anki_cards_api_v1_anki_import_post"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AnkiImportResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    import_anki_cards_text_api_v1_anki_import_text_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AnkiImportRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AnkiImportResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    rehydrate_from_last_import_api_v1_anki_rehydrate_post: {
        parameters: {
            query?: {
                deck_name?: string | null;
                preserve_scheduling?: boolean;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AnkiImportResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    submit_anki_review_api_v1_anki_review_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AnkiReviewRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AnkiReviewResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_anki_statistics_api_v1_anki_statistics_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AnkiStatisticsResponse"];
                };
            };
        };
    };
    answer_call_api_v1_appels__call_id__answer_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                call_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    decline_call_api_v1_appels__call_id__decline_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                call_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    hang_up_call_api_v1_appels__call_id__hang_up_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                call_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    say_on_call_api_v1_appels__call_id__say_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                call_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SayRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    call_today_api_v1_appels_today_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
        };
    };
    get_almanac_api_v1_atelier_almanac_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AtelierAlmanacResponse"];
                };
            };
        };
    };
    get_attempt_api_v1_atelier_attempts__attempt_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                attempt_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AtelierAttemptResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    request_attempt_ai_review_api_v1_atelier_attempts__attempt_id__ai_review_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                attempt_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AtelierAttemptResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    repair_attempt_api_v1_atelier_attempts__attempt_id__repair_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                attempt_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AtelierAttemptRepairRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AtelierAttemptResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    reveal_attempt_solution_api_v1_atelier_attempts__attempt_id__reveal_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                attempt_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AtelierAttemptResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    submit_erratum_review_attempt_api_v1_atelier_errata__error_id__attempt_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                error_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AtelierErrataAttemptRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AtelierErrataAttemptResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    review_erratum_api_v1_atelier_errata__error_id__review_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                error_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AtelierErrataReviewRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AtelierErrataReviewResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_erratum_review_task_api_v1_atelier_errata__error_id__task_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                error_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AtelierErrataTaskResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    report_exercise_api_v1_atelier_exercises_report_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AtelierExerciseReportRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AtelierExerciseReportResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    start_eclair_api_v1_atelier_forge_eclair_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EclairStartRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    finish_eclair_api_v1_atelier_forge_eclair__eclair_id__finish_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                eclair_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EclairFinishRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_grammar_map_api_v1_atelier_forge_map_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
        };
    };
    record_grammar_map_opened_api_v1_atelier_forge_map_opened_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    get_forge_session_api_v1_atelier_forge_sessions__session_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_forge_state_api_v1_atelier_forge_state_get: {
        parameters: {
            query?: {
                concept_id?: number[] | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AtelierForgeStateResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    start_test_out_api_v1_atelier_forge_test_out_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AtelierForgeTestOutRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AtelierSessionStartResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    gloss_in_context_api_v1_atelier_gloss_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GlossRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: string;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    start_session_api_v1_atelier_sessions_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["AtelierSessionStartRequest"] | null;
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AtelierSessionStartResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_session_api_v1_atelier_sessions__session_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AtelierSessionStartResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    submit_attempt_api_v1_atelier_sessions__session_id__attempts_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AtelierAttemptRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AtelierAttemptResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    complete_session_api_v1_atelier_sessions__session_id__complete_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AtelierCompleteResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    exit_session_api_v1_atelier_sessions__session_id__exit_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_active_session_api_v1_atelier_sessions_active_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AtelierActiveSessionResponse"];
                };
            };
        };
    };
    get_today_api_v1_atelier_today_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AtelierTodayResponse"];
                };
            };
        };
    };
    translate_for_learner_api_v1_atelier_translate_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TranslateRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: string;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    compose_workshop_plate_api_v1_atelier_workshop_compose_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AtelierWorkshopComposeRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AtelierWorkshopComposeResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    end_audio_session_api_v1_audio_session_end_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AudioSessionEndRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AudioSessionEndResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    respond_to_audio_api_v1_audio_session_respond_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AudioSessionMessageRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AudioSessionMessageResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_audio_scenarios_api_v1_audio_session_scenarios_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    }[];
                };
            };
        };
    };
    start_audio_session_api_v1_audio_session_start_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["AudioSessionStartRequest"] | null;
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AudioSessionStartResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    text_to_speech_api_v1_audio_speak_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TTSRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    transcribe_audio_api_v1_audio_transcribe_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_transcribe_audio_api_v1_audio_transcribe_post"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: string;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    login_api_v1_auth_login_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UserLogin"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Token"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    logout_api_v1_auth_logout_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["LogoutRequest"] | null;
            };
        };
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    confirm_password_reset_api_v1_auth_password_reset_confirm_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PasswordResetConfirm"];
            };
        };
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    request_password_reset_api_v1_auth_password_reset_request_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PasswordResetRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PasswordResetRequestResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    refresh_tokens_api_v1_auth_refresh_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RefreshTokenRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Token"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    register_user_api_v1_auth_register_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UserCreate"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    verify_email_api_v1_auth_verify_email_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EmailVerificationCode"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    resend_verification_email_api_v1_auth_verify_email_resend_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: boolean;
                    };
                };
            };
        };
    };
    read_avatar_api_v1_avatar_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AvatarState"];
                };
            };
        };
    };
    save_avatar_api_v1_avatar_put: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AvatarUpdate"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AvatarState"];
                };
            };
            /** @description An item not unlocked yet: `{"detail": {"code": "avatar_item_locked", "item": …}}` */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_bilan_api_v1_bilan_get: {
        parameters: {
            query?: {
                /** @description Any day of the week asked for (learner-local). */
                week?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Bilan"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_card_api_v1_bilan_card_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BilanCard"];
                };
            };
        };
    };
    get_carnet_api_v1_can_dos_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CarnetResponse"];
                };
            };
        };
    };
    create_journey_api_v1_daily_journeys_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["JourneyCreateRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["JourneySnapshot"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_journey_api_v1_daily_journeys__journey_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                journey_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["JourneySnapshot"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    advance_api_v1_daily_journeys__journey_id__advance_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                journey_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["JourneyAdvanceRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["JourneySnapshot"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    choose_api_v1_daily_journeys__journey_id__choices_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                journey_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["JourneyChoiceRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["JourneyChoiceResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    finish_api_v1_daily_journeys__journey_id__finish_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                journey_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["JourneyFinishRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["JourneySnapshot"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    pause_api_v1_daily_journeys__journey_id__pause_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                journey_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["JourneyRevisionRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["JourneySnapshot"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    resume_api_v1_daily_journeys__journey_id__resume_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                journey_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["JourneyRevisionRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["JourneySnapshot"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    retry_api_v1_daily_journeys__journey_id__retry_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                journey_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["JourneyRetryRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["JourneySnapshot"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    appeal_verdict_api_v1_daily_journeys__journey_id__steps__step_id__appeal_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                journey_id: string;
                step_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AppealView"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    submit_attempt_api_v1_daily_journeys__journey_id__steps__step_id__attempts_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                journey_id: string;
                step_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["JourneyAttemptRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AttemptResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    use_help_api_v1_daily_journeys__journey_id__steps__step_id__help_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                journey_id: string;
                step_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["JourneyHelpRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HelpResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    speak_step_line_api_v1_daily_journeys__journey_id__steps__step_id__line_audio_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                journey_id: string;
                step_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LineAudioRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LineAudioResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    pick_tomorrow_api_v1_daily_journeys__journey_id__tomorrow_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                journey_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["JourneyTomorrowRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["JourneySnapshot"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_capability_progress_api_v1_daily_journeys_capabilities_progress_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CapabilityProgress"];
                };
            };
        };
    };
    line_audio_clip_api_v1_daily_journeys_line_audio__clip_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                clip_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_pace_api_v1_daily_journeys_session_pace_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaceOptions"];
                };
            };
        };
    };
    update_pace_api_v1_daily_journeys_session_pace_put: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PaceUpdate"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaceOptions"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    words_done_api_v1_daily_journeys_session_words_done_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DaySession"] | null;
                };
            };
        };
    };
    read_today_api_v1_daily_journeys_today_get: {
        parameters: {
            query?: {
                /** @description Client IANA timezone, used only when no journey exists yet. */
                timezone?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TodayEnvelope"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    open_claim_api_v1_dossier_claims_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ClaimRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DossierEnvelope"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    verify_api_v1_dossier_claims_verify_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ClaimAnswers"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DossierEnvelope"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_dossier_api_v1_dossier_state_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DossierEnvelope"];
                };
            };
        };
    };
    list_feedback_reports_api_v1_feedback_reports_get: {
        parameters: {
            query?: {
                category?: ("bug" | "broken_link" | "content" | "layout" | "slow_loading" | "suggestion" | "other" | "looks_wrong") | null;
                limit?: number;
                offset?: number;
                route?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FeedbackReportRead"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    create_feedback_report_api_v1_feedback_reports_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FeedbackReportCreate"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FeedbackReportRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_gold_api_v1_gold_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GoldView"];
                };
            };
        };
    };
    read_gold_ledger_api_v1_gold_ledger_get: {
        parameters: {
            query?: {
                /** @description ISO week, 2026-W45; this week by default. */
                week?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GoldLedgerWeek"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_achievements_api_v1_grammar_achievements_get: {
        parameters: {
            query?: {
                category?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["app__api__v1__endpoints__grammar__AchievementRead"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_concepts_by_level_api_v1_grammar_by_level_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: {
                            [key: string]: unknown;
                        }[];
                    };
                };
            };
        };
    };
    list_concepts_api_v1_grammar_concepts_get: {
        parameters: {
            query?: {
                category?: string | null;
                level?: string | null;
                limit?: number;
                offset?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GrammarConceptRead"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    create_concept_api_v1_grammar_concepts_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GrammarConceptCreate"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GrammarConceptRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    bulk_import_concepts_api_v1_grammar_concepts_import_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BulkImportRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: number;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_due_concepts_api_v1_grammar_due_get: {
        parameters: {
            query?: {
                level?: string | null;
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DueConceptRead"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_concepts_for_chapter_api_v1_grammar_for_chapter__chapter_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                chapter_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChapterConceptRead"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_concepts_for_errors_api_v1_grammar_for_errors_get: {
        parameters: {
            query?: {
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    }[];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_concept_graph_api_v1_grammar_graph_get: {
        parameters: {
            query?: {
                level?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConceptGraphResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    mark_practiced_in_context_api_v1_grammar_mark_practiced_in_context_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": number[];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_grammar_notebook_api_v1_grammar_notebook_get: {
        parameters: {
            query?: {
                category?: string | null;
                level?: string | null;
                limit?: number;
                locale?: string;
                offset?: number;
                q?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GrammarNotebookItemRead"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_grammar_notebook_concept_api_v1_grammar_notebook__concept_id__get: {
        parameters: {
            query?: {
                locale?: string;
            };
            header?: never;
            path: {
                concept_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GrammarNotebookDetailRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    update_grammar_notebook_notes_api_v1_grammar_notebook__concept_id__notes_patch: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                concept_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GrammarNotebookNotesRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GrammarNotebookDetailRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_user_progress_api_v1_grammar_progress_get: {
        parameters: {
            query?: {
                level?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GrammarProgressRead"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    record_review_api_v1_grammar_review_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GrammarReviewRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GrammarProgressRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    record_review_with_achievements_api_v1_grammar_review_with_achievements_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GrammarReviewRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_streak_info_api_v1_grammar_streak_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StreakInfoRead"];
                };
            };
        };
    };
    get_summary_api_v1_grammar_summary_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GrammarSummaryResponse"];
                };
            };
        };
    };
    create_graphic_novel_scene_api_v1_graphic_novel_scenes_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GraphicNovelCreateRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GraphicNovelSceneResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    create_graphic_novel_scene_api_v1_graphic_novel_scenes__post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GraphicNovelCreateRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GraphicNovelSceneResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_graphic_novel_scene_api_v1_graphic_novel_scenes__scene_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                scene_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GraphicNovelSceneResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    submit_graphic_novel_attempt_api_v1_graphic_novel_scenes__scene_id__attempts_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                scene_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GraphicNovelAttemptRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GraphicNovelAttemptResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    complete_graphic_novel_scene_api_v1_graphic_novel_scenes__scene_id__complete_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                scene_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GraphicNovelCompleteResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_graphic_novel_today_api_v1_graphic_novel_today_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GraphicNovelTodayResponse"];
                };
            };
        };
    };
    list_artefacts_api_v1_intake_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["IntakeEnvelope"];
                };
            };
        };
    };
    list_artefacts_api_v1_intake__get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["IntakeEnvelope"];
                };
            };
        };
    };
    get_artefact_api_v1_intake__artefact_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                artefact_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["IntakeEnvelope"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    delete_artefact_api_v1_intake__artefact_id__delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                artefact_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    submit_photo_api_v1_intake_photo_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_submit_photo_api_v1_intake_photo_post"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["IntakeEnvelope"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    submit_text_api_v1_intake_text_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["IntakeTextRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["IntakeEnvelope"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    open_a_door_api_v1_jour_doors__door__post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                door: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_episode_api_v1_jour_episodes__n___version__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                n: number;
                version: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    finish_day_api_v1_jour_finish_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FinishRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_house_api_v1_jour_house_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
        };
    };
    open_practice_api_v1_jour_practice_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PracticeRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    answer_practice_api_v1_jour_practice__practice_id__answers_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                practice_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AnswersRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    listen_api_v1_jour_practice__practice_id__listen_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                practice_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_listen_api_v1_jour_practice__practice_id__listen_post"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: string;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    talk_api_v1_jour_practice__practice_id__talk_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                practice_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TalkRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    talk_voice_api_v1_jour_practice__practice_id__voice__clip_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                clip_id: string;
                practice_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_season_api_v1_jour_season_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
        };
    };
    read_standing_api_v1_jour_standing_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
        };
    };
    read_state_api_v1_jour_state_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StateView"];
                };
            };
        };
    };
    write_state_api_v1_jour_state_put: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StateRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StateView"];
                };
            };
            /** @description More was played elsewhere: here it is */
            409: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StateView"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_voices_api_v1_jour_voices__pack__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                pack: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    answer_followup_api_v1_journal__entry_id__followup_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                entry_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FollowupRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["JournalEnvelope"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    retry_correction_api_v1_journal__entry_id__retry_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                entry_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["JournalEnvelope"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    skip_entry_api_v1_journal__entry_id__skip_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                entry_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["JournalEnvelope"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    write_entry_api_v1_journal__entry_id__write_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                entry_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["WriteRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["JournalEnvelope"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_entries_api_v1_journal_entries_get: {
        parameters: {
            query?: {
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["JournalEntryView"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_state_api_v1_journal_state_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["JournalEnvelope"];
                };
            };
        };
    };
    read_consent_api_v1_legal_consent_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConsentStatus"];
                };
            };
        };
    };
    record_consent_api_v1_legal_consent_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ConsentRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConsentStatus"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    create_mission_api_v1_missions_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MissionCreateRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MissionResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    create_mission_api_v1_missions__post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MissionCreateRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MissionResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_mission_api_v1_missions__mission_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                mission_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MissionResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    complete_mission_api_v1_missions__mission_id__complete_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                mission_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MissionCompleteResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    submit_mission_api_v1_missions__mission_id__submit_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                mission_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MissionSubmitRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MissionAttemptResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    submit_mission_turn_api_v1_missions__mission_id__turns_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                mission_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MissionTurnRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MissionTurnResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    retry_mission_turn_correction_api_v1_missions__mission_id__turns__turn_id__correction_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                mission_id: string;
                turn_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MissionTurnCorrectionResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    retry_mission_turn_reply_api_v1_missions__mission_id__turns__turn_id__reply_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                mission_id: string;
                turn_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MissionTurnResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    transcribe_mission_audio_api_v1_missions_audio_transcribe_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_transcribe_mission_audio_api_v1_missions_audio_transcribe_post"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: string;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_missions_today_api_v1_missions_today_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MissionTodayResponse"];
                };
            };
        };
    };
    subscribe_native_api_v1_notifications_native_subscribe_post: {
        parameters: {
            query?: never;
            header?: {
                "user-agent"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    subscribe_api_v1_notifications_subscribe_post: {
        parameters: {
            query?: never;
            header?: {
                "user-agent"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    record_notification_tap_api_v1_notifications_tap_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    test_notification_api_v1_notifications_test_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
        };
    };
    get_vapid_public_key_api_v1_notifications_vapid_public_key_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
        };
    };
    get_npc_api_v1_npcs__npc_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                npc_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NPCDetailRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_npc_memories_api_v1_npcs__npc_id__memories_get: {
        parameters: {
            query?: {
                limit?: number;
            };
            header?: never;
            path: {
                npc_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NPCMemoryRead"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_npc_relationship_api_v1_npcs__npc_id__relationship_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                npc_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NPCRelationshipRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    finish_api_v1_placement__session_id__finish_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PlacementEnvelope"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    respond_api_v1_placement__session_id__respond_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RespondRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PlacementEnvelope"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_offer_api_v1_placement_offer_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PlacementOffer"];
                };
            };
        };
    };
    skip_api_v1_placement_skip_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PlacementEnvelope"];
                };
            };
        };
    };
    start_api_v1_placement_start_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["StartRequest"] | null;
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PlacementEnvelope"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_state_api_v1_placement_state_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PlacementEnvelope"];
                };
            };
        };
    };
    get_progress_detail_api_v1_progress__word_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                word_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProgressDetail"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_anki_progress_api_v1_progress_anki_get: {
        parameters: {
            query?: {
                /** @description Optional card direction filter (fr_to_de or de_to_fr) */
                direction?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AnkiWordProgressRead"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_anki_summary_api_v1_progress_anki_summary_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AnkiProgressSummary"];
                };
            };
        };
    };
    sync_anki_progress_endpoint_api_v1_progress_anki_sync_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AnkiConnectSyncRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: number;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    bump_word_difficulty_api_v1_progress_bump__word_id__post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                word_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_cefr_progress_api_v1_progress_cefr_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CEFRProgressResponse"];
                };
            };
        };
    };
    get_level_checkpoint_api_v1_progress_cefr_checkpoint_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
        };
    };
    record_level_checkpoint_api_v1_progress_cefr_checkpoint_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LevelCheckpointResultRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CEFRProgressResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    recompute_cefr_progress_api_v1_progress_cefr_recompute_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CEFRProgressResponse"];
                };
            };
        };
    };
    get_weekly_insights_api_v1_progress_insights_weekly_get: {
        parameters: {
            query?: {
                /** @description Force regenerate insights (bypass cache) */
                force_refresh?: boolean;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_level_plan_api_v1_progress_level_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LevelPlanResponse"];
                };
            };
        };
    };
    get_review_queue_api_v1_progress_queue_get: {
        parameters: {
            query?: {
                /** @description Optional card direction filter (fr_to_de or de_to_fr) */
                direction?: string | null;
                /** @description Maximum number of queue entries to return */
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["QueueWord"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    submit_review_api_v1_progress_review_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReviewRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReviewResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_unified_review_queue_api_v1_progress_unified_queue_get: {
        parameters: {
            query?: {
                /** @description Queue strategy: random, blocks, or priority. Random is deterministic round-robin. */
                interleaving_mode?: string;
                /** @description Maximum number of unified queue entries */
                limit?: number;
                /** @description Optional budget used to truncate the queue by estimated time */
                time_budget_minutes?: number | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UnifiedQueueResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_vocabulary_mastery_map_api_v1_progress_vocabulary_map_get: {
        parameters: {
            query?: {
                /** @description Optional card direction filter */
                direction?: string | null;
                /** @description Maximum French 5000 cards to map */
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VocabularyMasteryMapResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_vocabulary_recommendations_api_v1_progress_vocabulary_recommendations_get: {
        parameters: {
            query?: {
                /** @description Optional imported deck name filter */
                deck_name?: string | null;
                /** @description Optional card direction filter (fr_to_de or de_to_fr) */
                direction?: string | null;
                /** @description Maximum due cards to include */
                due_limit?: number;
                /** @description Maximum fragile cards to include */
                fragile_limit?: number;
                /** @description Treat near-future reviews as due */
                include_upcoming_days?: number;
                /** @description Maximum number of recommendations */
                limit?: number;
                /** @description Maximum new cards to include */
                new_limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VocabularyRecommendationResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_weekly_dossier_api_v1_progress_weekly_dossier_get: {
        parameters: {
            query?: {
                period_days?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WeeklyDossierResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    declare_api_v1_rehearsals_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DeclareRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RehearsalEnvelope"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    abandon_api_v1_rehearsals__rehearsal_id__abandon_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                rehearsal_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RehearsalEnvelope"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    debrief_api_v1_rehearsals__rehearsal_id__debrief_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                rehearsal_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DebriefRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RehearsalEnvelope"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    reveal_phrases_api_v1_rehearsals__rehearsal_id__phrases_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                rehearsal_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RehearsalEnvelope"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    prepare_api_v1_rehearsals__rehearsal_id__prepare_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                rehearsal_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RehearsalEnvelope"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    respond_api_v1_rehearsals__rehearsal_id__turns_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                rehearsal_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TurnRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RehearsalEnvelope"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_state_api_v1_rehearsals_state_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RehearsalEnvelope"];
                };
            };
        };
    };
    paint_pictures_api_v1_revue_admin_paint_post: {
        parameters: {
            query?: {
                enqueue?: boolean;
                limit?: number | null;
                period?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    refresh_intake_api_v1_revue_admin_refresh_post: {
        parameters: {
            query?: {
                enqueue?: boolean;
                period?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_carte_api_v1_revue_carte_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CarteView"];
                };
            };
        };
    };
    read_carte_de_presse_api_v1_revue_carte_de_presse_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RvCarteDePresse"];
                };
            };
        };
    };
    read_carte_review_api_v1_revue_carte_review__place_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                place_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CarteReview"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    grade_carte_review_api_v1_revue_carte_review__place_id__grade_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                place_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CarteReviewGradeRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CarteReviewGrade"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    submit_marks_api_v1_revue_correcteur__correction_id__marks_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                correction_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CrMarksRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CrResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    new_draft_api_v1_revue_correcteur__dossier_id__post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                dossier_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CrDraftView"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_week_api_v1_revue_correcteur_week_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CrWeek"];
                };
            };
        };
    };
    match_request_api_v1_revue_match_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RvMatchRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RvMatchResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_bulletin_api_v1_revue_radio__dossier_id__get: {
        parameters: {
            query?: {
                band?: string | null;
            };
            header?: never;
            path: {
                dossier_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RadioBulletinView"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    grade_dictee_api_v1_revue_radio__dossier_id__dictee_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                dossier_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RadioDicteeRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RadioDicteeResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    mark_heard_api_v1_revue_radio__dossier_id__heard_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                dossier_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RadioHeardRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RadioWeekView"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_radio_week_api_v1_revue_radio_week_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RadioWeekView"];
                };
            };
        };
    };
    read_pair_api_v1_revue_relecture__session_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RelecturePair"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    post_answer_api_v1_revue_relecture__session_id__post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RelectureAnswerRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RelecturePair"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_offer_api_v1_revue_relecture_offer_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RelectureOfferView"];
                };
            };
        };
    };
    read_releve_api_v1_revue_releve_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReleveView"];
                };
            };
        };
    };
    start_session_api_v1_revue_sessions_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RvStartRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RvSessionView"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_session_api_v1_revue_sessions__session_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RvSessionView"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    close_session_api_v1_revue_sessions__session_id__close_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RvCloseResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    post_comptoir_api_v1_revue_sessions__session_id__comptoir_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RvComptoirRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RvComptoirResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    post_fil_api_v1_revue_sessions__session_id__fil_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RvFilRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RvFilResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_make_options_api_v1_revue_sessions__session_id__make_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RvMakeOffer"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    post_make_api_v1_revue_sessions__session_id__make_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RvHeadlinePick"] | components["schemas"]["RvQuestionPropose"] | components["schemas"]["RvQuestionSend"] | components["schemas"]["RvHeadlineWrite"] | components["schemas"]["RvShortReport"] | components["schemas"]["RvCaptionMake"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RvHeadlinePickResult"] | components["schemas"]["RvQuestionProposeResult"] | components["schemas"]["RvQuestionSendResult"] | components["schemas"]["RvHeadlineWriteResult"] | components["schemas"]["RvShortReportResult"] | components["schemas"]["RvCaptionResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    post_rubrique_api_v1_revue_sessions__session_id__rubrique_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RvRubriqueRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RvRubriqueResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_souvenir_api_v1_revue_sessions__session_id__souvenir_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RvSouvenirResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_trois_mots_api_v1_revue_sessions__session_id__trois_mots_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RvTroisMotsResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    post_trois_mots_api_v1_revue_sessions__session_id__trois_mots_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RvTroisMotsRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RvTroisMotsResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    post_turn_api_v1_revue_sessions__session_id__turns_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RvTurnRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RvTurnResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_voix_api_v1_revue_sessions__session_id__voix_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RvVoixManifest"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    grade_voix_dictee_api_v1_revue_sessions__session_id__voix_dictee_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RvVoixDicteeRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RvVoixDicteeResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    speak_voix_line_api_v1_revue_sessions__session_id__voix_line_post: {
        parameters: {
            query?: {
                stage?: boolean;
            };
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LineAudioRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LineAudioResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_une_api_v1_revue_une_get: {
        parameters: {
            query?: {
                week?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RvUneSemaine"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_vignettes_api_v1_revue_vignettes_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VignettesResponse"];
                };
            };
        };
    };
    read_week_api_v1_revue_week_get: {
        parameters: {
            query?: {
                /** @description only stories the daily session can play on its stage */
                stage?: boolean;
                week?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RvOffer"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    mark_serial_onboarding_seen_api_v1_serial_onboarding_seen_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
        };
    };
    get_serial_season_api_v1_serial_season_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
        };
    };
    get_serial_season_wall_api_v1_serial_season_wall_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
        };
    };
    create_serial_thread_api_v1_serial_threads_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SerialThreadCreateRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SerialThreadRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    create_serial_thread_api_v1_serial_threads__post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SerialThreadCreateRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SerialThreadRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    advance_serial_thread_api_v1_serial_threads__thread_id__advance_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                thread_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SerialAdvanceRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    set_current_serial_avatar_api_v1_serial_threads_current_avatar_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SerialAvatarRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_current_serial_cast_api_v1_serial_threads_current_cast_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
        };
    };
    list_current_serial_episodes_api_v1_serial_threads_current_episodes_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
        };
    };
    get_serial_today_api_v1_serial_today_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
        };
    };
    list_sessions_api_v1_sessions_get: {
        parameters: {
            query?: {
                limit?: number;
                offset?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SessionOverview"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    create_session_api_v1_sessions_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SessionCreateRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SessionStartResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_session_api_v1_sessions__session_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SessionOverview"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    update_session_status_api_v1_sessions__session_id__patch: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SessionStatusUpdate"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SessionOverview"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    mark_word_difficult_api_v1_sessions__session_id__difficult_words_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["WordExposureRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    log_word_exposure_api_v1_sessions__session_id__exposures_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["WordExposureRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_session_messages_api_v1_sessions__session_id__messages_get: {
        parameters: {
            query?: {
                limit?: number;
                offset?: number;
            };
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SessionMessageListResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    post_session_message_api_v1_sessions__session_id__messages_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SessionMessageRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SessionTurnResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    skip_session_moment_api_v1_sessions__session_id__moments__moment_id__skip_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                moment_id: string;
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SessionMomentSubmitResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    submit_session_moment_api_v1_sessions__session_id__moments__moment_id__submit_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                moment_id: string;
                session_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SessionMomentSubmitRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SessionMomentSubmitResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_session_summary_api_v1_sessions__session_id__summary_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SessionSummaryResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_live_stories_api_v1_sessions_live_stories_get: {
        parameters: {
            query?: {
                limit?: number;
                /** @description Optional comma-separated topics to override profile interests */
                topics?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LiveStoryListResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    create_quick_session_api_v1_sessions_quick_start_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["QuickStartRequest"] | null;
            };
        };
        responses: {
            /** @description Successful Response */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SessionStartResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_stories_api_v1_stories_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StoryWithProgressRead"][];
                };
            };
        };
    };
    get_story_api_v1_stories__story_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                story_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StoryWithProgressRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_chapter_cover_api_v1_stories__story_id__chapter__chapter_id__cover_get: {
        parameters: {
            query?: {
                style?: string | null;
            };
            header?: never;
            path: {
                chapter_id: string;
                story_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_story_chapters_api_v1_stories__story_id__chapters_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                story_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChapterWithStatusRead"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    check_chapter_goals_api_v1_stories__story_id__chapters__chapter_id__check_goals_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                chapter_id: string;
                story_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GoalCheckRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GoalCheckResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    complete_chapter_api_v1_stories__story_id__chapters__chapter_id__complete_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                chapter_id: string;
                story_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ChapterCompletionRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ChapterCompletionResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    start_story_discussion_api_v1_stories__story_id__discuss_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                story_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    process_story_input_api_v1_stories__story_id__input_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                story_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StoryInputRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StoryInputResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    make_narrative_choice_api_v1_stories__story_id__make_choice_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                story_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NarrativeChoiceRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NarrativeChoiceResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_story_progress_api_v1_stories__story_id__progress_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                story_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StoryProgressRead"] | null;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_current_scene_api_v1_stories__story_id__scene_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                story_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SceneRead"] | null;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_scene_visualization_api_v1_stories__story_id__scene__scene_id__visualization_get: {
        parameters: {
            query?: {
                include_avatar?: boolean;
                style?: string | null;
            };
            header?: never;
            path: {
                scene_id: string;
                story_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    start_story_api_v1_stories__story_id__start_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                story_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StoryStartResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    import_content_api_v1_stories_import_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ContentImportRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_library_books_api_v1_stories_library_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    }[];
                };
            };
        };
    };
    get_library_book_api_v1_stories_library__book_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                book_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_library_episode_api_v1_stories_library__book_id__episodes__order_index__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                book_id: string;
                order_index: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    complete_library_episode_api_v1_stories_library__book_id__episodes__order_index__complete_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                book_id: string;
                order_index: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    upload_library_book_api_v1_stories_library_upload_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_upload_library_book_api_v1_stories_library_upload_post"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    upload_book_api_v1_stories_upload_book_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": components["schemas"]["Body_upload_book_api_v1_stories_upload_book_post"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_upload_status_api_v1_stories_upload_status__task_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                task_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    archive_api_v1_story_engine_archive_get: {
        parameters: {
            query?: {
                season?: number | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StoryArchive"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    episodes_api_v1_story_engine_episodes_get: {
        parameters: {
            query?: {
                before?: string | null;
                journey_id?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StoryEpisodePageRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    episode_api_v1_story_engine_episodes__scene_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                scene_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StoryEpisodeRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    audio_manifest_api_v1_story_engine_episodes__scene_id__audio_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                scene_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EpisodeAudioManifestRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    synthesize_audio_api_v1_story_engine_episodes__scene_id__audio_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                scene_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EpisodeAudioManifestRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    audio_clip_api_v1_story_engine_episodes__scene_id__audio__clip_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                clip_id: string;
                scene_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    prediction_api_v1_story_engine_episodes__scene_id__audio_prediction_post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                scene_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PredictionCheck"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    position_api_v1_story_engine_episodes__scene_id__position_put: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                scene_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Position"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StoryPositionRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    season_frontier_api_v1_story_engine_season_frontier_get: {
        parameters: {
            query?: {
                season?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SeasonFrontierRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    world_orders_api_v1_story_engine_world_orders_get: {
        parameters: {
            query?: {
                season?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WorldOrdersRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    world_state_api_v1_story_engine_world_state_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WorldStateRead"];
                };
            };
        };
    };
    list_users_api_v1_users__get: {
        parameters: {
            query?: {
                limit?: number;
                offset?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserRead"][];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_user_by_id_api_v1_users__user_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_current_user_api_v1_users_me_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserRead"];
                };
            };
        };
    };
    delete_current_user_api_v1_users_me_delete: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    update_current_user_api_v1_users_me_patch: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UserUpdate"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    change_current_user_email_api_v1_users_me_email_patch: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UserEmailChange"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    export_user_data_api_v1_users_me_export_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
        };
    };
    change_current_user_password_api_v1_users_me_password_patch: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UserPasswordChange"];
            };
        };
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    read_current_user_settings_api_v1_users_me_settings_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserSettingsRead"];
                };
            };
        };
    };
    update_current_user_settings_api_v1_users_me_settings_patch: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UserSettingsUpdate"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserSettingsRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    sign_out_all_devices_api_v1_users_me_sign_out_all_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    list_vocabulary_api_v1_vocabulary__get: {
        parameters: {
            query?: {
                /** @description Language code to filter by */
                language?: string | null;
                limit?: number;
                offset?: number;
                search?: string | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VocabularyListResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_vocabulary_word_api_v1_vocabulary__word_id__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                word_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VocabularyWordRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_vocabulary_word_biography_api_v1_vocabulary__word_id__biography_get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                word_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VocabularyBiographyResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    list_band_checks_api_v1_vocabulary_band_check_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BandCheckSubBand"][];
                };
            };
        };
    };
    start_band_check_api_v1_vocabulary_band_check__sub_band__get: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                sub_band: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BandCheckStart"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    submit_band_check_api_v1_vocabulary_band_check__sub_band__post: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                sub_band: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BandCheckSubmit"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BandCheckResult"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    band_check_ladder_api_v1_vocabulary_band_check_ladder_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BandCheckLadder"];
                };
            };
        };
    };
    get_conjugation_review_queue_api_v1_vocabulary_conjugation_review_get: {
        parameters: {
            query?: {
                cefr_band?: string | null;
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    submit_conjugation_review_api_v1_vocabulary_conjugation_review_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ConjugationReviewRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ConjugationReviewResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_vocabulary_coverage_api_v1_vocabulary_coverage_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
        };
    };
    get_vocabulary_due_context_api_v1_vocabulary_due_context_get: {
        parameters: {
            query?: {
                /** @description Optional card direction filter; defaults to the learner's stored direction */
                direction?: string | null;
                /** @description WP-154: the word drill's own deck. `session` serves the rest of the batch dealt today (a new one once it is answered); `more` appends the «Encore N mots» continuation. */
                drill?: string | null;
                due_limit?: number;
                feuilleton_scene_id?: string | null;
                fragile_limit?: number;
                limit?: number;
                linked_limit?: number;
                linked_word_ids?: string[] | null;
                mission_id?: string | null;
                new_limit?: number;
                topic_limit?: number;
                topic_tags?: string[] | null;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VocabularyDueContextResponse"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    keep_vocabulary_word_api_v1_vocabulary_keep_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["KeepWordRequest"];
            };
        };
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    lookup_vocabulary_word_api_v1_vocabulary_lookup_get: {
        parameters: {
            query: {
                language?: string | null;
                /** @description Surface form to look up */
                word: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VocabularyWordRead"];
                };
            };
            /** @description Validation Error */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HTTPValidationError"];
                };
            };
        };
    };
    get_new_words_pace_api_v1_vocabulary_new_words_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NewWordsPace"];
                };
            };
        };
    };
    add_extra_new_words_api_v1_vocabulary_new_words_more_post: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NewWordsPace"];
                };
            };
        };
    };
    get_words_of_the_day_api_v1_vocabulary_words_of_the_day_get: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Successful Response */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DailyWordSlateResponse"];
                };
            };
        };
    };
}
