import { Component, lazy, Suspense, useContext, useEffect, useState } from "react";
import API from "../services/api";
import { AuthContext } from "../context/AuthContext";
import { indiaDayKey } from "../utils/dayKey";
import { celebrationsFor, isOffDay } from "./festivals";
import { hasSeen, markSeen } from "./seen";

const CelebrationPlayer = lazy(() => import("./CelebrationPlayer"));

// A celebration is decoration: if it cannot load or draw, the page carries on without it.
export class QuietBoundary extends Component {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    render() {
        return this.state.failed ? null : this.props.children;
    }
}

const whenVisible = (callback) => {
    if (!document.hidden) {
        callback();
        return () => {};
    }
    const onChange = () => {
        if (document.hidden) return;
        document.removeEventListener("visibilitychange", onChange);
        callback();
    };
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
};

// Plays today's festival, birthday or work anniversary once for the signed-in person.
// `ready` says the person may see it now, for example after punching in. On a holiday or
// weekend nobody can punch in, so it plays without waiting for `ready`.
const FestivalCelebration = ({ ready = false }) => {
    const { user } = useContext(AuthContext);
    const userId = user?._id;
    const [today, setToday] = useState(() => indiaDayKey());
    const [playing, setPlaying] = useState(null);

    // The desktop window can stay open for days.
    useEffect(() => {
        const checkDay = () => setToday(indiaDayKey());
        window.addEventListener("focus", checkDay);
        return () => window.removeEventListener("focus", checkDay);
    }, []);

    useEffect(() => {
        if (!userId) return undefined;
        let cancelled = false;
        let stopWaiting = () => {};

        API.get("/holidays").then(({ data }) => {
            if (cancelled) return;
            const holidays = data.holidays || [];
            if (!ready && !isOffDay(today, holidays)) return;
            const items = celebrationsFor(today, holidays, user).filter((item) => !hasSeen(userId, item.id));
            if (!items.length) return;
            stopWaiting = whenVisible(() => setPlaying((current) => current || items));
        }).catch(() => { /* no celebration today */ });

        return () => {
            cancelled = true;
            stopWaiting();
        };
    }, [userId, ready, today]);

    if (!playing) return null;
    return (
        <QuietBoundary>
            <Suspense fallback={null}>
                <CelebrationPlayer
                    items={playing}
                    onShow={(item) => markSeen(userId, item.id)}
                    onDone={() => setPlaying(null)}
                />
            </Suspense>
        </QuietBoundary>
    );
};

export default FestivalCelebration;
