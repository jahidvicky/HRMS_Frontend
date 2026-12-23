import { Diya, Gift, Toran } from "./parts";

const ring = (count, radius, draw) => Array.from({ length: count }, (_, i) => (
    <g key={`${radius}-${i}`} transform={`rotate(${(i * 360) / count}) translate(0 ${-radius})`}>{draw(i)}</g>
));

const Rakhi = () => (
    <>
        <Toran flowers={["#ff9800", "#e91e63"]} />
        <div className="rk-band">
            <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className="rk-thread">
                <path d="M0 26 C200 4 400 48 600 30 S1000 10 1200 34" pathLength="1" fill="none" stroke="#c8102e" strokeWidth="9" />
                <path d="M0 34 C200 52 400 10 600 30 S1000 52 1200 24" pathLength="1" fill="none" stroke="#e0a526" strokeWidth="7" />
            </svg>
            <svg viewBox="-110 -110 220 220" className="rk-medal">
                {ring(16, 74, (i) => <path d="M0 22 C-17 6 -13 -18 0 -30 C13 -18 17 6 0 22Z" fill={i % 2 ? "#e91e63" : "#c8102e"} />)}
                {ring(16, 60, () => <path d="M0 16 C-11 4 -9 -12 0 -20 C9 -12 11 4 0 16Z" fill="#ffc107" />)}
                <circle r="54" fill="#0f7a5a" />
                {ring(24, 50, () => <circle r="5" fill="#fffaf0" stroke="#d9c9a0" />)}
                <circle r="39" fill="#e0a526" />
                {ring(8, 25, () => <path d="M0 13 C-9 3 -7 -8 0 -13 C7 -8 9 3 0 13Z" fill="#c8102e" />)}
                <circle r="13" fill="#fff4cf" stroke="#b8860b" strokeWidth="3" /><circle r="6" fill="#0f7a5a" />
            </svg>
        </div>
        <svg viewBox="0 0 460 190" className="rk-thali">
            <ellipse cx="230" cy="142" rx="222" ry="42" fill="#8f98a8" />
            <ellipse cx="230" cy="132" rx="222" ry="42" fill="#dfe4ec" />
            <ellipse cx="230" cy="130" rx="196" ry="33" fill="#b9c1cf" />
            {/* sweets */}
            {[[112, 118], [152, 124], [192, 120], [132, 94], [172, 97], [152, 70]].map(([x, y]) => (
                <g key={`${x}-${y}`}><circle cx={x} cy={y} r="23" fill="#f59e0b" /><circle cx={x - 7} cy={y - 7} r="4" fill="#ffe0a0" /><circle cx={x + 8} cy={y + 2} r="2.500" fill="#b45309" /><circle cx={x - 2} cy={y + 9} r="2.500" fill="#b45309" /></g>
            ))}
            {/* roli and rice */}
            {[[262, "#d3172f"], [318, "#fffaf0"]].map(([x, fill]) => (
                <g key={x}><path d={`M${x - 25} 116 C${x - 14} 100 ${x + 14} 100 ${x + 25} 116Z`} fill={fill} /><path d={`M${x - 27} 115 H${x + 27} C${x + 25} 136 ${x + 12} 143 ${x} 143 C${x - 12} 143 ${x - 25} 136 ${x - 27} 115Z`} fill="#e0a526" /></g>
            ))}
            <Diya x={384} y={112} scale={0.86} />
        </svg>
        <Gift className="rk-g1" box="#7c3aed" ribbon="#ffd34d" />
        <Gift className="rk-g2" box="#e91e63" ribbon="#fff" wide={58} tall={70} />
        <Gift className="rk-g3" box="#0f7a5a" ribbon="#ffd34d" wide={58} tall={68} />
        <Gift className="rk-g4" box="#f59e0b" ribbon="#c8102e" />
    </>
);

export default Rakhi;
