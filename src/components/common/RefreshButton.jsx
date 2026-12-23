import { useState } from "react";
import Swal from "sweetalert2";

/**
 * Refresh button for a page header. `onRefresh` calls the page's own API loaders again,
 * so the browser page is not reloaded and filters, tabs and the selected month stay as they are.
 * Return a promise from `onRefresh`, or pass `loading`, to keep the button busy until the data arrives.
 */
const RefreshButton = ({ onRefresh, loading = false }) => {
    const [running, setRunning] = useState(false);
    const busy = running || loading;

    const handleClick = async () => {
        if (!navigator.onLine) {
            Swal.fire({ icon: "info", title: "No internet connection", text: "Reconnect, then refresh.", confirmButtonColor: "#6366F1" });
            return;
        }
        setRunning(true);
        try {
            await onRefresh();
        } finally {
            setRunning(false);
        }
    };

    return (
        <button
            type="button"
            className="refresh-data-btn"
            onClick={handleClick}
            disabled={busy}
            aria-busy={busy}
            title="Refresh data"
        >
            <svg className={busy ? "refresh-data-icon spinning" : "refresh-data-icon"} width="15" height="15" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 11a8.1 8.1 0 0 0-15.5-2m-.5-4v4h4" />
                <path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" />
            </svg>
            Refresh
        </button>
    );
};

export default RefreshButton;
