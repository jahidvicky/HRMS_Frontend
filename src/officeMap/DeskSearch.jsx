import { useState } from "react";

const DeskSearch = ({ people, onFind }) => {
    const [text, setText] = useState("");
    const [active, setActive] = useState(0);
    const [open, setOpen] = useState(false);

    const query = text.trim().toLowerCase();
    const matches = query
        ? Object.values(people)
            .filter(({ desk, name, designation }) => `${name} ${designation} ${desk}`.toLowerCase().includes(query))
            .slice(0, 6)
        : [];
    const shown = open && !!query;

    const choose = (seat) => {
        if (!seat) return;
        setText("");
        setOpen(false);
        onFind(seat.desk);
    };

    const handleKey = (event) => {
        if (event.key === "Enter") {
            choose(matches[active]);
            event.currentTarget.blur();
        } else if (event.key === "Escape") {
            setOpen(false);
        } else if (matches.length && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
            event.preventDefault();
            setActive((active + (event.key === "ArrowDown" ? 1 : -1) + matches.length) % matches.length);
        }
    };

    return (
        <div className="om-find">
            <input
                type="search"
                value={text}
                placeholder="Search name or desk"
                autoComplete="off"
                role="combobox"
                aria-label="Search name, designation or desk"
                aria-expanded={shown}
                aria-controls="om-results"
                aria-activedescendant={shown && matches.length ? `om-result-${active}` : undefined}
                onChange={(event) => { setText(event.target.value); setActive(0); setOpen(true); }}
                onFocus={() => setOpen(true)}
                onBlur={() => setOpen(false)}
                onKeyDown={handleKey}
            />
            {shown && (
                <ul id="om-results" className="om-results" role="listbox" aria-label="People found">
                    {matches.map((seat, index) => (
                        <li
                            key={seat.desk}
                            id={`om-result-${index}`}
                            role="option"
                            aria-selected={index === active}
                            onPointerDown={(event) => { event.preventDefault(); choose(seat); }}
                        >
                            <span className="om-tag">{seat.desk}</span>
                            <span className="om-who"><b>{seat.name}</b><small>{seat.designation}</small></span>
                        </li>
                    ))}
                    {!matches.length && <li className="om-none">No one found</li>}
                </ul>
            )}
        </div>
    );
};

export default DeskSearch;
