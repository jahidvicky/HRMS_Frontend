// Canvas effects for <Particles>.
const between = (min, max) => min + Math.random() * (max - min);

const sprite = (size, paint) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const context = canvas.getContext("2d");
    context.translate(size / 2, size / 2);
    paint(context, size / 2);
    return canvas;
};

// Soft dots and six-armed flakes, edged in blue so they also show on a white page.
export const snow = (width, height) => {
    const dot = sprite(32, (c, r) => {
        c.beginPath();
        c.arc(0, 0, r * 0.7, 0, Math.PI * 2);
        c.fillStyle = "#fff";
        c.fill();
        c.lineWidth = 3;
        c.strokeStyle = "rgba(116,172,224,.6)";
        c.stroke();
    });
    const flake = sprite(64, (c, r) => {
        c.strokeStyle = "#7db7ea";
        c.lineWidth = 4;
        c.lineCap = "round";
        for (let arm = 0; arm < 6; arm += 1) {
            c.rotate(Math.PI / 3);
            c.beginPath();
            c.moveTo(0, 0);
            c.lineTo(0, -r * 0.85);
            c.moveTo(0, -r * 0.5);
            c.lineTo(r * 0.24, -r * 0.74);
            c.moveTo(0, -r * 0.5);
            c.lineTo(-r * 0.24, -r * 0.74);
            c.stroke();
        }
    });
    const flakes = Array.from({ length: Math.min(150, Math.round((width * height) / 8500)) }, () => {
        const large = Math.random() < 0.3;
        return {
            image: large ? flake : dot,
            size: large ? between(14, 26) : between(5, 12),
            x: between(0, width),
            y: between(-height, height * 0.6),
            fall: between(60, 150),
            sway: between(10, 34),
            phase: between(0, 6.3),
            turn: between(-0.8, 0.8),
        };
    });
    let time = 0;
    return {
        step(dt) {
            time += dt;
            flakes.forEach((f) => {
                f.y += f.fall * dt;
                if (f.y > height + 20) f.y = -20;
            });
        },
        draw(c) {
            flakes.forEach((f) => {
                c.save();
                c.translate(f.x + Math.sin(time * 1.4 + f.phase) * f.sway, f.y);
                c.rotate(time * f.turn);
                c.drawImage(f.image, -f.size / 2, -f.size / 2, f.size, f.size);
                c.restore();
            });
        },
    };
};

const TAU = Math.PI * 2;

// Rockets that climb and burst. `from` and `every` are seconds.
const fireworks = (colours, { from = 0.2, every = 0.42 } = {}) => (width, height) => {
    const size = Math.min(width, height);
    const sparks = [];
    const rockets = [];
    let next = from;
    const burst = (x, y) => {
        const colour = colours[Math.floor(Math.random() * colours.length)];
        const second = colours[Math.floor(Math.random() * colours.length)];
        const count = width < 700 ? 34 : 56;
        const speed = size * between(0.3, 0.46);
        for (let i = 0; i < count; i += 1) {
            const angle = (i / count) * TAU + between(-0.05, 0.05);
            const inner = i % 3 === 0;
            const v = speed * (inner ? 0.55 : between(0.92, 1.05));
            sparks.push({ x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, life: 0, end: between(0.9, 1.35), colour: inner ? second : colour });
        }
    };
    return {
        step(dt, elapsed) {
            while (elapsed > next) {
                const x = Math.random() < 0.5 ? between(0.06, 0.4) : between(0.6, 0.94);
                rockets.push({ x: x * width, y: height * 0.8, top: between(0.12, 0.42) * height, speed: height * between(1.1, 1.5) });
                next += every * between(0.7, 1.2);
            }
            for (let i = rockets.length - 1; i >= 0; i -= 1) {
                const r = rockets[i];
                r.y -= r.speed * dt;
                if (r.y <= r.top) {
                    burst(r.x, r.top);
                    rockets.splice(i, 1);
                }
            }
            for (let i = sparks.length - 1; i >= 0; i -= 1) {
                const s = sparks[i];
                s.life += dt;
                if (s.life > s.end) {
                    sparks.splice(i, 1);
                    continue;
                }
                const drag = 1 - 1.9 * dt;
                s.vx *= drag;
                s.vy = s.vy * drag + size * 0.16 * dt;
                s.x += s.vx * dt;
                s.y += s.vy * dt;
            }
        },
        draw(c) {
            c.lineCap = "round";
            c.strokeStyle = "#e09f12";
            c.lineWidth = 3;
            rockets.forEach((r) => {
                c.beginPath();
                c.moveTo(r.x, r.y);
                c.lineTo(r.x, r.y + 26);
                c.stroke();
            });
            sparks.forEach((s) => {
                const left = 1 - s.life / s.end;
                c.globalAlpha = Math.min(1, left * 2);
                c.strokeStyle = s.colour;
                c.lineWidth = 1.5 + 2.6 * left;
                c.beginPath();
                c.moveTo(s.x, s.y);
                c.lineTo(s.x - s.vx * 0.055, s.y - s.vy * 0.055);
                c.stroke();
            });
            c.globalAlpha = 1;
        },
    };
};

// Paper pieces or petals that flutter down.
const falling = (colours, { petals = false, density = 11000, most = 130 } = {}) => (width, height) => {
    const pieces = Array.from({ length: Math.min(most, Math.round((width * height) / density)) }, (_, i) => ({
        colour: colours[i % colours.length],
        w: petals ? between(9, 17) : between(7, 13),
        h: petals ? between(7, 12) : between(10, 18),
        x: between(0, width),
        y: between(-height * 0.9, height * 0.15),
        fall: petals ? between(110, 210) : between(170, 320),
        sway: between(12, 44),
        phase: between(0, TAU),
        turn: between(-3, 3),
        flip: between(3, 8),
    }));
    let time = 0;
    return {
        step(dt) {
            time += dt;
            pieces.forEach((p) => {
                p.y += p.fall * dt;
                if (p.y > height + 20) p.y = -20;
            });
        },
        draw(c) {
            pieces.forEach((p) => {
                c.save();
                c.translate(p.x + Math.sin(time * 1.7 + p.phase) * p.sway, p.y);
                c.rotate(p.phase + time * p.turn);
                c.scale(1, petals ? 0.55 + 0.45 * Math.cos(time * p.flip * 0.5) : Math.cos(time * p.flip + p.phase));
                c.fillStyle = p.colour;
                if (petals) {
                    c.beginPath();
                    c.ellipse(0, 0, p.w / 2, p.h / 2, 0, 0, TAU);
                    c.fill();
                } else {
                    c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                    if (p.colour === "#ffffff") {
                        c.strokeStyle = "rgba(60,70,120,.35)";
                        c.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h);
                    }
                }
                c.restore();
            });
        },
    };
};

const together = (...effects) => (width, height) => {
    const running = effects.map((effect) => effect(width, height));
    return {
        step: (dt, elapsed) => running.forEach((effect) => effect.step(dt, elapsed)),
        draw: (context) => running.forEach((effect) => effect.draw(context)),
    };
};

// Gulal: clouds of colour thrown up from below, and jets of coloured water from the corners.
const GULAL = ["#e91e8c", "#ffb300", "#16a34a", "#7c3aed", "#0ea5e9", "#f4511e"];
export const gulal = (width, height) => {
    const size = Math.max(320, Math.min(width, height));
    const puff = GULAL.map((colour) => sprite(256, (c, r) => {
        for (let i = 0; i < 26; i += 1) {
            const angle = between(0, TAU);
            const away = Math.sqrt(Math.random()) * r * 0.6;
            const blot = between(0.14, 0.36) * r;
            const x = Math.cos(angle) * away;
            const y = Math.sin(angle) * away;
            const shade = c.createRadialGradient(x, y, 0, x, y, blot);
            shade.addColorStop(0, `${colour}70`);
            shade.addColorStop(1, `${colour}00`);
            c.fillStyle = shade;
            c.fillRect(-r, -r, r * 2, r * 2);
        }
        c.fillStyle = colour;
        for (let i = 0; i < 90; i += 1) {
            const angle = between(0, TAU);
            const away = Math.sqrt(Math.random()) * r * 0.9;
            c.globalAlpha = between(0.35, 0.9);
            c.beginPath();
            c.arc(Math.cos(angle) * away, Math.sin(angle) * away, between(0.8, 2.6), 0, TAU);
            c.fill();
        }
    }));
    const clouds = [
        [0.12, 0.3, 0], [0.88, 0.26, 0.15], [0.5, 0.14, 0.45], [0.26, 0.74, 0.7], [0.74, 0.72, 0.9],
        [0.06, 0.62, 1.2], [0.95, 0.58, 1.4], [0.34, 0.2, 1.7], [0.68, 0.22, 2], [0.5, 0.82, 2.3],
        [0.16, 0.2, 2.7], [0.84, 0.84, 2.9], [0.6, 0.12, 3.2],
    ].map(([x, y, at], i) => ({ x: x * width, y: y * height, at, image: puff[i % puff.length], size: size * between(0.55, 0.8), turn: between(0, TAU) }));
    const drops = [];
    let time = 0;
    return {
        step(dt, elapsed) {
            time = elapsed;
            if (elapsed > 0.5 && elapsed < 4) {
                [[0.13, 1, "#0ea5e9"], [0.87, -1, "#e91e8c"]].forEach(([x, way, colour]) => {
                    for (let i = 0; i < 3; i += 1) {
                        const angle = between(1.02, 1.22);
                        const v = height * between(1.05, 1.3);
                        drops.push({ x: x * width, y: height * 0.76, vx: Math.cos(angle) * v * way, vy: -Math.sin(angle) * v, r: between(2.5, 6), colour });
                    }
                });
            }
            for (let i = drops.length - 1; i >= 0; i -= 1) {
                const d = drops[i];
                d.vy += height * 1.35 * dt;
                d.x += d.vx * dt;
                d.y += d.vy * dt;
                if (d.y > height + 20) drops.splice(i, 1);
            }
        },
        draw(c) {
            clouds.forEach((cloud) => {
                const age = time - cloud.at;
                if (age <= 0) return;
                const open = 1 - Math.exp(-age * 5);
                const side = cloud.size * (0.25 + 0.85 * open + age * 0.05);
                c.globalAlpha = Math.max(0, Math.min(1, age * 8) * (1 - age / 4.2));
                c.save();
                c.translate(cloud.x, cloud.y - age * 6);
                c.rotate(cloud.turn + age * 0.08);
                c.drawImage(cloud.image, -side / 2, -side / 2, side, side);
                c.restore();
            });
            c.globalAlpha = 0.9;
            drops.forEach((d) => {
                c.fillStyle = d.colour;
                c.beginPath();
                c.arc(d.x, d.y, d.r, 0, TAU);
                c.fill();
            });
            c.globalAlpha = 1;
        },
    };
};

const TRICOLOUR = ["#ff9933", "#ffffff", "#138808"];
const MARIGOLD = ["#ff9800", "#ffb300", "#f4511e", "#e91e63"];
const PARTY = ["#e4572e", "#f3a712", "#2a9d8f", "#4666d6", "#d6409f"];

export const diwaliSky = fireworks(["#d97706", "#db2777", "#7c3aed", "#0891b2", "#dc2626"], { every: 0.36 });
export const newYearSky = together(
    fireworks(["#d99a08", "#4f46e5", "#db2777", "#0891b2"], { from: 0.9, every: 0.34 }),
    falling(["#d9a514", "#4f46e5", "#f0c75e", "#db2777"], { density: 15000, most: 90 }),
);
export const victorySky = fireworks(["#ea580c", "#dc2626", "#d99a08", "#db2777"], { from: 2, every: 0.3 });
export const tricolourConfetti = falling(TRICOLOUR);
export const petals = falling(MARIGOLD, { petals: true });
export const confetti = falling(PARTY);
export const goldConfetti = falling(["#d9a514", "#f0c75e", "#3657c8", "#7f9cf5"]);
