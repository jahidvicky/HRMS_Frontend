import { useState, useContext } from "react";
import API from "../../services/api";
import { AuthContext } from "../../context/AuthContext";
import {
    useNavigate,
    Link
} from "react-router-dom";

import {
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ShieldCheck,
    AlertCircle,
    LoaderCircle,
} from "lucide-react";

import "./Auth.css";
import logo from "/logo4.png";

const EyeIcon = ({ open }) =>
    open ? (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    ) : (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
            <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
            <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
    );

const Login = () => {
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: "", password: "" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [attemptInfo, setAttemptInfo] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading) return;

        setError("");
        setLoading(true);

        try {
            let device = {};
            if (window.hrmsAgent?.getDeviceInfo && window.hrmsAgent?.getDeviceToken) {
                try {
                    const info = await window.hrmsAgent.getDeviceInfo();
                    const deviceToken = await window.hrmsAgent.getDeviceToken();
                    device = { ...info, deviceToken };
                } catch { /* Browser login remains available. */ }
            }
            const res = await API.post(
                "/auth/login",
                {
                    email: form.email.trim().toLowerCase(),
                    password: form.password,
                    ...device,
                }
            );

            if (res.data.deviceToken && window.hrmsAgent?.setDeviceToken) {
                await window.hrmsAgent.setDeviceToken(res.data.deviceToken, res.data.user._id).catch(() => {});
            }

            login(res.data);

            setAttemptInfo(null);

            const role = res.data.user.role;

            const destinations = {
                hr: "/hr",
                tl: "/tl",
                manager: "/manager",
                superadmin: "/superadmin",
                employee: "/employee",
            };

            navigate(
                destinations[role] || "/employee",
                {
                    replace: true,
                }
            );

        } catch (err) {
            const data = err.response?.data;

            setError(
                typeof data === "string"
                    ? data
                    : data?.message ||
                    "Unable to sign in."
            );

            if (
                typeof data?.attemptsRemaining === "number"
            ) {
                setAttemptInfo({
                    used: data.attemptsUsed,
                    remaining: data.attemptsRemaining,
                    resetAt: data.resetAt,
                });
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="secure-auth-page">

            <div className="secure-auth-card">

                <img
                    src={logo}
                    alt="World WebLogic"
                    className="secure-auth-logo"
                />

                <div className="secure-auth-heading">

                    <h1>Welcome back</h1>

                    <p>
                        Sign in securely to your HRMS workspace.
                    </p>

                </div>

                <form onSubmit={handleSubmit}>

                    <label
                        htmlFor="login-email"
                        className="secure-label"
                    >
                        Work email address
                    </label>

                    <div className="secure-input-wrap">

                        <Mail size={18} />

                        <input
                            id="login-email"
                            type="email"
                            value={form.email}
                            placeholder="you@company.com"
                            autoComplete="username"
                            required
                            onChange={(e) => {
                                setForm(prev => ({
                                    ...prev,
                                    email: e.target.value,
                                }));

                                setAttemptInfo(null);
                                setError("");
                            }}
                        />

                    </div>

                    <label
                        htmlFor="login-password"
                        className="secure-label"
                    >
                        Password
                    </label>

                    <div className="secure-input-wrap">

                        <LockKeyhole size={18} />

                        <input
                            id="login-password"
                            type={
                                showPassword
                                    ? "text"
                                    : "password"
                            }
                            value={form.password}
                            placeholder="Enter your password"
                            autoComplete="current-password"
                            required
                            onChange={(e) =>
                                setForm(prev => ({
                                    ...prev,
                                    password: e.target.value,
                                }))
                            }
                        />

                        <button
                            type="button"
                            className="secure-eye"
                            aria-label={
                                showPassword
                                    ? "Hide password"
                                    : "Show password"
                            }
                            onClick={() =>
                                setShowPassword(v => !v)
                            }
                        >

                            {showPassword
                                ? <EyeOff size={18} />
                                : <Eye size={18} />}

                        </button>

                    </div>

                    {attemptInfo && (
                        <div
                            className="secure-attempt-box"
                            aria-live="polite"
                        >

                            <strong>
                                Login security
                            </strong>

                            <div className="secure-attempt-bars">

                                {Array.from(
                                    { length: 5 },
                                    (_, index) => (
                                        <span
                                            key={index}
                                            className={
                                                index < attemptInfo.used
                                                    ? "used"
                                                    : ""
                                            }
                                        />
                                    )
                                )}

                            </div>

                            <p>
                                {attemptInfo.remaining} of 5
                                attempts remaining
                            </p>

                            {attemptInfo.remaining === 0 && (
                                <small>

                                    Try again after{" "}

                                    {new Date(
                                        attemptInfo.resetAt
                                    ).toLocaleString("en-IN", {
                                        timeZone: "Asia/Kolkata",
                                        day: "numeric",
                                        month: "short",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                        hour12: true,
                                    })}

                                    {" "}IST.

                                </small>
                            )}

                        </div>
                    )}

                    {error && (
                        <div
                            className="secure-alert error"
                            role="alert"
                        >
                            <AlertCircle size={18} />
                            <span>{error}</span>
                        </div>
                    )}

                    <button
                        type="submit"
                        className="secure-submit"
                        disabled={loading}
                    >

                        {loading ? (
                            <>
                                <LoaderCircle
                                    size={18}
                                    className="secure-spinner"
                                />

                                Signing in...
                            </>
                        ) : (
                            "Sign In"
                        )}

                    </button>

                </form>

                <Link
                    to="/reset-password"
                    className="secure-back-link"
                >
                    Forgot or setting up your password?
                </Link>

                <div className="secure-footer">

                    <ShieldCheck size={16} />

                    World WebLogic HRMS

                </div>

            </div>

        </main>
    );
};

export default Login;
