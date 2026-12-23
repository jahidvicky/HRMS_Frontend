import { Balloon } from "./parts";

const TOWERS = [[0, 62, 90], [58, 50, 140], [104, 74, 108], [174, 46, 176], [216, 82, 124], [294, 54, 92], [344, 66, 158], [406, 44, 112], [446, 88, 82], [530, 52, 148], [578, 72, 100], [646, 48, 186], [690, 78, 128], [764, 56, 96], [816, 68, 164], [880, 46, 118], [922, 84, 88], [1002, 50, 152], [1048, 76, 110], [1120, 80, 138]];

const NewYear = () => (
    <>
        <div className="ny-count">
            {[3, 2, 1].map((digit, i) => <span key={digit} style={{ animationDelay: `${i * 0.45}s` }}>{digit}</span>)}
        </div>
        <Balloon colour="#d9a514" left="4%" delay={0.7} size={1.1} />
        <Balloon colour="#4f46e5" left="13%" delay={1.2} size={0.85} />
        <Balloon colour="#4f46e5" left="82%" delay={0.8} size={0.95} />
        <Balloon colour="#d9a514" left="91%" delay={1.3} size={1.1} />
        <svg viewBox="0 0 1200 190" preserveAspectRatio="none" className="ny-city">
            {TOWERS.map(([x, w, h], i) => (
                <g key={x}>
                    <rect x={x} y={190 - h} width={w} height={h} fill={i % 2 ? "#232a5c" : "#2f3879"} />
                    {Array.from({ length: Math.floor(h / 18) * 3 }, (_, n) => {
                        const lit = (n * 7 + i * 5) % 4 !== 0;
                        return lit && <rect key={n} x={x + 7 + (n % 3) * ((w - 14) / 3) + 2} y={190 - h + 9 + Math.floor(n / 3) * 18} width={(w - 14) / 3 - 4} height="8" fill="#ffd76a" className={(n + i) % 5 === 0 ? "ny-window" : undefined} />;
                    })}
                </g>
            ))}
        </svg>
    </>
);

export default NewYear;
