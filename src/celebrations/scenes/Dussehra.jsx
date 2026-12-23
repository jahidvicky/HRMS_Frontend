import { Flame, Toran } from "./parts";

// Ram draws the bow, the arrow crosses the screen, and the ten-headed effigy of Ravan burns.
const Ram = () => (
    <svg viewBox="0 0 250 340" className="du-ram">
        {/* quiver */}
        <g transform="rotate(-22 74 150)">
            {[62, 72, 82].map((x) => <g key={x}><path d={`M${x} 118 V84`} stroke="#7a4a26" strokeWidth="3" /><path d={`M${x} 96 l-6 -8 v-12 l6 7 l6 -7 v12Z`} fill="#e63946" /></g>)}
            <rect x="55" y="112" width="34" height="92" rx="9" fill="#a5521f" /><path d="M55 126 h34 M55 188 h34" stroke="#ffd34d" strokeWidth="6" />
        </g>
        {/* flowing sash */}
        <path d="M86 128 C52 142 30 176 6 178 C18 192 48 190 62 178 C54 196 40 208 28 212 C52 218 84 196 96 160Z" fill="#e4572e" className="du-sash" />
        {/* legs and dhoti */}
        <path d="M62 304 l-6 18 h28 l2 -18Z M166 300 l4 20 h28 l-8 -12 l-8 -8Z" fill="#6fa3d4" />
        <path d="M88 190 H134 C144 214 172 262 188 304 L160 312 C146 282 128 256 114 240 C108 266 98 292 92 312 L54 308 C62 268 76 224 88 190Z" fill="#fbbf24" />
        <path d="M112 196 C110 214 112 228 114 240 M100 200 C94 236 82 274 74 306 M126 200 C138 232 158 270 172 304" fill="none" stroke="#d18a0c" strokeWidth="3" />
        <path d="M54 308 l38 4 l1 -8 l-38 -5Z M160 312 l28 -8 l-3 -8 l-28 8Z" fill="#c8102e" />
        {/* body */}
        <path d="M84 126 C98 116 124 116 138 126 C140 150 136 172 134 192 H88 C84 172 80 148 84 126Z" fill="#6fa3d4" />
        <path d="M86 184 H136 V200 H86Z" fill="#c8102e" /><path d="M86 192 H136" stroke="#ffd34d" strokeWidth="4" />
        <path d="M88 130 C96 168 118 180 134 178" fill="none" stroke="#e4572e" strokeWidth="13" />
        <path d="M94 122 C98 148 122 150 128 122" fill="none" stroke="#ffd34d" strokeWidth="5" />
        <path d="M98 122 C102 138 118 138 123 122" fill="none" stroke="#fff4cf" strokeWidth="3" strokeDasharray="1 5" strokeLinecap="round" />
        {/* arm holding the bow */}
        <path d="M134 134 L172 128 L206 122" fill="none" stroke="#6fa3d4" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M152 122 l4 18 M190 116 l4 17" stroke="#ffd34d" strokeWidth="6" />
        {/* bow */}
        <path d="M180 22 C190 34 214 66 212 122 C214 178 190 210 180 222" fill="none" stroke="#8a4b12" strokeWidth="9" strokeLinecap="round" />
        <path d="M196 50 l12 -5 M208 92 l9 -1 M208 152 l9 1 M196 194 l12 5" stroke="#ffd34d" strokeWidth="6" />
        <circle cx="206" cy="122" r="10" fill="#6fa3d4" />
        <path d="M180 22 L116 118 L180 222" fill="none" stroke="#4b3a2a" strokeWidth="2" className="du-drawn" />
        <path d="M180 22 L180 222" fill="none" stroke="#4b3a2a" strokeWidth="2" className="du-loosed" />
        <g className="du-drawn"><path d="M112 118 H236" stroke="#7a4a26" strokeWidth="4" /><path d="M250 118 L230 109 L235 118 L230 127Z" fill="#e0a526" stroke="#a56a08" /></g>
        {/* head */}
        <path d="M100 94 h20 v26 c-6 6 -14 6 -20 0Z" fill="#5f94c7" />
        <path d="M84 70 C78 96 84 116 78 130 C92 126 98 108 98 92Z" fill="#1f1a24" />
        <path d="M88 74 C86 58 98 48 112 48 C130 48 136 62 134 78 C133 94 124 106 112 106 C98 106 90 92 88 74Z" fill="#6fa3d4" />
        <path d="M106 73 C110 70 114 70 117 73 M122 73 C125 70 129 70 131 73" fill="none" stroke="#1f1a24" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M107 79 C110 76 115 76 117 79 C114 82 110 82 107 79Z M122 79 C125 76 129 76 131 79 C128 82 125 82 122 79Z" fill="#fff" /><circle cx="113" cy="79" r="1.900" fill="#1f1a24" /><circle cx="127.500" cy="79" r="1.900" fill="#1f1a24" />
        <path d="M120 80 C122 86 123 88 119 89" fill="none" stroke="#3d6d9c" strokeWidth="1.800" /><path d="M112 95 C117 99 123 98 126 94" fill="none" stroke="#b23a48" strokeWidth="2.500" strokeLinecap="round" />
        <path d="M117 55 l2.500 12 l2.500 -12" fill="none" stroke="#fff" strokeWidth="2" /><path d="M119.500 56 v10" stroke="#e4572e" strokeWidth="2" />
        <circle cx="93" cy="88" r="5" fill="#ffd34d" />
        <path d="M86 64 C96 54 124 50 136 62 L134 50 L128 40 L124 24 L114 4 L102 24 L96 40 L87 50Z" fill="#f2b632" stroke="#b8790a" strokeWidth="2" />
        <circle cx="113" cy="40" r="6" fill="#c8102e" /><circle cx="98" cy="49" r="3.500" fill="#0f7a5a" /><circle cx="127" cy="48" r="3.500" fill="#0f7a5a" /><circle cx="114" cy="3" r="4" fill="#c8102e" />
        {/* arm pulling the string */}
        <path d="M92 134 L54 124 L112 119" fill="none" stroke="#7db0de" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M70 118 l-1 18" stroke="#ffd34d" strokeWidth="6" />
    </svg>
);

const Head = ({ x, y = 0, scale }) => (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <path d="M-32 -20 L-38 -52 L-20 -40 L-12 -70 L0 -86 L12 -70 L20 -40 L38 -52 L32 -20Z" fill="#f2b632" stroke="#a86a08" strokeWidth="2.500" />
        <circle cx="0" cy="-48" r="7" fill="#c8102e" /><circle cx="-20" cy="-30" r="4" fill="#0f7a5a" /><circle cx="20" cy="-30" r="4" fill="#0f7a5a" />
        <path d="M-31 -22 C-36 20 -20 42 0 42 C20 42 36 20 31 -22Z" fill="#d9854a" stroke="#8c4517" strokeWidth="2" />
        <path d="M-24 -11 L-6 -5 M24 -11 L6 -5" stroke="#1f1a24" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="-13" cy="2" rx="8" ry="6" fill="#fff" /><ellipse cx="13" cy="2" rx="8" ry="6" fill="#fff" /><circle cx="-12" cy="2" r="3.200" fill="#8b0000" /><circle cx="12" cy="2" r="3.200" fill="#8b0000" />
        <path d="M-3 -20 h6 l-3 16Z" fill="#c8102e" />
        <path d="M0 14 C-12 10 -22 16 -34 6 C-30 24 -10 26 0 19 C10 26 30 24 34 6 C22 16 12 10 0 14Z" fill="#1f1a24" />
        <path d="M-10 27 H10 L6 33 H-6Z" fill="#fff" stroke="#8b0000" strokeWidth="1.500" />
    </g>
);

const ARMS = [
    ["M150 210 L96 196 L70 148", 70, 148], ["M150 232 L84 240 L48 204", 48, 204], ["M152 252 L92 284 L52 270", 52, 270],
    ["M290 210 L344 196 L370 148", 370, 148], ["M290 232 L356 240 L392 204", 392, 204], ["M288 252 L348 284 L388 270", 388, 270],
];

const Ravan = () => (
    <svg viewBox="0 0 440 470" className="du-ravan">
        <g className="du-effigy">
            {ARMS.map(([d, x, y], i) => (
                <g key={d}>
                    {i % 3 === 0 && <path d={`M${x} ${y + 10} L${x + (x < 220 ? -12 : 12)} ${y - 86} l${x < 220 ? 9 : -9} -12 l${x < 220 ? 5 : -5} 14 L${x + (x < 220 ? 7 : -7)} ${y + 8}Z`} fill="#cfd6e2" stroke="#6b7385" strokeWidth="2" />}
                    {i % 3 === 1 && <g><path d={`M${x} ${y + 14} V${y - 44}`} stroke="#8a4b12" strokeWidth="7" /><circle cx={x} cy={y - 58} r="20" fill="#e0a526" stroke="#8a5a08" strokeWidth="3" /><path d={`M${x - 19} ${y - 58} h38 M${x} ${y - 77} v38`} stroke="#8a5a08" strokeWidth="3" /></g>}
                    {i % 3 === 2 && <g><circle cx={x} cy={y} r="29" fill="#0f7a5a" stroke="#f2b632" strokeWidth="6" /><circle cx={x} cy={y} r="9" fill="#f2b632" /></g>}
                    <path d={d} fill="none" stroke="#d9854a" strokeWidth="19" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx={x} cy={y} r="11" fill="#d9854a" />
                </g>
            ))}
            <path d="M172 352 h34 l-4 96 h-40Z M234 352 h34 l10 96 h-40Z" fill="#d6409f" /><path d="M160 440 h46 v18 h-54Z M234 440 h46 l8 18 h-54Z" fill="#7a2c10" />
            <path d="M150 196 C176 184 264 184 290 196 L300 290 L312 366 H128 L140 290Z" fill="#7c1fa2" />
            <path d="M136 318 h168 l8 48 H128Z" fill="#e4572e" /><path d="M130 356 h180" stroke="#ffd34d" strokeWidth="9" strokeDasharray="12 8" />
            <path d="M190 192 L220 262 L250 192" fill="none" stroke="#ffd34d" strokeWidth="9" />
            <path d="M144 292 h152" stroke="#ffd34d" strokeWidth="15" /><circle cx="220" cy="292" r="15" fill="#c8102e" stroke="#ffd34d" strokeWidth="5" />
            {[[168, 230], [168, 262], [272, 230], [272, 262]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="6.500" fill="#ffd34d" />)}
            <Head x={36} y={136} scale={0.52} /><Head x={404} y={136} scale={0.52} /><Head x={436} y={142} scale={0.44} />
            <Head x={70} y={134} scale={0.62} /><Head x={370} y={134} scale={0.62} />
            <Head x={110} y={134} scale={0.74} /><Head x={330} y={134} scale={0.74} />
            <Head x={158} y={136} scale={0.88} /><Head x={282} y={136} scale={0.88} />
            <Head x={220} y={138} scale={1.16} />
        </g>
        <g className="du-hit"><circle cx="220" cy="292" r="46" fill="#ffd34d" opacity=".75" /><path d="M220 226 l13 44 44 -14 -30 36 30 36 -44 -14 -13 44 -13 -44 -44 14 30 -36 -30 -36 44 14Z" fill="#f97316" /></g>
        <g className="du-fire">
            {[[220, 330, 3.4], [168, 370, 3], [272, 370, 3.1], [130, 440, 3.6], [310, 440, 3.6], [220, 460, 4.2], [176, 250, 2.4], [266, 250, 2.4], [84, 300, 2], [356, 300, 2], [60, 180, 1.7], [380, 180, 1.7], [140, 170, 2], [300, 170, 2], [220, 160, 2.4]].map(([x, y, scale], i) => (
                <g key={`${x}-${y}`} className="du-blaze" style={{ animationDelay: `${1.85 + i * 0.07}s` }}><Flame x={x} y={y} scale={scale} delay={i * -0.13} /></g>
            ))}
        </g>
    </svg>
);

const Dussehra = () => (
    <>
        <Toran />
        <div className="du-ground" />
        <Ravan />
        <Ram />
        <svg viewBox="0 0 140 40" className="du-arrow">
            <path d="M8 20 H122" stroke="#7a4a26" strokeWidth="5" /><path d="M140 20 L116 9 L122 20 L116 31Z" fill="#e0a526" stroke="#a56a08" strokeWidth="1.500" />
            <path d="M10 20 L0 8 H16 L26 20 L16 32 H0Z" fill="#e63946" />
        </svg>
    </>
);

export default Dussehra;
