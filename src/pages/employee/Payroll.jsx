import { useEffect, useState } from "react";
import API from "../../services/api";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Swal from "sweetalert2";

const DownloadIcon = () => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5 5 5-5 M12 15V3" />
    </svg>
);

const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];

const StatusBadge = ({ status }) => {
    const s = status === "paid"
        ? { bg: "var(--success-bg)", color: "#166534", border: "#86efac", dot: "#16a34a", label: "Paid" }
        : { bg: "#fef9c3", color: "#854d0e", border: "#fde047", dot: "#ca8a04", label: "Draft" };
    return (
        <span style={{
            background: s.bg, color: s.color, border: `1px solid ${s.border}`,
            padding: "3px 10px", borderRadius: "6px", fontSize: ".71rem", fontWeight: 700,
            display: "inline-flex", alignItems: "center", gap: 5
        }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.dot }} />
            {s.label}
        </span>
    );
};

const Payroll = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dlLoading, setDlLoading] = useState(null);

    useEffect(() => {
        let cancelled = false;

        const fetchAll = async () => {
            try {
                const payrollRes = await API.get("/payroll/my");
                if (cancelled) return;
                setData(payrollRes.data.payrolls || []);
            } catch (err) {
                console.error(err);
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        fetchAll();
        return () => { cancelled = true; };
    }, []);

    const handleDownload = async (p) => {
        setDlLoading(p._id);
        try {
            const passwordPrompt = await Swal.fire({
                title: "Payslip password",
                text: "Enter the unique password sent to your registered email.",
                input: "password",
                inputPlaceholder: "Payslip password",
                inputAttributes: { autocomplete: "current-password", autocapitalize: "off", spellcheck: "false" },
                showCancelButton: true,
                confirmButtonText: "Verify and download",
                confirmButtonColor: "#4f46e5",
                inputValidator: (value) => value ? undefined : "Enter the password from your email.",
            });
            if (!passwordPrompt.isConfirmed) return;
            const { data: pdf, headers } = await API.post(
                `/payroll/${p._id}/verify-pdf-password`,
                { password: passwordPrompt.value },
                { responseType: "blob" }
            );
            const objectUrl = URL.createObjectURL(new Blob([pdf], { type: "application/pdf" }));
            const downloadLink = document.createElement("a");
            downloadLink.href = objectUrl;
            downloadLink.download = headers["content-disposition"]?.match(/filename="?([^";]+)"?/)?.[1] || `Payslip_${p.month}-${p.year}.pdf`;
            document.body.appendChild(downloadLink);
            downloadLink.click();
            downloadLink.remove();
            window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
        } catch (err) {
            console.error("PDF generation error:", err);
            let errorMessage = err.response?.data?.message;
            if (!errorMessage && err.response?.data instanceof Blob) {
                try { errorMessage = JSON.parse(await err.response.data.text()).message; } catch { /* use the generic message below */ }
            }
            Swal.fire({
                icon: err.response?.status === 409 ? "info" : "error",
                title: err.response?.status === 409 ? "Check your email" : "Download Failed",
                text: errorMessage || "Could not generate PDF. Please try again.",
                confirmButtonColor: "#EF4444",
            });
        } finally {
            setDlLoading(null);
        }
    };

    return (
        <DashboardLayout>
            <div className="page-header">
                <h1>Payroll</h1>
                <p>Your payslips and salary history</p>
            </div>

            {!loading && data.length > 0 && (
                <div className="grid-stats" style={{ marginBottom: "1.25rem" }}>
                    <div className="stat-card success">
                        <p style={{ fontSize: ".8rem", color: "var(--text-3)", marginBottom: ".3rem" }}>Payslips</p>
                        <p style={{ fontSize: "1.75rem", fontWeight: 700 }}>{data.length}</p>
                    </div>
                </div>
            )}

            <div className="card">
                <p className="fw-600" style={{ marginBottom: "1rem" }}>My Payslips</p>

                {!loading && data.length === 0 && (
                    <p style={{ color: "var(--text-3)", fontSize: ".875rem", textAlign: "center", padding: "2rem 0" }}>
                        No payslips generated yet
                    </p>
                )}

                {!loading && data.length > 0 && (
                    <div className="table-wrap">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Month</th>
                                    <th>Present Days</th>
                                    <th>Status</th>
                                    <th>Download</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.map(p => {
                                    const monthLabel = getMonthLabel(p.month, p.year);

                                    return (
                                        <tr key={p._id}>
                                            <td style={{ fontWeight: 500, color: "var(--text-1)" }}>{monthLabel}</td>
                                            <td style={{ color: "#16a34a", fontWeight: 600 }}>
                                                {p.presentDays ?? "—"}
                                                {p.halfDays > 0 && (
                                                    <span style={{ color: "#ea580c", fontSize: ".75rem", marginLeft: 4 }}>
                                                        +{p.halfDays}H
                                                    </span>
                                                )}
                                            </td>
                                            <td><StatusBadge status={p.status} /></td>
                                            <td>
                                                <button
                                                    onClick={() => handleDownload(p)}
                                                    className="btn btn-ghost btn-sm"
                                                    title="Download PDF"
                                                    disabled={dlLoading === p._id}
                                                    style={{ minWidth: 64 }}
                                                >
                                                    {dlLoading === p._id
                                                        ? <span className="spinner" style={{ borderTopColor: "var(--primary)", borderColor: "var(--border)", width: 12, height: 12, borderWidth: 2 }} />
                                                        : <><DownloadIcon /> PDF</>
                                                    }
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};

// ── Helpers ──────────────────────────────────────────────
function getMonthLabel(month, year) {
    if (typeof month === "number" && month >= 1 && month <= 12) {
        return `${MONTHS[month - 1]}${year ? " " + year : ""}`;
    }
    if (typeof month === "string") {
        const parsed = parseInt(month);
        if (!isNaN(parsed) && parsed >= 1 && parsed <= 12) {
            return `${MONTHS[parsed - 1]}${year ? " " + year : ""}`;
        }
        return month;
    }
    return "—";
}

export default Payroll;
