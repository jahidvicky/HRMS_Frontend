import { useEffect, useMemo, useState } from "react";
import API from "../../services/api";
import DashboardLayout from "../../components/layout/DashboardLayout";
import RefreshButton from "../../components/common/RefreshButton";
import { TableSkeleton } from "../../components/common/Skeleton";

const STATUS = {
    outdated: { label: "Old version", color: "var(--danger)", bg: "var(--danger-bg)", order: 0 },
    unknown: { label: "Version unknown", color: "var(--warn)", bg: "var(--warn-bg)", order: 1 },
    updated: { label: "Up to date", color: "var(--success)", bg: "var(--success-bg)", order: 2 },
    not_seen: { label: "Not seen", color: "var(--text-2)", bg: "var(--surface-3)", order: 3 },
};
const TABS = ["all", "outdated", "unknown", "updated", "not_seen"];

const fmtDateTime = (value) =>
    value
        ? new Date(value).toLocaleString("en-IN", {
            day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true,
        })
        : "—";

const StatusBadge = ({ status }) => {
    const cfg = STATUS[status];
    return (
        <span style={{ padding: "4px 10px", borderRadius: 99, fontSize: ".72rem", fontWeight: 700, whiteSpace: "nowrap", background: cfg.bg, color: cfg.color }}>
            {cfg.label}
        </span>
    );
};

// One table line per PC; a user without a report still gets one line.
const toLines = (row, data) => {
    if (row.devices.length) {
        return row.devices.map((device) => ({
            key: device._id,
            user: row.user,
            pc: device.hostname || "Unknown PC",
            os: device.os,
            installed: device.version,
            previous: device.previousVersion,
            status: !data.latestVersion ? "unknown" : device.outdated ? "outdated" : "updated",
            seen: device.lastSeenAt,
        }));
    }
    return [{
        key: row.user._id,
        user: row.user,
        pc: "—",
        installed: row.status === "outdated" ? `Older than ${data.firstReportingVersion}` : row.status === "unknown" ? "Not reported" : "—",
        status: row.status,
        seen: row.lastActivityAt,
    }];
};

const DesktopVersions = () => {
    const [data, setData] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState("all");
    const [search, setSearch] = useState("");

    const fetchVersions = () =>
        API.get("/desktop-versions")
            .then((res) => { setData(res.data); setError(""); })
            .catch((err) => setError(err.response?.data?.message || "Could not load desktop versions"))
            .finally(() => setLoading(false));

    useEffect(() => { fetchVersions(); }, []);

    const refreshVersions = () => {
        setLoading(true);
        return fetchVersions();
    };

    const lines = useMemo(() => (data ? data.rows.flatMap((row) => toLines(row, data)) : [])
        .sort((a, b) => STATUS[a.status].order - STATUS[b.status].order || (a.user.name || "").localeCompare(b.user.name || "")), [data]);

    const counts = useMemo(() => {
        const result = { all: lines.length, outdated: 0, unknown: 0, updated: 0, not_seen: 0 };
        lines.forEach((line) => { result[line.status] += 1; });
        return result;
    }, [lines]);

    const visible = lines.filter((line) => {
        if (tab !== "all" && line.status !== tab) return false;
        const query = search.trim().toLowerCase();
        return !query || [line.user.name, line.user.employeeId, line.pc].some((value) => value?.toLowerCase().includes(query));
    });

    return (
        <DashboardLayout>
            <style>{`
                .dv-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; margin-bottom: 18px; }
                .dv-head h1 { font-size: 1.45rem; font-weight: 800; color: var(--text-1); }
                .dv-sub { font-size: .8rem; color: var(--text-2); margin-top: 4px; }
                .dv-latest { font-size: .85rem; color: var(--text-1); padding: 9px 16px; border-radius: 10px; border: 1px solid var(--border); background: var(--surface); }
                .dv-problem { padding: 12px 16px; margin-bottom: 16px; border-radius: 10px; background: var(--warn-bg); color: var(--warn); font-size: .84rem; font-weight: 600; }
                .dv-tools { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px; }
                .dv-tab { padding: 7px 14px; border-radius: 8px; border: 1.5px solid var(--border); background: var(--surface); color: var(--text-2); font: inherit; font-size: .82rem; font-weight: 600; cursor: pointer; }
                .dv-tab.active { border-color: #6366F1; color: #6366F1; }
                .dv-search { flex: 1; min-width: 200px; max-width: 320px; padding: 8px 14px; border: 1.5px solid var(--border); border-radius: 8px; background: var(--surface); color: var(--text-1); font: inherit; font-size: .82rem; }
                .dv-card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; overflow-x: auto; }
                .dv-table { width: 100%; border-collapse: collapse; font-size: .82rem; color: var(--text-1); }
                .dv-table th { text-align: left; padding: 10px 16px; font-size: .7rem; font-weight: 700; background: var(--surface-3); white-space: nowrap; }
                .dv-table td { padding: 11px 16px; border-top: 1px solid var(--border); }
                .dv-small { font-size: .72rem; color: var(--text-2); }
            `}</style>

            <div className="dv-head">
                <div>
                    <h1>Desktop App Versions</h1>
                    <p className="dv-sub">Installed version on each PC compared with the latest version{data ? `, seen in the last ${data.recentDays} days` : ""}</p>
                </div>
                <div className="page-actions">
                    <RefreshButton onRefresh={refreshVersions} />
                    <div className="dv-latest">Latest version: <b>{data?.latestVersion || "not found"}</b></div>
                </div>
            </div>

            {data?.updateProblem && <div className="dv-problem" role="alert">{data.updateProblem}</div>}
            {error && <div className="dv-problem" role="alert">{error}</div>}

            <div className="dv-tools">
                {TABS.map((key) => (
                    <button key={key} type="button" className={`dv-tab ${tab === key ? "active" : ""}`} onClick={() => setTab(key)}>
                        {key === "all" ? "All" : STATUS[key].label} ({counts[key]})
                    </button>
                ))}
                <input className="dv-search" placeholder="Search name, ID or PC" aria-label="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>

            {loading ? <div className="dv-card"><TableSkeleton rows={8} columns={5} /></div> : (
                <div className="dv-card">
                    <table className="dv-table">
                        <thead>
                            <tr><th>User</th><th>PC</th><th>Installed version</th><th>Latest version</th><th>Status</th><th>Last seen</th></tr>
                        </thead>
                        <tbody>
                            {visible.map((line) => (
                                <tr key={line.key}>
                                    <td><b>{line.user.name}</b><div className="dv-small">{[line.user.employeeId, line.user.role].filter(Boolean).join(" · ")}</div></td>
                                    <td>{line.pc}<div className="dv-small">{line.os}</div></td>
                                    <td>{line.installed}{line.previous && <div className="dv-small">Before: {line.previous}</div>}</td>
                                    <td>{data?.latestVersion || "—"}</td>
                                    <td><StatusBadge status={line.status} /></td>
                                    <td>{fmtDateTime(line.seen)}</td>
                                </tr>
                            ))}
                            {!visible.length && <tr><td colSpan={6} style={{ textAlign: "center", padding: "2.5rem" }}>No users found</td></tr>}
                        </tbody>
                    </table>
                </div>
            )}
        </DashboardLayout>
    );
};

export default DesktopVersions;
