import { useState } from "react";
import { deskById, desks } from "./scene/layout";

const GENDERS = [["male", "Male"], ["female", "Female"], ["neutral", "Prefer not to say"]];

const SeatForm = ({ seat, desk, people, onSave, onDraft }) => {
    const [values, setValues] = useState({
        name: seat?.name || "",
        gender: seat?.gender || "",
        designation: seat?.designation || "",
        desk,
    });
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const isFree = (id) => !people[id] || people[id]._id === seat?._id;
    const freeDesks = desks.map(({ id }) => id).filter((id) => !people[id]);
    const designations = [...new Set(Object.values(people).map((person) => person.designation))].sort();

    const deskProblem = (id) => {
        if (!id) return "Enter a desk number.";
        if (!deskById(id)) return `There is no desk ${id}. Use 1 to 12, R1, M1, M2 or M3.`;
        return isFree(id) ? "" : `${people[id].name} sits at desk ${id}. Enter another desk.`;
    };

    // Shows the person in the office as they would look, before anything is saved.
    const preview = (next) => {
        const place = deskProblem(next.desk) ? seat?.desk : next.desk;
        onDraft(place && next.gender ? {
            _id: seat?._id,
            desk: place,
            gender: next.gender,
            // The name also picks the hair and clothes, so an existing person keeps the saved one here.
            name: seat?.name || next.name.trim() || "New person",
            designation: next.designation.trim(),
        } : null);
    };

    const change = (field, value) => {
        const next = { ...values, [field]: value };
        setValues(next);
        setError("");
        if (field === "gender" || field === "desk") preview(next);
    };

    const submit = async (event) => {
        event.preventDefault();
        const problem = !values.name.trim() ? "Enter a name."
            : !values.gender ? "Choose a gender."
                : !values.designation.trim() ? "Enter a designation." : deskProblem(values.desk);
        setError(problem);
        if (problem) return;
        setSaving(true);
        const refused = await onSave(values, seat);
        setSaving(false);
        setError(refused);
    };

    return (
        <form className="om-form" onSubmit={submit} noValidate>
            <label htmlFor="om-name">Name</label>
            <input id="om-name" value={values.name} onChange={(event) => change("name", event.target.value)}
                onBlur={() => { if (!seat) preview(values); }} maxLength={60} autoComplete="off" />

            <fieldset>
                <legend>Gender</legend>
                <div className="om-choice">
                    {GENDERS.map(([value, label]) => (
                        <label key={value}>
                            <input type="radio" name="om-gender" value={value} checked={values.gender === value} onChange={() => change("gender", value)} />
                            <span>{label}</span>
                        </label>
                    ))}
                </div>
            </fieldset>
            {values.gender === "neutral" && <p className="om-help">Only the chair is shown at this desk.</p>}

            <label htmlFor="om-designation">Designation</label>
            <input id="om-designation" list="om-designations" value={values.designation}
                onChange={(event) => change("designation", event.target.value)} maxLength={60} autoComplete="off" />
            <datalist id="om-designations">{designations.map((text) => <option key={text} value={text} />)}</datalist>

            <label htmlFor="om-desk">Desk number</label>
            <input id="om-desk" value={values.desk} aria-describedby="om-desk-help"
                onChange={(event) => change("desk", event.target.value.trim().toUpperCase())} maxLength={5} autoComplete="off" />
            <p id="om-desk-help" className="om-help">
                {freeDesks.length ? `Free now: ${freeDesks.join(", ")}` : "Every desk is taken."}
            </p>

            {error && <p className="om-error" role="alert">{error}</p>}
            <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving..." : seat ? "Save changes" : "Add to office"}
            </button>
        </form>
    );
};

export default SeatForm;
