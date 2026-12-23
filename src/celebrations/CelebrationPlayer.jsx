import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./celebrations.css";
import Particles from "./Particles";
import { celebrationLook } from "./looks";
import { playSound } from "./sound";

const SHOW_MS = 5000;
const FADE_MS = 450;

const loadFont = () => Promise.race([
    document.fonts?.load?.('48px "Festive Script"') ?? Promise.resolve(),
    new Promise((resolve) => setTimeout(resolve, 800)),
]).catch(() => {});

const longDate = (day) => new Date(`${day}T00:00:00Z`)
    .toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

// Plays the celebrations one after the other, 5 seconds each, over the whole screen.
// The layer lets every click through, so the page underneath stays usable.
const CelebrationPlayer = ({ items, onShow, onDone }) => {
    const [index, setIndex] = useState(0);
    const [fontReady, setFontReady] = useState(false);
    const [leavingId, setLeavingId] = useState(null);
    const callbacks = useRef({});
    useEffect(() => { callbacks.current = { onShow, onDone }; });

    const item = items[index];

    useEffect(() => {
        let mounted = true;
        loadFont().then(() => mounted && setFontReady(true));
        return () => { mounted = false; };
    }, []);

    useEffect(() => {
        if (!fontReady) return undefined;
        if (!item) {
            callbacks.current.onDone?.();
            return undefined;
        }
        callbacks.current.onShow?.(item);
        const stopSound = playSound(celebrationLook(item).sound);
        const fade = setTimeout(() => setLeavingId(item.id), SHOW_MS - FADE_MS);
        const next = setTimeout(() => setIndex((current) => current + 1), SHOW_MS);
        return () => {
            clearTimeout(fade);
            clearTimeout(next);
            stopSound();
        };
    }, [fontReady, item]);

    useEffect(() => {
        const onKey = (event) => { if (event.key === "Escape") callbacks.current.onDone?.(); };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    if (!fontReady || !item) return null;
    const { Scene, particles, title, line } = celebrationLook(item);

    return createPortal(
        <div key={item.id} className={`fc-layer fc-${item.key}${leavingId === item.id ? " fc-leaving" : ""}`}>
            <div className="fc-art" aria-hidden="true">
                <Scene item={item} />
                {particles && <Particles effect={particles} />}
            </div>
            <div className="fc-message" role="status">
                <p className="fc-title">{title}</p>
                <p className="fc-line">{line}</p>
                {!item.today && <p className="fc-date">{longDate(item.day)}</p>}
            </div>
            <button type="button" className="fc-close" onClick={() => onDone?.()}>
                Close <span aria-hidden="true">✕</span>
            </button>
        </div>,
        document.body,
    );
};

export default CelebrationPlayer;
