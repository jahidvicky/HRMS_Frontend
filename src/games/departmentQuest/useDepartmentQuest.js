import { useCallback, useEffect, useMemo, useState } from "react";
import API from "../../services/api";
import { getDepartmentTrack } from "./questData.js";

const getCurrentMonth = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

export const useDepartmentQuest = () => {
    const [session, setSession] = useState(null);
    const [progress, setProgress] = useState(null);
    const [month, setMonth] = useState(getCurrentMonth);
    const [activeQuestionId, setActiveQuestionId] = useState(null);
    const [showFeedback, setShowFeedback] = useState(false);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [progressError, setProgressError] = useState("");

    const loadToday = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const { data } = await API.get("/department-quest/today");
            setSession(data.session);
            const firstPending = data.session.questions.find((question) => question.status === "unanswered");
            const active = firstPending || data.session.questions[data.session.questions.length - 1];
            setActiveQuestionId(active?.questionId || null);
            setShowFeedback(!firstPending && Boolean(active));
        } catch (requestError) {
            setError(requestError.response?.data?.message || "Could not load today's department quiz.");
        } finally {
            setLoading(false);
        }
    }, []);

    const loadProgress = useCallback(async (monthKey = month) => {
        setProgressError("");
        try {
            const { data } = await API.get("/department-quest/progress", { params: { month: monthKey } });
            setProgress(data);
        } catch (requestError) {
            setProgressError(requestError.response?.data?.message || "Could not load your quiz report.");
        }
    }, [month]);

    useEffect(() => {
        let active = true;
        Promise.resolve().then(() => { if (active) void loadToday(); });
        return () => { active = false; };
    }, [loadToday]);
    useEffect(() => {
        let active = true;
        Promise.resolve().then(() => { if (active) void loadProgress(month); });
        return () => { active = false; };
    }, [month, loadProgress]);

    const questions = useMemo(() => session?.questions || [], [session?.questions]);
    const current = questions.find((question) => question.questionId === activeQuestionId) || null;
    const track = getDepartmentTrack(session?.track, "");
    const isFinished = Boolean(session?.completed);
    const applyResponse = (response) => setSession(response.session);

    const choose = useCallback(async (answerIndex) => {
        if (!session || !current || current.status !== "unanswered" || busy) return;
        setBusy(true);
        setError("");
        try {
            const { data } = await API.post("/department-quest/answer", { questionId: current.questionId, answerIndex });
            applyResponse(data);
            setShowFeedback(true);
            void loadProgress(month);
        } catch (requestError) {
            setError(requestError.response?.data?.message || "Your answer could not be saved.");
            if (requestError.response?.status === 409) void loadToday();
        } finally { setBusy(false); }
    }, [session, current, busy, loadProgress, month, loadToday]);

    const hint = useCallback(async () => {
        if (!session || !current || current.status !== "unanswered" || busy || session.helpUsedCount >= 1) return;
        setBusy(true);
        setError("");
        try {
            const { data } = await API.post("/department-quest/hint", { questionId: current.questionId });
            applyResponse(data);
            void loadProgress(month);
        } catch (requestError) {
            setError(requestError.response?.data?.message || "Your daily hint could not be saved.");
            if (requestError.response?.status === 409) void loadToday();
        } finally { setBusy(false); }
    }, [session, current, busy, loadProgress, month, loadToday]);

    const solution = useCallback(async () => {
        if (!session || !current || current.status !== "unanswered" || busy || session.helpUsedCount >= 1) return;
        setBusy(true);
        setError("");
        try {
            const { data } = await API.post("/department-quest/reveal-answer", { questionId: current.questionId });
            applyResponse(data);
            setShowFeedback(true);
            void loadProgress(month);
        } catch (requestError) {
            setError(requestError.response?.data?.message || "The answer could not be revealed.");
            if (requestError.response?.status === 409) void loadToday();
        } finally { setBusy(false); }
    }, [session, current, busy, loadProgress, month, loadToday]);

    const next = useCallback(() => {
        const nextQuestion = questions.find((question) => question.status === "unanswered");
        if (!nextQuestion) return;
        setActiveQuestionId(nextQuestion.questionId);
        setShowFeedback(false);
    }, [questions]);

    const refresh = useCallback(() => loadToday(), [loadToday]);
    const selectMonth = useCallback((nextMonth) => setMonth(nextMonth), []);
    return {
        session, progress, month, track, current, index: Math.max(0, questions.findIndex((question) => question.questionId === activeQuestionId)),
        total: questions.length, isFinished, selected: showFeedback ? current?.answerIndex : null,
        revealed: current?.status === "revealed", hints: Math.max(0, 1 - (session?.helpUsedCount || 0)),
        hintVisible: Boolean(current?.hint), score: session?.score || 0, streak: 0,
        assisted: (session?.helpUsedCount || 0) > 0, best: null,
        hintUsedCount: session?.hintUsedCount || 0, loading, busy, error, progressError, showFeedback,
        choose, next, hint, solution, restart: refresh, selectMonth, refreshProgress: loadProgress,
    };
};
