import { Gift } from "./parts";

const Reindeer = ({ lead, x }) => (
    <g transform={`translate(${x} 0)`} className="xm-deer">
        <g className="xm-leg xm-leg-b" stroke="#6b4423"><path d="M70 58 L84 70 L80 84" /><path d="M36 56 L24 70 L14 78" /></g>
        <path d="M22 48 C18 44 14 46 13 41 C18 38 24 40 26 44Z" fill="#fff4e3" />
        <path d="M23 50 C22 38 38 35 57 38 C69 39 74 33 78 22 L92 28 C91 45 87 58 74 62 C58 67 36 67 28 62 C24 60 23 55 23 50Z" fill="#9a6338" />
        <path d="M36 63 C50 67 64 66 74 62 C68 58 48 57 36 63Z" fill="#d9a877" />
        <g className="xm-leg xm-leg-a" stroke="#85542d"><path d="M75 58 L92 64 L96 78" /><path d="M31 57 L26 74 L12 82" /></g>
        <path d="M77 26 C76 14 88 9 97 14 L110 22 C114 26 111 32 105 32 L92 34 C84 36 78 33 77 26Z" fill="#a86f41" />
        <path d="M81 15 L68 9 C69 17 75 20 82 20Z" fill="#85542d" />
        <path d="M86 12 C85 2 92 -3 89 -12 M87 4 L78 -3 M90 -4 L99 -9 M92 11 C95 3 102 2 103 -5" fill="none" stroke="#e3c08f" strokeWidth="3" strokeLinecap="round" />
        <circle cx="95" cy="19" r="2.2" fill="#2b1a0f" />
        <circle cx="110" cy="26" r={lead ? 4.6 : 3.2} fill={lead ? "#f02d2d" : "#3a2416"} />
        {lead && <circle cx="110" cy="26" r="9" fill="#ff5a4a" opacity=".35" className="xm-glow" />}
        <path d="M74 37 C80 42 86 42 91 38" fill="none" stroke="#c8102e" strokeWidth="4" />
        <path d="M58 38 C54 48 56 58 60 65" fill="none" stroke="#c8102e" strokeWidth="4" />
        <circle cx="83" cy="42" r="3" fill="#ffd34d" />
    </g>
);

const Sleigh = () => (
    <div className="xm-flight">
        <svg viewBox="0 -40 620 190" className="xm-sleigh">
            {/* star dust behind the runners */}
            {[[-4, 104, 5], [16, 84, 3.5], [30, 118, 4], [2, 66, 3], [44, 98, 3], [-20, 120, 3.5]].map(([x, y, r], i) => (
                <path key={i} className="xm-dust" style={{ animationDelay: `${i * 0.13}s` }}
                    d={`M${x} ${y - r * 2} L${x + r * 0.6} ${y - r * 0.6} L${x + r * 2} ${y} L${x + r * 0.6} ${y + r * 0.6} L${x} ${y + r * 2} L${x - r * 0.6} ${y + r * 0.6} L${x - r * 2} ${y} L${x - r * 0.6} ${y - r * 0.6}Z`} fill="#ffc933" />
            ))}
            <path d="M178 40 C230 62 300 62 366 52 M178 40 C300 74 420 70 474 52" fill="none" stroke="#7a1020" strokeWidth="2.5" />
            <g transform="translate(40 10)">
                {/* sack */}
                <path d="M30 62 C14 40 26 8 48 2 L44 -10 C54 -14 62 -12 66 -6 L62 4 C84 14 84 44 78 64Z" fill="#2f7d4f" />
                <path d="M45 1 C52 5 58 5 63 3" stroke="#ffd34d" strokeWidth="4" fill="none" strokeLinecap="round" />
                <rect x="18" y="16" width="24" height="24" rx="2" fill="#5c7cfa" transform="rotate(-14 30 28)" />
                <path d="M27 16 l6 24 M17 31 l24 -6" stroke="#fff" strokeWidth="3" />
                {/* Santa */}
                <path d="M78 66 C72 38 84 18 102 18 C122 18 132 40 128 66Z" fill="#d3172f" />
                <path d="M97 20 h11 v46 h-11z" fill="#fff" />
                <path d="M77 50 h52 v9 h-52z" fill="#26211f" /><rect x="96" y="48" width="14" height="13" rx="2" fill="none" stroke="#ffd34d" strokeWidth="3" />
                <circle cx="104" cy="4" r="15" fill="#f7c9a5" />
                <path d="M89 6 C88 26 98 34 107 33 C120 31 122 16 119 5 C114 12 96 13 89 6Z" fill="#fff" />
                <path d="M98 11 C102 7 106 10 108 10 C111 9 115 8 118 11 C114 15 102 16 98 11Z" fill="#f4f1ee" />
                <circle cx="110" cy="7" r="3" fill="#e98b76" /><circle cx="113" cy="1" r="1.7" fill="#2b1a0f" /><circle cx="104" cy="1" r="1.7" fill="#2b1a0f" />
                <path d="M87 -4 C86 -24 104 -30 116 -22 C104 -24 118 -10 120 -4Z" fill="#d3172f" />
                <path d="M106 -26 C92 -34 78 -26 74 -14 C82 -20 92 -20 96 -16Z" fill="#b91228" />
                <circle cx="73" cy="-12" r="5.5" fill="#fff" />
                <rect x="84" y="-9" width="39" height="9" rx="4.5" fill="#fff" />
                <g className="xm-wave"><path d="M120 34 C132 28 138 16 140 6" fill="none" stroke="#d3172f" strokeWidth="13" strokeLinecap="round" /><circle cx="141" cy="0" r="7.5" fill="#2f7d4f" /><path d="M134 9 l12 3" stroke="#fff" strokeWidth="6" strokeLinecap="round" /></g>
                {/* sleigh */}
                <path d="M4 58 C-6 26 14 20 22 38 C27 52 42 58 64 58 L128 58 C150 57 146 28 168 22 C178 20 182 30 174 34 C166 38 170 88 134 92 L50 92 C22 92 8 78 4 58Z" fill="#c8102e" />
                <path d="M4 58 C-6 26 14 20 22 38 C27 52 42 58 64 58 L128 58 C150 57 146 28 168 22" fill="none" stroke="#ffd34d" strokeWidth="5" strokeLinecap="round" />
                <path d="M44 76 C60 66 72 86 88 76 S116 66 132 76" fill="none" stroke="#ffd34d" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M50 92 v16 M124 92 v16" stroke="#b8860b" strokeWidth="5" />
                <path d="M10 108 H146 C170 108 182 96 172 84" fill="none" stroke="#e0a526" strokeWidth="6" strokeLinecap="round" />
            </g>
            <g transform="translate(268 14)"><Reindeer x={0} /></g>
            <g transform="translate(376 8)"><Reindeer x={0} /></g>
            <g transform="translate(484 2)"><Reindeer x={0} lead /></g>
        </svg>
    </div>
);

const BAUBLES = [[62, 74, "#e63946"], [92, 88, "#ffd34d"], [48, 116, "#4dabf7"], [82, 126, "#e63946"], [110, 132, "#ffd34d"], [36, 164, "#ffd34d"], [68, 174, "#e63946"], [98, 168, "#4dabf7"], [126, 178, "#e63946"], [78, 50, "#4dabf7"]];

const Tree = ({ className }) => (
    <svg viewBox="0 0 160 220" className={`xm-tree ${className}`}>
        <rect x="70" y="186" width="20" height="28" fill="#7a4a26" />
        <path d="M80 122 L148 194 C120 204 40 204 12 194Z" fill="#1c6b41" />
        <path d="M80 72 L136 148 C110 158 50 158 24 148Z" fill="#23804e" />
        <path d="M80 22 L122 100 C102 109 58 109 38 100Z" fill="#2b955c" />
        <path d="M80 22 L95 50 C90 56 86 47 80 54 C74 47 70 56 65 50Z" fill="#fff" />
        <path d="M38 100 C58 109 102 109 122 100 L117 91 C108 100 100 92 92 100 C84 92 74 100 66 94 C58 100 50 96 43 91Z" fill="#fff" opacity=".92" />
        <path d="M24 148 C50 158 110 158 136 148 L130 139 C120 148 110 141 100 148 C90 141 78 149 68 143 C56 149 42 146 30 139Z" fill="#fff" opacity=".92" />
        <path d="M12 194 C40 204 120 204 148 194 L141 186 C128 196 118 187 106 194 C94 187 82 196 70 189 C56 196 34 194 19 186Z" fill="#fff" opacity=".92" />
        {BAUBLES.map(([x, y, fill], i) => (
            <circle key={i} cx={x} cy={y} r="5" fill={fill} className="xm-bauble" style={{ animationDelay: `${(i % 4) * 0.22}s` }} />
        ))}
        <path className="xm-star" d="M80 2 L85.500 14 L98 15.500 L88.500 24 L91.500 37 L80 30 L68.500 37 L71.500 24 L62 15.500 L74.500 14Z" fill="#ffd34d" stroke="#e09f12" strokeWidth="1.500" />
    </svg>
);

const BULBS = ["#e63946", "#ffd34d", "#37b26c", "#4dabf7"];

const Lights = () => (
    <div className="xm-lights">
        {Array.from({ length: 9 }, (_, swag) => (
            <svg key={swag} viewBox="0 0 200 56">
                <path d="M0 4 C50 44 150 44 200 4" fill="none" stroke="#1c5c39" strokeWidth="4" />
                {[[16, 14], [58, 32], [100, 36], [142, 32], [184, 14]].map(([x, y], i) => {
                    const colour = BULBS[(swag * 5 + i) % 4];
                    return (
                        <g key={x} className="xm-bulb" style={{ animationDelay: `${((swag * 5 + i) % 4) * 0.25}s` }}>
                            <rect x={x - 3.5} y={y - 3} width="7" height="6" fill="#1c5c39" />
                            <path d={`M${x - 5} ${y + 3} C${x - 9} ${y + 13} ${x - 3} ${y + 19} ${x} ${y + 20} C${x + 3} ${y + 19} ${x + 9} ${y + 13} ${x + 5} ${y + 3}Z`} fill={colour} />
                        </g>
                    );
                })}
            </svg>
        ))}
    </div>
);

const Bells = () => (
    <svg viewBox="0 0 160 110" className="xm-bells">
        {[["xm-bell-l", 62], ["xm-bell-r", 98]].map(([side, x]) => (
            <g key={side} className={side} style={{ transformOrigin: "80px 18px" }}>
                <circle cx={x} cy="93" r="7" fill="#b8790a" />
                <path d={`M${x} 28 C${x - 20} 30 ${x - 18} 62 ${x - 27} 84 C${x - 12} 92 ${x + 12} 92 ${x + 27} 84 C${x + 18} 62 ${x + 20} 30 ${x} 28Z`} fill="#f7b92d" />
                <path d={`M${x - 27} 84 C${x - 12} 92 ${x + 12} 92 ${x + 27} 84 L${x + 24} 77 C${x + 12} 84 ${x - 12} 84 ${x - 24} 77Z`} fill="#d99511" />
                <path d={`M${x - 11} 40 C${x - 13} 52 ${x - 13} 62 ${x - 17} 72`} fill="none" stroke="#fff3c4" strokeWidth="5" strokeLinecap="round" />
            </g>
        ))}
        <path d="M80 20 C52 -6 34 14 46 26 C56 32 72 28 80 20Z M80 20 C108 -6 126 14 114 26 C104 32 88 28 80 20Z" fill="#d3172f" />
        <path d="M76 22 L60 52 L70 50 L76 60 L82 24Z M84 22 L100 52 L90 50 L84 60 L78 24Z" fill="#b91228" />
        <circle cx="80" cy="20" r="8" fill="#f04458" />
    </svg>
);

const Christmas = () => (
    <>
        <Lights />
        <Sleigh />
        <Bells />
        <div className="xm-ground">
            <Tree className="xm-t1" /><Tree className="xm-t2" /><Tree className="xm-t3" /><Tree className="xm-t4" />
            <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="xm-snowbank">
                <path d="M0 60 C160 10 320 70 520 58 S900 20 1200 62 V120 H0Z" fill="#cfe4f7" />
                <path d="M0 76 C200 34 380 92 600 78 S1000 44 1200 82 V120 H0Z" fill="#fff" />
            </svg>
            <Gift className="xm-gift xm-g1" box="#d3172f" ribbon="#ffd34d" />
            <Gift className="xm-gift xm-g2" box="#2f7d4f" ribbon="#fff" wide={58} tall={70} />
            <Gift className="xm-gift xm-g3" box="#5c7cfa" ribbon="#ffd34d" wide={80} tall={48} />
            <Gift className="xm-gift xm-g4" box="#ffb703" ribbon="#d3172f" />
            <Gift className="xm-gift xm-g5" box="#d3172f" ribbon="#fff" wide={58} tall={68} />
        </div>
    </>
);

export default Christmas;
