import { useEffect, useMemo, useState } from "react";
import API from "../../services/api";
import DashboardLayout from "../../components/layout/DashboardLayout";
import RefreshButton from "../../components/common/RefreshButton";
import CalendarPicker from "../../components/common/CalendarPicker";
import { TableSkeleton } from "../../components/common/Skeleton";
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
    // null = every payslip; { year, month: null } = a whole year; { year, month: 1-12 } = one month
    const [period, setPeriod] = useState(null);

    const payslipMonths = useMemo(
        () => new Set(data.map(p => `${Number(p.year)}-${Number(p.month)}`)),
        [data]
    );
    const visiblePayslips = period
        ? data.filter(p => Number(p.year) === period.year
            && (!period.month || Number(p.month) === period.month))
        : data;
    const periodLabel = period && (period.month ? `${MONTHS[period.month - 1]} ${period.year}` : `${period.year}`);

    const fetchPayrolls = async () => {
        try {
            const payrollRes = await API.get("/payroll/my");
            setData(payrollRes.data.payrolls || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPayrolls();
    }, []);

    const refreshPayrolls = () => {
        setLoading(true);
        return fetchPayrolls();
    };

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
            <div className="page-header page-header-row">
                <div>
                    <h1>Payroll</h1>
                    <p>Your payslips and salary history</p>
                </div>
                <RefreshButton onRefresh={refreshPayrolls} />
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
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: "1rem" }}>
                    <p className="fw-600">My Payslips</p>
                    {!loading && data.length > 0 && (
                        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                            <CalendarPicker
                                mode="month"
                                value={period?.month ? new Date(period.year, period.month - 1, 1) : null}
                                openAt={period ? new Date(period.year, 0, 1) : undefined}
                                label={periodLabel || "All months"}
                                ariaLabel="Filter by year and month"
                                active={!!period}
                                isMarked={(date) => payslipMonths.has(`${date.getFullYear()}-${date.getMonth() + 1}`)}
                                onPick={(date) => setPeriod({ year: date.getFullYear(), month: date.getMonth() + 1 })}
                                footer={({ shownDate, close }) => (
                                    <button type="button" onClick={() => { setPeriod({ year: shownDate.getFullYear(), month: null }); close(); }}>
                                        Show all of {shownDate.getFullYear()}
                                    </button>
                                )}
                            />
                            {period && (
                                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPeriod(null)}>
                                    Clear
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {loading && <TableSkeleton rows={4} columns={4} />}

                {!loading && data.length === 0 && (
                    <p style={{ color: "var(--text-3)", fontSize: ".875rem", textAlign: "center", padding: "2rem 0" }}>
                        No payslips generated yet
                    </p>
                )}

                {!loading && data.length > 0 && visiblePayslips.length === 0 && (
                    <p style={{ color: "var(--text-3)", fontSize: ".875rem", textAlign: "center", padding: "2rem 0" }}>
                        No payslips for {periodLabel}
                    </p>
                )}

                {!loading && visiblePayslips.length > 0 && (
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
                                {visiblePayslips.map(p => {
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
