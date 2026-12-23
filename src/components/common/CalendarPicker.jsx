import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Calendar from "react-calendar";

const PANEL_WIDTH = 288;
const GAP = 6;
const EDGE = 8;

const Chevron = ({ d, size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={d} />
    </svg>
);

/**
 * Button that opens a calendar to pick a month (`mode="month"`) or a day (`mode="day"`).
 * Clicking the year at the top of the calendar goes up to the list of years.
 *
 * value       Date to show as selected, or null
 * onPick      called with the picked Date (the first of the month in month mode)
 * openAt      optional Date to open the calendar on when nothing is selected
 * label       text on the button
 * isMarked    optional (date) => boolean, puts a dot on months or days that have data
 * footer      optional ({ shownDate, close }) => node, for extra buttons under the calendar (hidden while choosing a year)
 */
const CalendarPicker = ({ mode = "month", value, openAt, onPick, label, ariaLabel, isMarked, footer, active = false }) => {
    const [open, setOpen] = useState(false);
    const [shownDate, setShownDate] = useState(() => value || new Date());
    const [view, setView] = useState(mode === "day" ? "month" : "year");
    const [position, setPosition] = useState(null);
    const triggerRef = useRef(null);
    const panelRef = useRef(null);
    const panelId = useId();
    const baseView = mode === "day" ? "month" : "year";

    const close = () => {
        setOpen(false);
        triggerRef.current?.focus();
    };

    const toggle = () => {
        if (!open) {
            setShownDate(value || openAt || new Date());
            setView(baseView);
            setPosition(null);
        }
        setOpen(!open);
    };

    // The panel sits in <body>, so cards that hide their overflow cannot cut it off.
    useLayoutEffect(() => {
        if (!open) return undefined;
        const place = () => {
            const button = triggerRef.current?.getBoundingClientRect();
            const panel = panelRef.current;
            if (!button || !panel) return;
            const width = Math.min(PANEL_WIDTH, window.innerWidth - EDGE * 2);
            const centred = button.left + button.width / 2 - width / 2;
            const left = Math.max(EDGE, Math.min(centred, window.innerWidth - width - EDGE));
            const below = button.bottom + GAP;
            const above = button.top - GAP - panel.offsetHeight;
            const fitsBelow = below + panel.offsetHeight <= window.innerHeight - EDGE;
            setPosition({ left, width, top: fitsBelow || above < EDGE ? below : above });
        };
        place();
        const resize = new ResizeObserver(place);
        resize.observe(panelRef.current);
        window.addEventListener("resize", place);
        window.addEventListener("scroll", place, true);
        return () => {
            resize.disconnect();
            window.removeEventListener("resize", place);
            window.removeEventListener("scroll", place, true);
        };
    }, [open]);

    useEffect(() => {
        if (!open) return undefined;
        const onPointerDown = (event) => {
            if (!panelRef.current?.contains(event.target) && !triggerRef.current?.contains(event.target)) setOpen(false);
        };
        const onKeyDown = (event) => {
            if (event.key !== "Escape") return;
            setOpen(false);
            triggerRef.current?.focus();
        };
        document.addEventListener("pointerdown", onPointerDown);
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("pointerdown", onPointerDown);
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [open]);

    const pick = (date) => {
        onPick(date);
        close();
    };

    return (
        <>
            <button
                ref={triggerRef}
                type="button"
                className={`cp-trigger${active ? " is-active" : ""}`}
                onClick={toggle}
                aria-haspopup="dialog"
                aria-expanded={open}
                aria-controls={open ? panelId : undefined}
                aria-label={ariaLabel ? `${ariaLabel}: ${label}` : undefined}
            >
                <Chevron size={15} d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
                <span>{label}</span>
                <Chevron size={13} d="M6 9l6 6 6-6" />
            </button>

            {open && createPortal(
                <div
                    ref={panelRef}
                    id={panelId}
                    className="cp-panel"
                    role="dialog"
                    aria-label={ariaLabel || "Choose a date"}
                    style={{
                        left: position?.left ?? 0,
                        top: position?.top ?? 0,
                        width: position?.width ?? PANEL_WIDTH,
                        visibility: position ? "visible" : "hidden",
                    }}
                >
                    <Calendar
                        value={value}
                        activeStartDate={new Date(shownDate.getFullYear(), view === "month" ? shownDate.getMonth() : 0, 1)}
                        view={view}
                        maxDetail={baseView}
                        minDetail="decade"
                        onChange={pick}
                        onActiveStartDateChange={({ activeStartDate }) => activeStartDate && setShownDate(activeStartDate)}
                        onViewChange={({ view: next }) => setView(next)}
                        formatMonth={(locale, date) => date.toLocaleDateString("en-US", { month: "short" })}
                        locale="en-US"
                        prevLabel={<Chevron d="M15 18l-6-6 6-6" />}
                        nextLabel={<Chevron d="M9 18l6-6-6-6" />}
                        prev2Label={null}
                        next2Label={null}
                        tileContent={({ date, view: tileView }) =>
                            tileView === baseView && isMarked?.(date) ? <span className="cp-dot" /> : null}
                    />
                    {footer && view !== "decade" && <div className="cp-footer">{footer({ shownDate, close })}</div>}
                </div>,
                document.body
            )}
        </>
    );
};

export default CalendarPicker;
