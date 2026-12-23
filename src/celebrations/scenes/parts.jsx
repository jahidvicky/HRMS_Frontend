import { useId } from "react";

// Drawings shared by several scenes.

export const Gift = ({ className = "", box, ribbon, wide = 70, tall = 54 }) => (
    <svg viewBox={`0 -22 ${wide} ${tall + 22}`} className={`fc-gift ${className}`}>
        <rect x="3" y="12" width={wide - 6} height={tall - 12} rx="2" fill={box} />
        <rect x="0" y="0" width={wide} height="15" rx="3" fill={box} />
        <rect x="0" y="12" width={wide} height="4" fill="#000" opacity=".13" />
        <rect x={wide / 2 - 5} y="0" width="10" height={tall} fill={ribbon} />
        <path d={`M${wide / 2} 0 C${wide / 2 - 26} -4 ${wide / 2 - 22} -24 ${wide / 2} -4 C${wide / 2 + 22} -24 ${wide / 2 + 26} -4 ${wide / 2} 0Z`} fill={ribbon} stroke="#000" strokeOpacity=".12" />
    </svg>
);

export const Balloon = ({ colour, left, delay = 0, size = 1, children }) => (
    <svg viewBox="0 0 80 190" className="fc-balloon" style={{ left, animationDelay: `${delay}s`, "--size": size }}>
        <path d="M40 98 C30 125 52 145 38 188" fill="none" stroke="#6b6880" strokeWidth="1.8" />
        <path d="M40 2 C66 2 77 24 74 48 C71 72 53 88 40 92 C27 88 9 72 6 48 C3 24 14 2 40 2Z" fill={colour} />
        <path d="M32 98 L40 89 L48 98Z" fill={colour} />
        <path d="M20 44 C17 28 24 16 34 13" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".6" />
        {children}
    </svg>
);

export const Flame = ({ x = 0, y = 0, scale = 1, delay = 0 }) => (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <g className="fc-flame" style={{ animationDelay: `${delay}s` }}>
            <path d="M0 0 C-13 -4 -13 -18 -5 -28 C-2 -33 0 -38 1 -44 C9 -34 15 -22 12 -11 C10 -4 6 -1 0 0Z" fill="#f97316" />
            <path d="M0 -2 C-7 -5 -7 -14 -2 -20 C0 -23 1 -26 1 -30 C7 -22 9 -14 7 -8 C6 -4 3 -2 0 -2Z" fill="#fde047" />
        </g>
    </g>
);

export const Diya = ({ x, y, scale = 1, colour = "#b4441c", delay = 0 }) => (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <circle cx="0" cy="-26" r="34" fill="#ffc94d" opacity=".28" className="fc-halo" style={{ animationDelay: `${delay}s` }} />
        <Flame x={0} y={-6} delay={delay} />
        <path d="M-46 -8 C-30 0 30 0 46 -8 C44 20 22 32 0 32 C-22 32 -44 20 -46 -8Z" fill={colour} />
        <path d="M-46 -8 C-30 0 30 0 46 -8 C30 -14 -30 -14 -46 -8Z" fill="#7a2c10" />
        <path d="M-34 8 C-14 16 14 16 34 8" fill="none" stroke="#ffd34d" strokeWidth="3.500" strokeDasharray="1 8" strokeLinecap="round" />
    </g>
);

// A string of marigolds with mango leaves, across the top.
export const Toran = ({ flowers = ["#ff9800", "#ffc107"] }) => (
    <div className="fc-toran">
        {Array.from({ length: 6 }, (_, swag) => (
            <svg key={swag} viewBox="0 0 240 86">
                {[34, 78, 122, 166, 210].map((x) => <path key={x} d={`M${x - 11} 12 C${x - 13} 34 ${x - 6} 50 ${x} 58 C${x + 6} 50 ${x + 13} 34 ${x + 11} 12Z`} fill="#2f8f46" />)}
                {Array.from({ length: 13 }, (_, i) => {
                    const x = i * 20;
                    const y = 6 + 34 * Math.sin((i / 12) * Math.PI);
                    return (
                        <g key={x}>
                            <circle cx={x} cy={y} r="11.5" fill={flowers[i % flowers.length]} />
                            <circle cx={x} cy={y} r="7" fill="none" stroke="#a34700" strokeOpacity=".35" strokeWidth="2.5" strokeDasharray="4 3" />
                        </g>
                    );
                })}
            </svg>
        ))}
    </div>
);

const Chakra = ({ r }) => (
    <g stroke="#000080" fill="none">
        <circle r={r * 0.93} strokeWidth={r * 0.13} />
        <circle r={r * 0.16} fill="#000080" stroke="none" />
        {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M0 0 V${-r * 0.9}`} strokeWidth={r * 0.05} transform={`rotate(${i * 15})`} />)}
    </g>
);

const STRIPS = 48;

// The national flag, 3:2, moving in the wind as thin vertical strips.
export const Flag = ({ className = "" }) => {
    const id = useId();
    return (
        <svg viewBox="-14 -22 330 560" className={`fc-flag ${className}`}>
            <defs>
                <g id={id}>
                    <rect width="300" height="67" fill="#ff9933" />
                    <rect y="66.700" width="300" height="67" fill="#fff" />
                    <rect y="133.300" width="300" height="66.700" fill="#138808" />
                    <g transform="translate(150 100)"><Chakra r={29} /></g>
                </g>
                {Array.from({ length: STRIPS }, (_, i) => (
                    <clipPath key={i} id={`${id}-${i}`}><rect x={i * (300 / STRIPS) - 0.3} y="-2" width={300 / STRIPS + 0.6} height="204" /></clipPath>
                ))}
            </defs>
            <rect x="-10" y="-8" width="9" height="546" rx="3" fill="#8b7355" />
            <circle cx="-5.500" cy="-13" r="8.500" fill="#e0a526" />
            {Array.from({ length: STRIPS }, (_, i) => (
                <g key={i} className="fc-strip" style={{ animationDelay: `${i * 0.034 - 3}s`, "--lift": `${(i / STRIPS) * 11}px` }}>
                    <g clipPath={`url(#${id}-${i})`}><use href={`#${id}`} /></g>
                </g>
            ))}
        </svg>
    );
};
