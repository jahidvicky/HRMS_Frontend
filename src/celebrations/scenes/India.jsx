import { Balloon, Flag } from "./parts";

const SAFFRON = "#ff9933";
const GREEN = "#138808";

// Lal Qila, Lahori Gate.
const RedFort = () => (
    <svg viewBox="0 0 900 270" className="in-fort">
        <path d="M0 270 V150 H900 V270Z" fill="#b2452b" />
        <path d="M0 150 V132 H900 V150Z" fill="#c9583a" />
        {Array.from({ length: 45 }, (_, i) => <path key={i} d={`M${i * 20 + 2} 134 V122 C${i * 20 + 2} 114 ${i * 20 + 17} 114 ${i * 20 + 17} 122 V134Z`} fill="#c9583a" />)}
        {Array.from({ length: 14 }, (_, i) => i > 3 && i < 10 ? null : <path key={i} d={`M${i * 65 + 12} 250 V196 C${i * 65 + 12} 178 ${i * 65 + 32} 170 ${i * 65 + 32} 166 C${i * 65 + 32} 170 ${i * 65 + 52} 178 ${i * 65 + 52} 196 V250Z`} fill="#8e3220" />)}
        {[290, 540].map((x) => (
            <g key={x}>
                <path d={`M${x} 270 V84 H${x + 70} V270Z`} fill="#c04f33" />
                <path d={`M${x - 6} 84 H${x + 76} V70 H${x - 6}Z M${x - 4} 150 H${x + 74} V140 H${x - 4}Z`} fill="#dd7350" />
                <path d={`M${x + 18} 236 V120 C${x + 18} 104 ${x + 35} 98 ${x + 35} 92 C${x + 35} 98 ${x + 52} 104 ${x + 52} 120 V236Z`} fill="#8e3220" />
                <path d={`M${x + 12} 70 V46 M${x + 28} 70 V46 M${x + 42} 70 V46 M${x + 58} 70 V46`} stroke="#c04f33" strokeWidth="6" />
                <path d={`M${x + 4} 48 H${x + 66} C${x + 64} 20 ${x + 46} 10 ${x + 35} -2 C${x + 24} 10 ${x + 6} 20 ${x + 4} 48Z`} fill="#fff7ea" stroke="#d9c4a2" strokeWidth="2" />
                <path d={`M${x + 35} -2 V-16`} stroke="#e0a526" strokeWidth="5" />
            </g>
        ))}
        <path d="M360 270 V104 H540 V270Z" fill="#c9583a" /><path d="M356 104 H544 V92 H356Z" fill="#dd7350" />
        <path d="M402 270 V176 C402 138 450 130 450 116 C450 130 498 138 498 176 V270Z" fill="#7c2918" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <g key={i}><path d={`M${370 + i * 23} 92 V74 H${388 + i * 23} V92Z`} fill="#c04f33" /><path d={`M${368 + i * 23} 75 C${370 + i * 23} 62 ${376 + i * 23} 60 ${379 + i * 23} 54 C${382 + i * 23} 60 ${388 + i * 23} 62 ${390 + i * 23} 75Z`} fill="#fff7ea" stroke="#d9c4a2" /></g>
        ))}
    </svg>
);

const Kite = ({ colours, className }) => (
    <svg viewBox="0 0 110 210" className={`in-kite ${className}`}>
        <path d="M55 4 L104 58 L55 118 L6 58Z" fill={colours[0]} /><path d="M55 4 L104 58 H6Z" fill={colours[1]} />
        <path d="M55 4 V118 M6 58 C30 34 80 34 104 58" stroke="#5a4a42" strokeWidth="2" fill="none" />
        <path d="M55 118 L42 136 H68Z" fill={colours[1]} />
        <path d="M55 136 C74 156 36 176 58 206" stroke="#5a4a42" strokeWidth="2" fill="none" />
    </svg>
);

export const IndependenceDay = () => (
    <>
        <Kite colours={[GREEN, SAFFRON]} className="in-k1" /><Kite colours={["#fff", GREEN]} className="in-k2" />
        <Kite colours={[SAFFRON, "#fff"]} className="in-k3" /><Kite colours={[GREEN, "#fff"]} className="in-k4" />
        <RedFort />
        <Flag className="in-flag-l" /><Flag className="in-flag-r" />
        <Balloon colour={SAFFRON} left="24%" delay={0.5} size={0.8} /><Balloon colour="#f4f6fb" left="30%" delay={0.8} size={0.7} /><Balloon colour={GREEN} left="36%" delay={1.1} size={0.8} />
        <Balloon colour={SAFFRON} left="60%" delay={0.7} size={0.8} /><Balloon colour="#f4f6fb" left="66%" delay={1} size={0.7} /><Balloon colour={GREEN} left="72%" delay={0.6} size={0.8} />
    </>
);

const Jet = ({ smoke, className }) => (
    <div className={`in-jet ${className}`}>
        <span style={{ background: `linear-gradient(90deg, transparent, ${smoke} 45%, ${smoke})` }} />
        <svg viewBox="0 0 150 60">
            <path d="M4 26 L30 26 L22 4 H36 L64 24 H112 C130 25 142 28 148 31 C142 35 130 37 112 38 H60 L34 56 H20 L30 36 H4Z" fill="#5d6b80" />
            <path d="M100 25 C108 17 122 20 126 27Z" fill="#a9d4f5" /><path d="M40 30 H120" stroke="#8d9bb0" strokeWidth="3" />
            <circle cx="60" cy="31" r="6.500" fill={SAFFRON} /><circle cx="60" cy="31" r="4.300" fill="#fff" /><circle cx="60" cy="31" r="2.200" fill={GREEN} />
        </svg>
    </div>
);

const IndiaGate = () => (
    <svg viewBox="0 0 420 330" className="in-gate">
        <path d="M0 330 V318 H420 V330Z M20 318 V306 H400 V318Z" fill="#c9a878" />
        <path d="M56 306 V62 H364 V306 H268 V170 C268 126 238 108 210 108 C182 108 152 126 152 170 V306Z" fill="#e6c79a" />
        <path d="M268 306 V170 C268 126 238 108 210 108 V122 C234 122 254 138 254 172 V306Z M152 306 V170 C152 126 182 108 210 108 V122 C186 122 166 138 166 172 V306Z" fill="#b98f5b" />
        <path d="M44 62 V48 H376 V62Z" fill="#cda873" /><path d="M70 48 V30 H350 V48Z M96 30 V16 H324 V30Z" fill="#e6c79a" /><path d="M96 30 H324 M70 48 H350" stroke="#b98f5b" strokeWidth="3" />
        <path d="M178 16 V6 H242 V16Z" fill="#cda873" />
        <path d="M44 92 H376" stroke="#b98f5b" strokeWidth="5" />
        <text x="210" y="84" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="700" fontSize="24" letterSpacing="5" fill="#7d5a2b">INDIA</text>
        {[78, 292].map((x) => <g key={x}><path d={`M${x} 306 V206 C${x} 180 ${x + 50} 180 ${x + 50} 206 V306Z`} fill="#b98f5b" /><path d={`M${x + 8} 306 V210 C${x + 8} 190 ${x + 42} 190 ${x + 42} 210 V306Z`} fill="#8f6a3a" /><rect x={x} y="118" width="50" height="38" fill="none" stroke="#b98f5b" strokeWidth="4" /></g>)}
    </svg>
);

export const RepublicDay = () => (
    <>
        <Jet smoke={SAFFRON} className="in-j1" /><Jet smoke="#f1f4fa" className="in-j2" /><Jet smoke={GREEN} className="in-j3" />
        <Flag className="in-flag-l" /><Flag className="in-flag-r" />
        <IndiaGate />
    </>
);
