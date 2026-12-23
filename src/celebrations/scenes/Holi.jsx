const PILES = [["#e91e8c", "#c2126f"], ["#ffb300", "#d98e00"], ["#16a34a", "#0f7a37"], ["#7c3aed", "#5b21b6"], ["#0ea5e9", "#0878ae"], ["#f4511e", "#c23a0f"]];

const Plate = ({ from, className }) => (
    <svg viewBox="0 0 330 130" className={`hl-plate ${className}`}>
        <ellipse cx="165" cy="104" rx="160" ry="24" fill="#a8741a" />
        <ellipse cx="165" cy="97" rx="160" ry="24" fill="#e5b04a" />
        <ellipse cx="165" cy="95" rx="142" ry="18" fill="#c48a24" />
        {[75, 165, 255].map((x, i) => {
            const [light, dark] = PILES[(from + i) % PILES.length];
            return (
                <g key={x}>
                    <path d={`M${x - 52} 96 C${x - 34} 84 ${x - 16} 34 ${x} 26 C${x + 16} 34 ${x + 34} 84 ${x + 52} 96 C${x + 30} 108 ${x - 30} 108 ${x - 52} 96Z`} fill={light} />
                    <path d={`M${x} 26 C${x + 16} 34 ${x + 34} 84 ${x + 52} 96 C${x + 38} 104 ${x + 18} 106 ${x + 6} 105 C${x + 20} 80 ${x + 12} 46 ${x} 26Z`} fill={dark} opacity=".55" />
                </g>
            );
        })}
    </svg>
);

const Pichkari = ({ colour, className }) => (
    <svg viewBox="0 0 90 330" className={`hl-gun ${className}`}>
        <g className="hl-pump">
            <rect x="39" y="214" width="12" height="84" fill="#9a9ab0" />
            <rect x="18" y="292" width="54" height="16" rx="8" fill="#f4511e" />
        </g>
        <path d="M37 6 h16 l3 42 h-22Z" fill="#e5b04a" />
        <rect x="22" y="46" width="46" height="180" rx="9" fill={colour} />
        <rect x="29" y="54" width="9" height="164" rx="4.500" fill="#fff" opacity=".45" />
        <path d="M22 84 h46 M22 188 h46" stroke="#ffd34d" strokeWidth="10" />
    </svg>
);

const Holi = () => (
    <>
        <Pichkari colour="#0ea5e9" className="hl-gun-l" />
        <Pichkari colour="#e91e8c" className="hl-gun-r" />
        <Plate from={0} className="hl-p1" />
        <Plate from={3} className="hl-p2" />
    </>
);

export default Holi;
