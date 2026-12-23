import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API, { BASE_URL } from "../../services/api";
import RefreshButton from "../../components/common/RefreshButton";
import { Skeleton } from "../../components/common/Skeleton";
import logo from "../../assets/logo.png";

import {
    FaBuilding,
    FaPhoneAlt,
    FaEnvelope,
    FaGlobe,
    FaUserTie,
    FaIdBadge
} from "react-icons/fa";

import { MdLocationOn } from "react-icons/md";
import { HiBadgeCheck } from "react-icons/hi";

/* ── Company info ── */
const COMPANY = {
    name: "World WebLogic",
    address: "B 108, 1st Floor, Office No. 2nd, Sector 63, Noida - 201309, Uttar Pradesh India",
    website: "worldweblogic.com",
    phone1: "+91 120 4545733",
    phone2: "+91 85058 37801",
    email: "info@worldweblogic.com",
};

/* ── Role themes ── */
const ROLE_THEME = {
    hr: { label: "Human Resources", grad: "linear-gradient(135deg,#1d4ed8,#3b82f6)", light: "rgba(59,130,246,.18)", dark: "#1e3a8a", primary: "#1d4ed8" },
    manager: { label: "Manager", grad: "linear-gradient(135deg,#059669,#10b981)", light: "rgba(34,197,94,.18)", dark: "#4ade80", primary: "#059669" },
    tl: { label: "Team Lead", grad: "linear-gradient(135deg,#d97706,#f59e0b)", light: "rgba(245,158,11,.18)", dark: "#92400e", primary: "#d97706" },
    employee: { label: "Employee", grad: "linear-gradient(135deg,#6d28d9,#8b5cf6)", light: "rgba(124,58,237,.18)", dark: "#4c1d95", primary: "#6d28d9" },
    superadmin: { label: "Super Admin", grad: "linear-gradient(135deg,#dc2626,#ef4444)", light: "rgba(239,68,68,.15)", dark: "#7f1d1d", primary: "#dc2626" },
};
const getTheme = (role) => ROLE_THEME[role?.toLowerCase()] ?? ROLE_THEME.employee;

const ff = "'Plus Jakarta Sans', sans-serif";

/* ════════════════════════════════════════
   LOADING SCREEN
════════════════════════════════════════ */
function LoadingScreen() {
    return (
        <div role="status" aria-label="Verifying employee" style={{
            minHeight: "100vh", background: "#f5f4f7", padding: "24px 16px 48px",
        }}>
            <div className="skl-card" style={{ maxWidth: 440, margin: "44px auto 0" }}>
                <Skeleton width={96} height={96} radius="50%" style={{ margin: "12px auto 18px" }} />
                <Skeleton width="55%" height={20} style={{ margin: "0 auto 10px" }} />
                <Skeleton width="35%" height={12} style={{ margin: "0 auto 28px" }} />
                {[1, 2, 3, 4, 5].map((row) => <Skeleton key={row} height={40} radius={10} style={{ marginBottom: 12 }} />)}
            </div>
        </div>
    );
}

/* ════════════════════════════════════════
   ERROR SCREEN
════════════════════════════════════════ */
function ErrorScreen({ message }) {
    return (
        <div style={{
            minHeight: "100vh", display: "grid", placeItems: "center",
            background: "#f5f4f7", fontFamily: ff, padding: 24,
        }}>
            <style>{`
                @keyframes fadeUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
                * { box-sizing: border-box; margin: 0; padding: 0; }
            `}</style>
            <div style={{
                textAlign: "center", maxWidth: 340,
                background: "var(--surface)", borderRadius: 20, padding: "40px 32px",
                boxShadow: "0 8px 32px rgba(0,0,0,.1)",
                animation: "fadeUp .3s ease",
            }}>
                <div style={{ fontSize: 52, marginBottom: 16 }}>🔍</div>
                <p style={{ fontWeight: 800, fontSize: 18, color: "#0f172a", marginBottom: 8 }}>
                    Employee Not Found
                </p>
                <p style={{ color: "#6b7280", fontSize: 13, lineHeight: 1.6, marginBottom: 20 }}>
                    {message || "This QR code is invalid or the employee is no longer active."}
                </p>
                <div style={{
                    background: "#f0f9ff", border: "1px solid #bae6fd",
                    borderRadius: 10, padding: "10px 14px",
                    fontSize: 11.5, color: "#0c4a6e", fontWeight: 500, lineHeight: 1.5,
                }}>
                    🏢 {COMPANY.name}<br />
                    📞 {COMPANY.phone1}
                </div>
            </div>
        </div>
    );
}

/* ════════════════════════════════════════
   INFO ROW
════════════════════════════════════════ */
function InfoRow({ icon, label, value }) {
    if (!value) return null;
    return (
        <div style={{
            display: "flex", alignItems: "center", gap: 12,
            padding: "10px 14px", borderRadius: 10,
            background: "var(--surface-2)", border: "1px solid var(--border)",
        }}>
            <span style={{
                fontSize: 18,
                flexShrink: 0,
                display: "flex",
                alignItems: "center"
            }}>
                {icon}
            </span>
            <div>
                <div style={{
                    fontSize: 9.5, fontWeight: 700, color: "#94a3b8",
                    textTransform: "uppercase", letterSpacing: ".07em", marginBottom: 2,
                }}>
                    {label}
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#0f172a" }}>
                    {value}
                </div>
            </div>
        </div>
    );
}

/* ════════════════════════════════════════
   MAIN COMPONENT
════════════════════════════════════════ */
export default function PublicProfile() {
    const { employeeId } = useParams();
    const [emp, setEmp] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchEmployee = async () => {
        try {
            const res = await API.get(`/public/employee/${employeeId}`);
            setEmp(res.data.employee);
        } catch (err) {
            setError(
                err?.response?.data?.message ||
                "Employee not found or link is invalid."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchEmployee(); }, [employeeId]);

    const refreshEmployee = () => {
        setLoading(true);
        setError(null);
        return fetchEmployee();
    };

    if (loading) return <LoadingScreen />;
    if (error) return (
        <>
            <div style={{ position: "absolute", top: 16, right: 16 }}><RefreshButton onRefresh={refreshEmployee} /></div>
            <ErrorScreen message={error} />
        </>
    );

    const theme = getTheme(emp.role);
    const initials = emp.name?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) || "?";
    const avatarSrc = emp.avatar
        ? (emp.avatar.startsWith("http") ? emp.avatar : `${BASE_URL}/${emp.avatar}`)
        : null;

    return (
        <div style={{
            minHeight: "100vh",
            background: "linear-gradient(160deg, #f5f4f7 0%, #ede9ff 100%)",
            fontFamily: ff, padding: "24px 16px 48px",
        }}>
            <style>{`
                * { box-sizing: border-box; margin: 0; padding: 0; }
                @keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
                @keyframes scaleIn { from { opacity:0; transform:scale(.95); } to { opacity:1; transform:scale(1); } }
            `}</style>

            <div style={{ maxWidth: 440, margin: "0 auto" }}>
                <div className="page-actions page-actions-top"><RefreshButton onRefresh={refreshEmployee} /></div>

                {/* ── Verified tag ── */}
                <div style={{
                    display: "flex", alignItems: "center", justifyContent: "center",
                    gap: 6, marginBottom: 16,
                    animation: "fadeUp .3s ease",
                }}>
                    <span style={{
                        background: "#dcfce7", color: "#052e16",
                        fontSize: 10.5, fontWeight: 700, padding: "4px 12px",
                        borderRadius: 99, border: "1px solid #86efac",
                        display: "flex", alignItems: "center", gap: 5,
                    }}>
                        <HiBadgeCheck size={12} />
                        Official Employee Verification
                    </span>
                </div>

                {/* ── Main card ── */}
                <div style={{
                    background: "var(--surface)", borderRadius: 24,
                    boxShadow: "0 12px 40px rgba(0,0,0,.13)",
                    overflow: "hidden",
                    animation: "scaleIn .35s ease",
                }}>
                    {/* Header band */}
                    <div style={{
                        background: `url(${logo}) center/contain no-repeat`,
                        backgroundColor: "#5750d3", // fallback color
                        height: 100,
                        position: "relative",
                        overflow: "hidden",
                    }}>
                    </div>

                    {/* Body */}
                    <div style={{ padding: "0 22px 24px", position: "relative" }}>

                        {/* Avatar */}
                        <div style={{
                            marginTop: -44, marginBottom: 14,
                            display: "flex", alignItems: "flex-end", gap: 14,
                        }}>
                            <div style={{
                                width: 88, height: 88, borderRadius: "50%",
                                border: "4px solid #fff",
                                boxShadow: "0 4px 18px rgba(0,0,0,.16)",
                                overflow: "hidden", flexShrink: 0,
                                background: theme.grad,
                                display: "flex", alignItems: "center", justifyContent: "center",
                            }}>
                                {avatarSrc
                                    ? <img
                                        src={avatarSrc}
                                        alt={emp.name}
                                        onError={() => setAvatarSrc(null)}
                                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                    />
                                    : <span style={{ fontSize: 28, fontWeight: 800, color: "#fff" }}>{initials}</span>}
                            </div>

                            {/* active badge next to avatar */}
                            {emp.status === "active" && (
                                <div style={{
                                    marginBottom: 8,
                                    background: "#dcfce7", color: "#052e16",
                                    fontSize: 10, fontWeight: 700,
                                    padding: "4px 10px", borderRadius: 99,
                                    border: "1px solid #86efac",
                                    display: "flex", alignItems: "center", gap: 5,
                                }}>
                                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", display: "inline-block" }} />
                                    Active
                                </div>
                            )}
                        </div>

                        {/* Name */}
                        <h1 style={{
                            fontSize: 24, fontWeight: 800, color: "#0f172a",
                            letterSpacing: "-.02em", marginBottom: 6, lineHeight: 1.2,
                        }}>
                            {emp.name}
                        </h1>

                        {/* Role pill */}
                        <span style={{
                            display: "inline-block",
                            background: theme.light, color: theme.dark,
                            fontSize: 10, fontWeight: 700,
                            padding: "4px 12px", borderRadius: 99,
                            textTransform: "uppercase", letterSpacing: ".07em",
                            marginBottom: 20,
                            border: `1px solid ${theme.primary}33`,
                        }}>
                            {theme.label}
                        </span>

                        {/* Info rows */}
                        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 20 }}>
                            <InfoRow icon={<FaUserTie />} label="Designation" value={emp.designation} />
                            <InfoRow icon={<FaBuilding />} label="Department" value={emp.department} />
                            <InfoRow icon={<FaIdBadge />} label="Employee ID" value={emp.employeeId} />
                        </div>

                        {/* Divider */}
                        <div style={{ height: 1, background: "#f1f5f9", marginBottom: 16 }} />

                        {/* Company block */}
                        <div style={{
                            background: theme.light,
                            border: `1px solid ${theme.primary}22`,
                            borderRadius: 14,
                            padding: "14px 16px",
                            marginBottom: 14,
                        }}>
                            {/* Title */}
                            <p style={{
                                fontSize: 10,
                                fontWeight: 800,
                                color: theme.dark,
                                textTransform: "uppercase",
                                letterSpacing: ".08em",
                                marginBottom: 12,
                                display: "flex",
                                alignItems: "center",
                                gap: 6,
                            }}>
                                <FaBuilding style={{ marginRight: 6, color: theme.primary }} />
                                Company Information
                            </p>

                            {/* Clickable rows */}
                            {[
                                {
                                    icon: <MdLocationOn />,
                                    text: COMPANY.address,
                                    link: "https://maps.app.goo.gl/QqBYL99MyRnPiAyB8"
                                },
                                {
                                    icon: <FaPhoneAlt />,
                                    text: `${COMPANY.phone1} · ${COMPANY.phone2}`,
                                    link: `tel:${COMPANY.phone1}`
                                },
                                {
                                    icon: <FaEnvelope />,
                                    text: COMPANY.email,
                                    link: `mailto:${COMPANY.email}`
                                },
                                {
                                    icon: <FaGlobe />,
                                    text: COMPANY.website,
                                    link: `https://${COMPANY.website}`
                                },
                            ].map(({ icon, text, link }, index) => (
                                <a
                                    key={index}
                                    href={link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                        display: "flex",
                                        gap: 10,
                                        alignItems: "flex-start",
                                        marginBottom: 8,
                                        textDecoration: "none",
                                        color: theme.dark,
                                        padding: "6px 8px",
                                        borderRadius: 8,
                                        transition: "0.2s",
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.background = theme.primary + "15";
                                        e.currentTarget.style.transform = "translateX(3px)";
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.background = "transparent";
                                        e.currentTarget.style.transform = "translateX(0)";
                                    }}
                                >
                                    {/* Icon */}
                                    <span style={{
                                        fontSize: 14,
                                        flexShrink: 0,
                                        marginTop: 2,
                                        color: theme.primary
                                    }}>
                                        {icon}
                                    </span>

                                    {/* Text */}
                                    <span style={{
                                        fontSize: 12,
                                        fontWeight: 500,
                                        lineHeight: 1.5,
                                    }}>
                                        {text}
                                    </span>
                                </a>
                            ))}
                        </div>

                        {/* Security note */}
                        <div style={{
                            padding: "10px 14px", borderRadius: 10,
                            background: "#f0f9ff", border: "1px solid #bae6fd",
                            fontSize: 11, color: "#0c4a6e", fontWeight: 500,
                            display: "flex", gap: 7, alignItems: "flex-start", lineHeight: 1.6,
                        }}>
                            <span style={{ flexShrink: 0 }}>🔒</span>
                            <span>
                                Powered by{" "}
                                <a
                                    href="https://worldweblogic.com/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                        fontWeight: 700,
                                        color: "#2563eb",
                                        textDecoration: "none"
                                    }}
                                >
                                    World WebLogic HR System
                                </a>.
                            </span>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <p style={{
                    textAlign: "center", fontSize: 11,
                    color: "#9ca3af", marginTop: 18, fontWeight: 500,
                    animation: "fadeUp .4s ease",
                }}>
                    {COMPANY.name} · {COMPANY.website}
                </p>
            </div>
        </div>
    );
}