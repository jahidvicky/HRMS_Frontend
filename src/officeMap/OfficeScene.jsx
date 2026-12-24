import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Skeleton } from "../components/common/Skeleton";
import DeskSearch from "./DeskSearch";
import { OfficeMap as Office3D } from "./scene/office";
import { rooms } from "./scene/layout";

const ARROWS = [
    { side: "up", label: "Move forward", x: 0, z: 1, path: "M12 5l7 9H5z" },
    { side: "left", label: "Move left", x: -1, z: 0, path: "M5 12l9-7v14z" },
    { side: "right", label: "Move right", x: 1, z: 0, path: "M19 12l-9 7V5z" },
    { side: "down", label: "Move back", x: 0, z: -1, path: "M12 19l-7-9h14z" },
];

const HINTS = {
    walk: "Drag to look around. Use the arrows to move. Point at or tap a person to see the name.",
    top: "Drag to move the map. Scroll or pinch to zoom. Point at or tap a person to see the name.",
};

// The signs inside the office are drawn once, so their font has to be there before that.
const fontsReady = () => Promise.race([
    Promise.all([500, 700, 800].map((weight) => document.fonts.load(`${weight} 40px "Baloo 2"`))).catch(() => {}),
    new Promise((resolve) => setTimeout(resolve, 2500)),
]);

const OfficeScene = ({ people, shownPeople, scene, onReady, onDesk, onFloor, onRoom, onFind, onAtDesk, children }) => {
    const holder = useRef(null);
    const [mode, setMode] = useState("walk");
    const [unsupported, setUnsupported] = useState(false);
    const [hint, setHint] = useState(true);

    const deskChosen = useEffectEvent((desk) => onDesk(desk));
    const deskReached = useEffectEvent((desk) => onAtDesk(desk));
    const floorChosen = useEffectEvent(() => { setHint(false); onFloor(); });

    useEffect(() => {
        let office = null;
        let left = false;
        fontsReady().then(() => {
            if (left) return;
            try {
                office = new Office3D(holder.current);
            } catch (error) {
                console.error("Office map: 3D is not available", error);
                setUnsupported(true);
                return;
            }
            office.addEventListener("mode", (event) => { setMode(event.detail); setHint(true); });
            office.addEventListener("desk", (event) => deskChosen(event.detail));
            office.addEventListener("at", (event) => deskReached(event.detail));
            office.addEventListener("floor", () => floorChosen());
            onReady(office);
        });
        return () => {
            left = true;
            office?.destroy();
            onReady(null);
        };
    }, [onReady]);

    useEffect(() => { scene?.setPeople(shownPeople); }, [scene, shownPeople]);

    useEffect(() => {
        if (!scene || !hint) return undefined;
        const timer = setTimeout(() => setHint(false), 8000);
        return () => clearTimeout(timer);
    }, [scene, hint, mode]);

    const push = (arrow) => { setHint(false); scene?.push(arrow.x, arrow.z); };
    const stop = () => scene?.push(0, 0);

    return (
        <section className="om-stage" aria-label="Office map">
            <div ref={holder} className="om-scene" role="img" aria-label="3D view of the office. The People list has the same information." />
            {!scene && !unsupported && (
                <div className="om-cover" role="status" aria-label="Loading"><Skeleton height="100%" radius={0} /></div>
            )}
            {unsupported && <p className="om-cover om-unsupported">This device cannot show 3D graphics. Open People to see who sits where.</p>}

            <div className="om-top">
                <DeskSearch people={people} onFind={(desk) => { scene?.setMode("walk"); onFind(desk); }} />
                <div className="om-views" role="group" aria-label="View">
                    <button type="button" aria-pressed={mode === "walk"} onClick={() => scene?.setMode("walk")}>Walk</button>
                    <button type="button" aria-pressed={mode === "top"} onClick={() => scene?.setMode("top")}>Top view</button>
                </div>
            </div>

            <div className="om-pad" role="group" aria-label="Move">
                {ARROWS.map((arrow) => (
                    <button
                        key={arrow.side}
                        type="button"
                        className={`om-${arrow.side}`}
                        aria-label={arrow.label}
                        onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); push(arrow); }}
                        onPointerUp={stop}
                        onPointerCancel={stop}
                        onLostPointerCapture={stop}
                        onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") push(arrow); }}
                        onKeyUp={stop}
                        onBlur={stop}
                        onContextMenu={(event) => event.preventDefault()}
                    >
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={arrow.path} /></svg>
                    </button>
                ))}
            </div>

            <nav className="om-rooms" aria-label="Go to a room">
                {rooms.map((room) => (
                    <button key={room.id} type="button" onClick={() => { onRoom(); setHint(false); scene?.goToRoom(room.id); }}>{room.name}</button>
                ))}
            </nav>

            {scene && <p className={hint ? "om-hint" : "om-hint om-hint-gone"}>{HINTS[mode]}</p>}
            {children}
        </section>
    );
};

export default OfficeScene;
