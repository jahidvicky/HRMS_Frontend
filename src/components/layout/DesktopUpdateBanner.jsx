import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../context/AuthContext";
import { reportDesktopVersion } from "../../utils/desktopApp";

let dismissedVersion = null;

// Shown only inside the HRMS desktop window, when a newer version is available.
const DesktopUpdateBanner = () => {
    const { user } = useContext(AuthContext);
    const [report, setReport] = useState(null);
    const [started, setStarted] = useState(false);
    const [dismissed, setDismissed] = useState(dismissedVersion);

    useEffect(() => {
        let active = true;
        reportDesktopVersion(user?._id).then((result) => { if (active) setReport(result); });
        return () => { active = false; };
    }, [user?._id]);

    if (!report?.updateAvailable || dismissed === report.latestVersion) return null;

    const canStart = Boolean(window.hrmsAgent?.startUpdate);
    const start = () => {
        setStarted(true);
        // Settles when the employee has finished with the HRMS Monitor messages.
        window.hrmsAgent.startUpdate().catch(() => { }).finally(() => setStarted(false));
    };
    const dismiss = () => {
        dismissedVersion = report.latestVersion;
        setDismissed(report.latestVersion);
    };

    return (
        <div role="status" style={{
            display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
            padding: "10px 16px", marginBottom: 16, borderRadius: 10,
            background: "var(--surface)", border: "1.5px solid #6366F1", color: "var(--text-1)", fontSize: ".85rem",
        }}>
            <span style={{ flex: 1, minWidth: 220 }}>
                <b>New desktop version {report.latestVersion} is available.</b>{" "}
                You have {report.installedVersion}.{" "}
                {!canStart && "It downloads by itself. When HRMS Monitor asks, choose Restart Now."}
                {started && "Follow the HRMS Monitor message to finish."}
            </span>
            {canStart && !started && (
                <button type="button" onClick={start} style={{
                    padding: "7px 14px", borderRadius: 8, border: "none", background: "#6366F1",
                    color: "#fff", fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
                }}>
                    Update now
                </button>
            )}
            <button type="button" onClick={dismiss} style={{
                padding: "7px 14px", borderRadius: 8, border: "1px solid var(--border)", background: "transparent",
                color: "var(--text-2)", fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
            }}>
                Later
            </button>
        </div>
    );
};

export default DesktopUpdateBanner;
