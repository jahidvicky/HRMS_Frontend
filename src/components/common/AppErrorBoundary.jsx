import { Component } from "react";

export default class AppErrorBoundary extends Component {
    state = { hasError: false };

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    componentDidCatch(error) {
        console.error("HRMS failed to render:", error);
    }

    render() {
        if (this.state.hasError) {
            return (
                <main role="alert" style={{ minHeight: "100dvh", display: "grid", placeItems: "center", padding: 24, background: "#f8f7ff", color: "#1c1a3a", fontFamily: "system-ui, sans-serif", textAlign: "center" }}>
                    <section style={{ maxWidth: 420 }}>
                        <h1 style={{ fontSize: 22, marginBottom: 8 }}>HRMS could not load this page</h1>
                        <p style={{ marginBottom: 20, color: "#5b5880" }}>Try reloading. If the problem continues, check your connection and sign in again.</p>
                        <button type="button" onClick={() => window.location.reload()} style={{ minHeight: 44, padding: "10px 20px", border: 0, borderRadius: 8, background: "#4f46e5", color: "white", fontWeight: 600 }}>Reload page</button>
                    </section>
                </main>
            );
        }
        return this.props.children;
    }
}
