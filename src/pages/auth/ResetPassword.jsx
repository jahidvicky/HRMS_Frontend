import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";

import {
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ShieldCheck,
    ArrowLeft,
    AlertCircle,
    CheckCircle2,
    LoaderCircle,
} from "lucide-react";

import API from "../../services/api";
import logo from "/logo4.png";

import "./Auth.css";

export default function ResetPassword() {
    const [params] = useSearchParams();

    const [token] = useState(
        () => params.get("token") || ""
    );

    useEffect(() => {
        if (token) {
            window.history.replaceState(
                window.history.state,
                "",
                window.location.pathname
            );
        }
    }, [token]);
    const [email, setEmail] = useState("");

    const [password, setPassword] = useState("");

    const [confirmPassword, setConfirmPassword] =
        useState("");

    const [showPassword, setShowPassword] =
        useState(false);

    const [loading, setLoading] =
        useState(false);

    const [completed, setCompleted] =
        useState(false);

    const [message, setMessage] =
        useState("");

    const [error, setError] =
        useState("");

    const [attemptInfo, setAttemptInfo] =
        useState(null);


    const updateAttempts = (data) => {
        if (
            typeof data?.attemptsRemaining === "number"
        ) {
            setAttemptInfo({
                used: data.attemptsUsed,
                remaining: data.attemptsRemaining,
                resetAt: data.resetAt,
            });
        }
    };

    const submit = async (event) => {
        event.preventDefault();

        if (loading || completed) return;

        setError("");
        setMessage("");

        if (token) {
            if (password.length < 12) {
                return setError(
                    "Password must contain at least 12 characters."
                );
            }

            if (
                new TextEncoder().encode(password).length > 72
            ) {
                return setError(
                    "Password is too long."
                );
            }

            if (password !== confirmPassword) {
                return setError(
                    "Passwords do not match."
                );
            }
        }

        setLoading(true);

        try {
            if (token) {
                const result = await API.post(
                    "/auth/password-reset/complete",
                    {
                        token,
                        password,
                        confirmPassword,
                    }
                );

                setMessage(result.data.message);

                setCompleted(true);

                setPassword("");
                setConfirmPassword("");

            } else {
                const result = await API.post(
                    "/auth/password-reset/request",
                    {
                        email: email.trim().toLowerCase(),
                    }
                );

                setMessage(result.data.message);

                updateAttempts(result.data);
            }

        } catch (err) {
            const data = err.response?.data;

            setError(
                typeof data === "string"
                    ? data
                    : data?.message ||
                    "Unable to process the request."
            );

            updateAttempts(data);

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
                    <h1>
                        {completed
                            ? "Password updated"
                            : token
                                ? "Create new password"
                                : "Forgot password?"}
                    </h1>

                    <p>
                        {completed
                            ? "Your account is ready to use."
                            : token
                                ? "Create a strong password to protect your HRMS account."
                                : "Enter your registered email to receive a secure password reset link."}
                    </p>
                </div>

                {!completed && (
                    <form onSubmit={submit}>

                        {token ? (
                            <>
                                <label
                                    htmlFor="new-password"
                                    className="secure-label"
                                >
                                    New password
                                </label>

                                <div className="secure-input-wrap">

                                    <LockKeyhole size={18} />

                                    <input
                                        id="new-password"
                                        type={
                                            showPassword
                                                ? "text"
                                                : "password"
                                        }
                                        value={password}
                                        onChange={(e) =>
                                            setPassword(e.target.value)
                                        }
                                        placeholder="Minimum 12 characters"
                                        autoComplete="new-password"
                                        minLength={12}
                                        required
                                    />

                                    <button
                                        type="button"
                                        className="secure-eye"
                                        aria-label={
                                            showPassword
                                                ? "Hide passwords"
                                                : "Show passwords"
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

                                <label
                                    htmlFor="confirm-password"
                                    className="secure-label"
                                >
                                    Confirm password
                                </label>

                                <div className="secure-input-wrap">

                                    <LockKeyhole size={18} />

                                    <input
                                        id="confirm-password"
                                        type={
                                            showPassword
                                                ? "text"
                                                : "password"
                                        }
                                        value={confirmPassword}
                                        onChange={(e) =>
                                            setConfirmPassword(
                                                e.target.value
                                            )
                                        }
                                        placeholder="Repeat your password"
                                        autoComplete="new-password"
                                        required
                                    />

                                </div>

                                <div className="secure-password-rules">

                                    <span className={
                                        password.length >= 12
                                            ? "rule-valid"
                                            : ""
                                    }>
                                        <CheckCircle2 size={15} />
                                        Minimum 12 characters
                                    </span>

                                    <span className={
                                        password &&
                                            new TextEncoder()
                                                .encode(password).length <= 72
                                            ? "rule-valid"
                                            : ""
                                    }>
                                        <CheckCircle2 size={15} />
                                        Within maximum password length
                                    </span>

                                    <span className={
                                        password &&
                                            password === confirmPassword
                                            ? "rule-valid"
                                            : ""
                                    }>
                                        <CheckCircle2 size={15} />
                                        Passwords match
                                    </span>

                                </div>
                            </>
                        ) : (
                            <>
                                <label
                                    htmlFor="reset-email"
                                    className="secure-label"
                                >
                                    Registered email
                                </label>

                                <div className="secure-input-wrap">

                                    <Mail size={18} />

                                    <input
                                        id="reset-email"
                                        type="email"
                                        value={email}
                                        placeholder="you@company.com"
                                        autoComplete="email"
                                        required
                                        onChange={(e) => {
                                            setEmail(e.target.value);
                                            setAttemptInfo(null);
                                            setError("");
                                            setMessage("");
                                        }}
                                    />

                                </div>

                                {attemptInfo && (
                                    <div
                                        className="secure-attempt-box"
                                        aria-live="polite"
                                    >

                                        <strong>
                                            Daily reset requests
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
                                            requests remaining
                                        </p>

                                        <small>
                                            Limit resets at midnight IST.
                                        </small>

                                    </div>
                                )}
                            </>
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

                        {message && (
                            <div
                                className="secure-alert success"
                                role="status"
                            >
                                <CheckCircle2 size={18} />
                                <span>{message}</span>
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

                                    Please wait...
                                </>
                            ) : token
                                ? "Update password"
                                : "Send reset link"}

                        </button>

                    </form>
                )}

                {completed && (
                    <div
                        className="secure-alert success"
                        role="status"
                    >
                        <CheckCircle2 size={20} />
                        <span>{message}</span>
                    </div>
                )}

                <Link
                    to="/login"
                    className="secure-back-link"
                >
                    <ArrowLeft size={16} />

                    Back to sign in
                </Link>

                <div className="secure-footer">

                    <ShieldCheck size={16} />

                    World WebLogic HRMS

                </div>

            </div>

        </main>
    );
}
