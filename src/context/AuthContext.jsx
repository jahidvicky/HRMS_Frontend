import { createContext, useState, useEffect } from "react";
import API from "../services/api";
import StopwatchLoader from "../components/common/StopwatchLoader";
import { safeStorage } from "../utils/safeStorage";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [checking, setChecking] = useState(true);

    // ─────────────────────────────────────────────
    //  ELECTRON IPC
    // ─────────────────────────────────────────────
    const sendTokenToAgent = (token) => {

        if (window.hrmsAgent?.isElectron?.()) {
            window.hrmsAgent.setToken(token);
        }
    };

    // ─────────────────────────────────────────────
    //  SEND TOKEN TO LOCAL AGENT SERVER
    // ─────────────────────────────────────────────
    const sendTokenToAgentServer = async (token) => {

        try {

            const ctrl = new AbortController();

            const timeout = setTimeout(() => {
                ctrl.abort();
            }, 2000);

            await fetch("http://127.0.0.1:57373/set-token", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-hrms-agent-request": "1",
                },
                body: JSON.stringify({ token }),
                signal: ctrl.signal,
            });

            clearTimeout(timeout);

        } catch (e) {
            // Agent not running — silently ignore
        }
    };

    // ─────────────────────────────────────────────
    //  RESTORE AUTHENTICATION ON PAGE REFRESH
    // ─────────────────────────────────────────────
    useEffect(() => {

        const token = safeStorage.getItem("token");

        if (token) {

            API.get("/auth/me")
                .then((res) => {

                    setUser(res.data.user);

                    // Electron window sync
                    sendTokenToAgent(token);

                    // Local tracking agent sync
                    sendTokenToAgentServer(token);
                })
                .catch(() => {

                    safeStorage.removeItem("token");
                    safeStorage.removeItem("user");
                })
                .finally(() => {
                    setChecking(false);
                });

        } else {
            setChecking(false);
        }

    }, []);

    // ─────────────────────────────────────────────
    //  LOGIN
    // ─────────────────────────────────────────────
    const login = (data) => {

        safeStorage.setItem("token", data.token);

        safeStorage.setItem(
            "user",
            JSON.stringify(data.user)
        );

        setUser(data.user);

        // Electron IPC sync
        sendTokenToAgent(data.token);

        // Local tracking agent sync
        sendTokenToAgentServer(data.token);
    };

    const replaceToken = (token) => {
        if (!token) return;
        safeStorage.setItem("token", token);
        sendTokenToAgent(token);
        sendTokenToAgentServer(token);
    };

    // ─────────────────────────────────────────────
    //  LOGOUT
    // ─────────────────────────────────────────────
    const logout = async () => {

        safeStorage.removeItem("token");
        safeStorage.removeItem("user");

        setUser(null);

        // Electron IPC
        if (window.hrmsAgent?.isElectron?.()) {
            window.hrmsAgent.clearToken();
        }

        try {

            const ctrl = new AbortController();

            const timeout = setTimeout(() => {
                ctrl.abort();
            }, 2000);

            await fetch(
                "http://127.0.0.1:57373/clear-token",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "x-hrms-agent-request": "1",
                    },
                    signal: ctrl.signal,
                }
            );

            clearTimeout(timeout);

        } catch (e) {
            // Ignore if agent not running
        }
    };

    // ─────────────────────────────────────────────
    //  LOADING SCREEN
    // ─────────────────────────────────────────────
    if (checking) {
        return <StopwatchLoader />;
    }

    const refreshUser = async () => {
        try {
            const res = await API.get("/auth/me");
            setUser(res.data.user);
            safeStorage.setItem("user", JSON.stringify(res.data.user));
        } catch { /* silent */ }
    };

    // ─────────────────────────────────────────────
    //  PROVIDER
    // ─────────────────────────────────────────────
    return (
        <AuthContext.Provider
            value={{
                user,
                setUser,
                login,
                replaceToken,
                logout,
                refreshUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};
