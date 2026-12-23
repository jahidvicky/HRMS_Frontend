const FLAGS = ["#e4572e", "#f3a712", "#2a9d8f", "#4666d6", "#b5489a"];

// Paper flags across the top, for holidays without a design of their own.
const Bunting = () => (
    <div className="bt-row">
        {Array.from({ length: 6 }, (_, swag) => (
            <svg key={swag} viewBox="0 0 250 110">
                {[25, 75, 125, 175, 225].map((x, i) => {
                    const y = 4 + 56 * (x / 250) * (1 - x / 250) * 2;
                    return <path key={x} className="bt-flag" style={{ animationDelay: `${((swag + i) % 4) * -0.3}s` }} d={`M${x - 21} ${y} H${x + 21} L${x} ${y + 58}Z`} fill={FLAGS[(swag * 5 + i) % FLAGS.length]} />;
                })}
                <path d="M0 4 C80 34 170 34 250 4" fill="none" stroke="#5a4a42" strokeWidth="3.5" />
            </svg>
        ))}
    </div>
);

export default Bunting;
