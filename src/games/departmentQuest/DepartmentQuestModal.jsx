import { useEffect, useRef, useState } from "react";
import { Award, BookOpenCheck, CalendarDays, Check, Eye, Lightbulb, LoaderCircle, X } from "lucide-react";
import { useDepartmentQuest } from "./useDepartmentQuest.js";

const TRACK_TITLES_HI = { "Code Quest": "कोड क्वेस्ट", "SEO Signal Hunt": "SEO सिग्नल हंट", "Campaign Lab": "ईमेल कैंपेन लैब" };
const readLanguage = (key) => { try { return localStorage.getItem(key) === "hi" ? "hi" : "en"; } catch { return "en"; } };

const DepartmentQuestModal = ({ employeeKey, onClose }) => {
    const closeRef = useRef(null);
    const languageKey = `hrms:department-quest:language:v1:${encodeURIComponent(String(employeeKey || "employee"))}`;
    const [language, setLanguage] = useState(() => readLanguage(languageKey));
    const [showReport, setShowReport] = useState(false);
    const game = useDepartmentQuest();
    const { session, progress, month, track, current, index, total, isFinished, hints, score, loading, busy, error, progressError, showFeedback } = game;

    useEffect(() => {
        const oldOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        closeRef.current?.focus();
        const onKey = (event) => { if (event.key === "Escape") onClose(); };
        window.addEventListener("keydown", onKey);
        return () => { document.body.style.overflow = oldOverflow; window.removeEventListener("keydown", onKey); };
    }, [onClose]);

    const hi = language === "hi";
    const trackTitle = hi ? TRACK_TITLES_HI[track?.title] : track?.title;
    const item = current && hi ? {
        prompt: current.promptHi || current.prompt,
        options: current.optionsHi?.length ? current.optionsHi : current.options,
        hint: current.hintHi || current.hint,
        explanation: current.explanationHi || current.explanation,
        revealedAnswer: current.correctAnswerHi || current.correctAnswer,
    } : {
        prompt: current?.prompt,
        options: current?.options || [],
        hint: current?.hint,
        explanation: current?.explanation,
        revealedAnswer: current?.correctAnswer,
    };
    const setMode = (next) => {
        setLanguage(next);
        try { localStorage.setItem(languageKey, next); } catch { /* Keep language for this session. */ }
    };

    const report = progress?.monthly;
    const yearReport = progress?.yearly;

    return (
        <div className="dq-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
            <section className="dq-modal" role="dialog" aria-modal="true" aria-labelledby="dq-title">
                <header className="dq-head">
                    <div className="dq-track-icon" style={{ "--track-color": track?.color }}>{track?.icon || "✦"}</div>
                    <div className="dq-heading"><span>{hi ? "विभागीय ज्ञान गेम" : "DEPARTMENT KNOWLEDGE GAME"}</span><h2 id="dq-title">{trackTitle || (hi ? "विभाग क्विज़" : "Department Quiz")}</h2></div>
                    <button className="dq-language-button" type="button" onClick={() => setMode(hi ? "en" : "hi")} aria-label={hi ? "Switch to English" : "हिंदी में बदलें"}>{hi ? "English" : "हिन्दी"}</button>
                    <button ref={closeRef} className="dq-icon-button" onClick={onClose} aria-label={hi ? "बंद करें" : "Close game"}><X size={18} /></button>
                </header>
                <div className="dq-body">
                    {loading ? <div className="dq-state"><LoaderCircle className="dq-spin" size={24} />{hi ? "आज का क्विज़ लोड हो रहा है…" : "Loading your saved daily quiz…"}</div>
                        : error && !session ? <div className="dq-state dq-state-error" role="alert">{error}<button className="dq-primary" onClick={game.refresh}>{hi ? "फिर प्रयास करें" : "Try again"}</button></div>
                            : showReport ? <MonthlyReport report={report} yearly={yearReport} month={month} onMonth={game.selectMonth} hi={hi} error={progressError} onBack={() => setShowReport(false)} />
                                : error ? <div className="dq-inline-error" role="alert">{error}</div>
                                    : isFinished ? <div className="dq-result">
                                        <div className="dq-award"><Award size={28} /></div><div className="dq-eyebrow">{hi ? "आज का क्विज़ पूरा" : "TODAY'S QUIZ COMPLETE"}</div>
                                        <h3>{hi ? "बहुत अच्छा! सीखते रहें।" : "Good work. Keep learning."}</h3>
                                        <p>{hi ? `आज के क्विज़ में ${session.correctCount} सही, ${session.wrongCount} गलत और ${session.revealedCount} उत्तर देखे।` : `Today's quiz: ${session.correctCount} correct · ${session.wrongCount} wrong · ${session.revealedCount} revealed.`}</p>
                                        <div className="dq-result-grid"><Stat label={hi ? "स्कोर" : "Score"} value={`${score} ${hi ? "अंक" : "pts"}`} /><Stat label={hi ? "सही" : "Correct"} value={session.correctCount} /><Stat label={hi ? "गलत" : "Wrong"} value={session.wrongCount} /></div>
                                        <div className="dq-result-note"><CalendarDays size={15} /> {hi ? "आपकी प्रगति database में सेव है और अगले दिन नया क्विज़ मिलेगा।" : "Progress is saved to your account. A fresh quiz is available tomorrow."}</div>
                                        <button className="dq-primary dq-replay" onClick={() => setShowReport(true)}><CalendarDays size={15} /> {hi ? "मासिक रिपोर्ट देखें" : "View monthly report"}</button>
                                    </div> : current ? <>
                                        <div className="dq-daily-label">{hi ? `आज का क्विज़ · ${session.date}` : `Today's quiz · ${session.date}`}</div>
                                        <div className="dq-progress-line"><span>{hi ? `प्रश्न ${index + 1} / ${total}` : `Question ${index + 1} of ${total}`}</span><div><i style={{ width: `${((session.answeredCount + 1) / total) * 100}%` }} /></div><span>{score} {hi ? "अंक" : "pts"}</span></div>
                                        <div className="dq-stats"><Stat label={hi ? "सही" : "Correct"} value={session.correctCount} /><Stat label={hi ? "गलत" : "Wrong"} value={session.wrongCount} /><Stat label={hi ? "आज की मदद" : "Daily help"} value={`${session.helpUsedCount}/1`} /></div>
                                        <article className="dq-question">
                                            <div className="dq-question-label"><BookOpenCheck size={15} /> {hi ? "सोचकर जवाब दें" : "THINK IT THROUGH"}</div>
                                            <h3>{item.prompt}</h3>
                                            {current.hint && <div className="dq-hint"><Lightbulb size={16} /><span>{item.hint}</span></div>}
                                            <div className="dq-options">
                                                {item.options.map((option, optionIndex) => {
                                                    const isCorrectChoice = current.revealedAnswerIndex === optionIndex;
                                                    const isChosen = current.answerIndex === optionIndex;
                                                    const state = showFeedback ? (isCorrectChoice ? " correct" : isChosen ? " incorrect" : " dimmed") : "";
                                                    return <button key={`${optionIndex}-${option}`} className={`dq-option${state}`} onClick={() => game.choose(optionIndex)} disabled={current.status !== "unanswered" || busy}>
                                                        <span className="dq-option-letter">{String.fromCharCode(65 + optionIndex)}</span><span>{option}</span>
                                                        {showFeedback && isCorrectChoice && <Check size={17} />}
                                                    </button>;
                                                })}
                                            </div>
                                            {showFeedback && <div className={`dq-explanation${current.isCorrect ? " good" : ""}`} role="status">
                                                <strong>{hi ? (current.status === "revealed" ? "उत्तर देखा" : current.isCorrect ? "सही जवाब!" : "सीखें") : (current.status === "revealed" ? "Answer revealed" : current.isCorrect ? "Correct!" : "A useful takeaway")}</strong>
                                                {current.status === "revealed" && <p className="dq-revealed-answer">{hi ? `सही उत्तर: ${item.revealedAnswer}` : `Correct answer: ${item.revealedAnswer}`}</p>}
                                                <p>{item.explanation}</p>
                                                <button className="dq-primary" onClick={game.next} disabled={busy}>{hi ? "अगला प्रश्न" : "Next question"} <span aria-hidden="true">→</span></button>
                                            </div>}
                                        </article>
                                        <div className="dq-actions">
                                            <button className="dq-secondary" onClick={game.hint} disabled={current.status !== "unanswered" || busy || hints === 0}><Lightbulb size={15} /> {hi ? "संकेत" : "Hint"} <span>{hi ? `${session.hintUsedCount}/1 संकेत इस्तेमाल` : `${session.hintUsedCount}/1 hints used`}</span></button>
                                            <button className="dq-secondary" onClick={game.solution} disabled={current.status !== "unanswered" || busy || hints === 0}><Eye size={15} /> {hi ? "उत्तर देखें" : "Show answer"}</button>
                                            <button className="dq-secondary" onClick={() => setShowReport(true)}><CalendarDays size={15} /> {hi ? "मासिक रिपोर्ट" : "Monthly report"}</button>
                                            {busy && <span className="dq-saving"><LoaderCircle size={15} /> {hi ? "सेव हो रहा है" : "Saving"}</span>}
                                        </div>
                                    </> : <div className="dq-state dq-state-error">{hi ? "आज का क्विज़ उपलब्ध नहीं है।" : "Today's quiz is unavailable."}<button className="dq-primary" onClick={game.refresh}>{hi ? "फिर प्रयास करें" : "Try again"}</button></div>}
                </div>
            </section>
        </div>
    );
};

const MonthlyReport = ({ report, yearly, month, onMonth, hi, error, onBack }) => <section className="dq-report" aria-label={hi ? "मासिक क्विज़ रिपोर्ट" : "Monthly quiz report"}>
    <div className="dq-report-head"><div><div className="dq-eyebrow">{hi ? "आपकी सीखने की प्रगति" : "YOUR LEARNING PROGRESS"}</div><h3>{hi ? "मासिक रिपोर्ट" : "Monthly report"}</h3></div><button className="dq-secondary" onClick={onBack}>{hi ? "क्विज़ पर लौटें" : "Back to quiz"}</button></div>
    {error && <div className="dq-inline-error" role="alert">{error}</div>}
    <label className="dq-month-picker">{hi ? "महीना चुनें" : "Select month"}<input type="month" value={month} onChange={(event) => onMonth(event.target.value)} /></label>
    <div className="dq-report-grid">
        <Stat label={hi ? "क्विज़ दिन" : "Quiz days"} value={report?.quizzes ?? 0} />
        <Stat label={hi ? "सही जवाब" : "Correct answers"} value={report?.correct ?? 0} />
        <Stat label={hi ? "गलत जवाब" : "Wrong answers"} value={report?.wrong ?? 0} />
        <Stat label={hi ? "देखे उत्तर" : "Answers revealed"} value={report?.revealed ?? 0} />
        <Stat label={hi ? "सटीकता" : "Accuracy"} value={`${report?.accuracy ?? 0}%`} />
        <Stat label={hi ? "संकेत इस्तेमाल" : "Hints used"} value={report?.hintsUsed ?? 0} />
        <Stat label={hi ? "उत्तर देखने का उपयोग" : "Solution reveals"} value={report?.solutionsUsed ?? 0} />
        <Stat label={hi ? "कुल स्कोर" : "Total score"} value={report?.score ?? 0} />
        <Stat label={hi ? "पूरा क्विज़" : "Quizzes completed"} value={report?.completedQuizzes ?? 0} />
    </div>
</section>;

const Stat = ({ label, value }) => <div className="dq-stat"><span>{label}</span><strong>{value}</strong></div>;
export default DepartmentQuestModal;
