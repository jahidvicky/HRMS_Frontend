import { useEffect, useRef } from "react";

// One full-screen canvas for falling and bursting pieces. `effect(width, height)` returns
// { step(seconds, elapsed), draw(context) }.
const Particles = ({ effect }) => {
    const ref = useRef(null);

    useEffect(() => {
        const canvas = ref.current;
        const context = canvas.getContext("2d");
        if (!context || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

        const width = window.innerWidth;
        const height = window.innerHeight;
        let scale = Math.min(window.devicePixelRatio || 1, 1.5);
        const resize = () => {
            canvas.width = width * scale;
            canvas.height = height * scale;
        };
        resize();

        const pieces = effect(width, height);
        let frame;
        let last = performance.now();
        const start = last;
        let slowFrames = 0;

        const tick = (now) => {
            const gap = now - last;
            last = now;
            // Slow PC: draw fewer pixels, then stop drawing pieces altogether.
            slowFrames = gap > 45 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
            if (slowFrames > 12) {
                slowFrames = 0;
                if (scale > 0.75) {
                    scale = 0.75;
                    resize();
                } else {
                    context.clearRect(0, 0, canvas.width, canvas.height);
                    return;
                }
            }
            pieces.step(Math.min(gap, 50) / 1000, (now - start) / 1000);
            context.setTransform(scale, 0, 0, scale, 0, 0);
            context.clearRect(0, 0, width, height);
            pieces.draw(context);
            frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [effect]);

    return <canvas ref={ref} className="fc-canvas" />;
};

export default Particles;
