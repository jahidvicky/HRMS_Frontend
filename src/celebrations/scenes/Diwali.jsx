import { Diya, Toran } from "./parts";

const Lantern = ({ colour, className }) => (
    <svg viewBox="0 0 120 260" className={`dw-lantern ${className}`}>
        <path d="M60 0 V46" stroke="#8a5a1c" strokeWidth="3" />
        <circle cx="60" cy="102" r="72" fill="#ffd76a" opacity=".3" className="fc-halo" />
        <path d="M60 42 L104 74 L104 128 L60 160 L16 128 L16 74Z" fill={colour} />
        <path d="M60 42 L82 74 L82 128 L60 160 L38 128 L38 74Z" fill="#ffe08a" />
        <path d="M16 74 H104 M16 128 H104" stroke="#d9a514" strokeWidth="6" />
        <path d="M60 80 L68 96 L84 101 L68 106 L60 122 L52 106 L36 101 L52 96Z" fill={colour} />
        {[28, 44, 60, 76, 92].map((x, i) => <path key={x} d={`M${x} ${i === 0 || i === 4 ? 137 : i === 2 ? 160 : 149} v${72 - Math.abs(i - 2) * 6}`} stroke={i % 2 ? "#ffd34d" : colour} strokeWidth="7" strokeLinecap="round" />)}
    </svg>
);

const RINGS = [[150, 24, "#7c3aed"], [122, 20, "#f97316"], [92, 16, "#db2777"], [62, 12, "#fbbf24"]];

const Rangoli = () => (
    <svg viewBox="-190 -175 380 185" className="dw-rangoli">
        <path d="M-172 0 A172 172 0 0 1 172 0Z" fill="#fff" stroke="#db2777" strokeWidth="5" />
        {RINGS.map(([radius, count, colour]) => Array.from({ length: count / 2 + 1 }, (_, i) => (
            <path key={`${radius}-${i}`} d={`M0 ${-radius + 20} C-15 ${-radius + 4} -9 ${-radius - 12} 0 ${-radius - 18} C9 ${-radius - 12} 15 ${-radius + 4} 0 ${-radius + 20}Z`} fill={colour} transform={`rotate(${-90 + (i * 360) / count})`} />
        )))}
        <path d="M-38 0 A38 38 0 0 1 38 0Z" fill="#16a34a" />
        <path d="M-22 0 A22 22 0 0 1 22 0Z" fill="#fde047" />
    </svg>
);

const Diwali = () => (
    <>
        <Toran />
        <Lantern colour="#db2777" className="dw-l1" /><Lantern colour="#7c3aed" className="dw-l2" />
        <Lantern colour="#f97316" className="dw-l3" /><Lantern colour="#db2777" className="dw-l4" />
        <Rangoli />
        <div className="dw-row">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <svg key={i} viewBox="-60 -66 120 104" className={`dw-diya${i > 1 && i < 6 ? " dw-inner" : ""}`} style={{ animationDelay: `${0.2 + Math.min(i, 7 - i) * 0.12}s` }}>
                    <Diya x={0} y={0} delay={i * -0.17} colour={i % 2 ? "#b4441c" : "#c2570f"} />
                </svg>
            ))}
        </div>
    </>
);

export default Diwali;
