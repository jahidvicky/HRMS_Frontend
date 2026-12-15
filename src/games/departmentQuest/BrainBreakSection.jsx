import { lazy, Suspense, useState } from "react";
import { ArrowRight, BookOpenCheck, Brain, Sparkles } from "lucide-react";
import { getDepartmentTrack } from "./questData.js";
import "./departmentQuest.css";

const DepartmentQuestModal = lazy(() => import("./DepartmentQuestModal.jsx"));

const BrainBreakSection = ({ employeeKey, department, designation }) => {
    const [open, setOpen] = useState(false);
    const track = getDepartmentTrack(department, designation);
    const trackId = track?.title === "Code Quest" ? "development" : track?.title === "SEO Signal Hunt" ? "seo" : "email";

    return <section className="dq-section" aria-labelledby="dq-section-title">
        <div className="dq-section-heading"><span><Brain size={17} /></span><div><h3 id="dq-section-title">Brain Break · Learn by playing</h3><p>A quick knowledge challenge tailored to your work.</p></div></div>
        <article className="dq-card" style={{ "--track-color": track?.color || "#6366f1" }}>
            <div className="dq-card-copy"><div className="dq-kicker"><Sparkles size={13} /> YOUR DEPARTMENT TRACK</div>
                <h4>{track?.title || "Department challenge"}</h4>
                <p>{track?.subtitle || "A tailored quiz is not configured for your department yet."}</p>
                <div className="dq-card-meta"><span>{track ? "5 practical questions" : "Department track not configured"}</span><span>Learn something with every answer</span></div>
                {track && <button className="dq-play" type="button" onClick={() => setOpen(true)}>Play challenge <ArrowRight size={15} /></button>}
            </div>
            <div className="dq-card-art" aria-hidden="true"><div className="dq-art-back" /><div className="dq-art-front"><span>{track?.icon || "✦"}</span><BookOpenCheck size={18} /></div><i>+ knowledge</i></div>
            <span className="dq-department-chip">{department?.name || department || designation}</span>
        </article>
        {open && <Suspense fallback={<div className="dq-loading" role="status">Preparing your challenge…</div>}><DepartmentQuestModal employeeKey={employeeKey} trackId={trackId} onClose={() => setOpen(false)} /></Suspense>}
    </section>;
};

export default BrainBreakSection;

