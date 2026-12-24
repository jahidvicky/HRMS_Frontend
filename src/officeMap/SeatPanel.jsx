import { useEffect, useEffectEvent, useRef } from "react";
import { ListSkeleton } from "../components/common/Skeleton";
import { desks, deskById, roomOf, rooms } from "./scene/layout";
import SeatForm from "./SeatForm";

const PeopleList = ({ people, canEdit, onChoose }) => {
    const seated = desks.filter((desk) => people[desk.id]).length;
    return (
        <>
            <p className="om-count">{seated} {seated === 1 ? "person" : "people"}, {desks.length - seated} free {desks.length - seated === 1 ? "desk" : "desks"}</p>
            {rooms.filter((room) => desks.some((desk) => desk.room === room.id)).map((room) => (
                <section key={room.id} className="om-room">
                    <h3>{room.name}</h3>
                    {desks.filter((desk) => desk.room === room.id).map(({ id }) => {
                        const seat = people[id];
                        return (
                            <button key={id} type="button" disabled={!seat && !canEdit} onClick={() => onChoose(id)}>
                                <span className={seat ? "om-tag" : "om-tag om-tag-free"}>{id}</span>
                                <span className="om-who">
                                    {seat && <b>{seat.name}</b>}
                                    <small>{seat ? seat.designation : canEdit ? "Free desk. Add a person" : "Free desk"}</small>
                                </span>
                            </button>
                        );
                    })}
                </section>
            ))}
        </>
    );
};

const PersonCard = ({ seat, canEdit, atDesk, onWalk, onEdit, onRemove }) => (
    <>
        <p className="om-role">{seat.designation}</p>
        <dl>
            <dt>Desk</dt><dd>{seat.desk}</dd>
            <dt>Room</dt><dd>{roomOf(deskById(seat.desk).room).name}</dd>
        </dl>
        <div className="om-actions">
            {onWalk && (
                <button type="button" className="btn btn-primary" disabled={atDesk} onClick={() => onWalk(seat.desk)}>
                    {atDesk ? "You are at this desk" : "Walk to desk"}
                </button>
            )}
            {canEdit && <button type="button" className="btn btn-ghost" onClick={() => onEdit(seat)}>Edit or move</button>}
            {canEdit && <button type="button" className="btn btn-ghost om-remove" onClick={() => onRemove(seat)}>Remove</button>}
        </div>
    </>
);

const SeatPanel = ({ panel, people, loading, canEdit, atDesk, onClose, onChoose, onWalk, onEdit, onRemove, onSave, onDraft }) => {
    const box = useRef(null);
    const seat = panel.view === "person" ? people[panel.desk] : null;

    const closeOnEscape = useEffectEvent((event) => {
        if (event.key === "Escape" && !document.querySelector(".swal2-container")) onClose();
    });
    useEffect(() => {
        const handler = (event) => closeOnEscape(event);
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, []);
    useEffect(() => { box.current?.scrollTo(0, 0); }, [panel]);

    // The person was removed by someone else and the list has been refreshed since.
    if (panel.view === "person" && !seat) return null;

    const title = { people: "People", person: seat?.name, form: panel.seat ? "Edit person" : "Add person" }[panel.view];

    return (
        <aside className="om-panel" ref={box} aria-labelledby="om-panel-title">
            <div className="om-panel-head">
                <h2 id="om-panel-title">{title}</h2>
                <button type="button" className="om-close" aria-label="Close panel" onClick={onClose}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
            </div>
            {panel.view === "people" && (loading ? <ListSkeleton rows={6} /> : <PeopleList people={people} canEdit={canEdit} onChoose={onChoose} />)}
            {seat && <PersonCard seat={seat} canEdit={canEdit} atDesk={atDesk === seat.desk} onWalk={onWalk} onEdit={onEdit} onRemove={onRemove} />}
            {panel.view === "form" && canEdit && (
                <SeatForm key={`${panel.seat?._id}-${panel.desk}`} seat={panel.seat} desk={panel.desk} people={people} onSave={onSave} onDraft={onDraft} />
            )}
        </aside>
    );
};

export default SeatPanel;
