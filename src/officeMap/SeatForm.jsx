import { useState } from "react";
import { desks, rooms } from "./scene/layout";

const GENDERS = [["male", "Male"], ["female", "Female"], ["neutral", "Prefer not to say"]];

const SeatForm = ({ seat, desk, people, onSave }) => {
    const [values, setValues] = useState({
        name: seat?.name || "",
        gender: seat?.gender || "",
        designation: seat?.designation || "",
        desk,
    });
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const set = (field) => (event) => setValues({ ...values, [field]: event.target.value });
    const isFree = (id) => !people[id] || people[id]._id === seat?._id;
    const designations = [...new Set(Object.values(people).map((person) => person.designation))].sort();

    const submit = async (event) => {
        event.preventDefault();
        const missing = !values.name.trim() ? "Enter a name."
            : !values.gender ? "Choose a gender, so the right character is shown."
                : !values.designation.trim() ? "Enter a designation."
                    : !values.desk ? "Choose a desk." : "";
        setError(missing);
        if (missing) return;
        setSaving(true);
        const problem = await onSave(values, seat);
        setSaving(false);
        setError(problem);
    };

    return (
        <form className="om-form" onSubmit={submit} noValidate>
            <label htmlFor="om-name">Name</label>
            <input id="om-name" value={values.name} onChange={set("name")} maxLength={60} autoComplete="off" />

            <fieldset>
                <legend>Gender</legend>
                <div className="om-choice">
                    {GENDERS.map(([value, label]) => (
                        <label key={value}>
                            <input type="radio" name="om-gender" value={value} checked={values.gender === value} onChange={set("gender")} />
                            <span>{label}</span>
                        </label>
                    ))}
                </div>
            </fieldset>

            <label htmlFor="om-designation">Designation</label>
            <input id="om-designation" list="om-designations" value={values.designation} onChange={set("designation")} maxLength={60} autoComplete="off" />
            <datalist id="om-designations">{designations.map((text) => <option key={text} value={text} />)}</datalist>

            <label htmlFor="om-desk">Desk</label>
            <select id="om-desk" value={isFree(values.desk) ? values.desk : ""} onChange={set("desk")}>
                <option value="">Choose a free desk</option>
                {rooms.map((room) => {
                    const free = desks.filter(({ id, room: roomId }) => roomId === room.id && isFree(id));
                    return free.length > 0 && (
                        <optgroup key={room.id} label={room.name}>
                            {free.map(({ id }) => <option key={id} value={id}>{id}</option>)}
                        </optgroup>
                    );
                })}
            </select>

            {error && <p className="om-error" role="alert">{error}</p>}
            <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving..." : seat ? "Save changes" : "Add to office"}
            </button>
        </form>
    );
};

export default SeatForm;
