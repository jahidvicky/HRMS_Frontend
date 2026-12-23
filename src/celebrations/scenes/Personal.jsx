import Bunting from "./Bunting";
import { Balloon, Flame, Gift } from "./parts";

const Cake = () => (
    <svg viewBox="0 -70 360 270" className="pr-cake">
        <ellipse cx="180" cy="184" rx="176" ry="16" fill="#c9cfdd" /><ellipse cx="180" cy="179" rx="176" ry="16" fill="#eef1f7" />
        <path d="M34 98 H326 V172 C300 184 60 184 34 172Z" fill="#8a4b2a" />
        <path d="M34 98 H326 V124 C316 144 306 124 294 126 C282 128 280 152 266 150 C252 148 254 126 240 126 C226 126 226 142 212 142 C198 142 200 124 186 124 C172 124 172 154 156 152 C142 150 146 126 130 126 C116 126 116 140 102 140 C88 140 90 124 78 124 C64 124 64 146 50 144 C40 142 40 130 34 124Z" fill="#ff8fb8" />
        <path d="M84 28 H276 V98 H84Z" fill="#a4603a" />
        <path d="M84 28 H276 V50 C266 68 258 50 246 52 C234 54 234 74 220 72 C206 70 210 50 196 50 C182 50 182 66 168 66 C154 66 156 50 142 50 C128 50 130 72 116 70 C102 68 106 52 94 52 C88 52 86 54 84 50Z" fill="#fff3f7" />
        <ellipse cx="180" cy="28" rx="96" ry="10" fill="#fff" />
        {[56, 100, 144, 188, 232, 276, 308].map((x, i) => <circle key={x} cx={x} cy="100" r="8" fill={i % 2 ? "#ffd34d" : "#e63946"} />)}
        {[108, 156, 204, 252].map((x) => <circle key={x} cx={x} cy="84" r="5" fill="#ffd34d" />)}
        {[["#4666d6", 112], ["#2a9d8f", 146], ["#e4572e", 180], ["#4666d6", 214], ["#2a9d8f", 248]].map(([fill, x], i) => (
            <g key={x}><rect x={x - 5} y="-20" width="10" height="48" rx="2" fill={fill} /><path d={`M${x - 5} -8 l10 -7 M${x - 5} 8 l10 -7 M${x - 5} 22 l10 -7`} stroke="#fff" strokeWidth="3" /><Flame x={x} y={-22} scale={0.8} delay={i * -0.16} /></g>
        ))}
    </svg>
);

export const Birthday = () => (
    <>
        <Bunting />
        <Balloon colour="#e4572e" left="2%" delay={0} size={1.15} /><Balloon colour="#4666d6" left="10%" delay={0.45} size={0.95} /><Balloon colour="#f3a712" left="18%" delay={0.9} size={0.8} />
        <Balloon colour="#2a9d8f" left="76%" delay={0.75} size={0.8} /><Balloon colour="#d6409f" left="84%" delay={0.3} size={1} /><Balloon colour="#e4572e" left="92%" delay={0.1} size={1.1} />
        <Gift className="pr-g1" box="#4666d6" ribbon="#ffd34d" /><Gift className="pr-g2" box="#d6409f" ribbon="#fff" wide={58} tall={68} />
        <Cake />
    </>
);

const Leaves = ({ way }) => (
    <g transform={`scale(${way} 1)`} fill="#d9a514">
        <path d="M20 118 C80 112 112 60 100 -20" fill="none" stroke="#b8860b" strokeWidth="5" />
        {[[42, 112, 60], [66, 98, 45], [84, 78, 30], [96, 54, 15], [103, 28, 2], [103, 2, -12]].map(([x, y, turn]) => (
            <g key={y} transform={`translate(${x} ${y}) rotate(${turn})`}><path d="M0 6 C15 0 19 -17 13 -30 C3 -22 -4 -8 0 6Z" /><path d="M0 6 C-13 2 -21 -12 -18 -25 C-7 -19 0 -8 0 6Z" /></g>
        ))}
    </g>
);

export const Anniversary = ({ item }) => (
    <>
        <Balloon colour="#3657c8" left="3%" delay={0} size={1.1} /><Balloon colour="#d9a514" left="11%" delay={0.5} size={0.9} />
        <Balloon colour="#d9a514" left="83%" delay={0.3} size={0.95} /><Balloon colour="#3657c8" left="91%" delay={0.1} size={1.1} />
        <svg viewBox="-150 -100 300 250" className="pr-badge">
            <path d="M-44 60 L-70 146 L-38 130 L-20 150 L0 78Z M44 60 L70 146 L38 130 L20 150 L0 78Z" fill="#3657c8" />
            <Leaves way={1} /><Leaves way={-1} />
            <circle r="80" cy="16" fill="#d9a514" /><circle r="68" cy="16" fill="#fff7dc" /><circle r="62" cy="16" fill="none" stroke="#d9a514" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />
            <text y="28" textAnchor="middle" fontFamily="'Festive Script', Georgia, serif" fontSize={item.years > 9 ? 66 : 78} fill="#8a5a08">{item.years}</text>
            <text y="54" textAnchor="middle" fontFamily="'DM Sans', system-ui, sans-serif" fontWeight="700" fontSize="19" fill="#8a5a08">{item.years === 1 ? "year" : "years"}</text>
        </svg>
    </>
);
