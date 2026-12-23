// Quiet synthesised sounds. Browsers only allow sound after the person has clicked
// somewhere; before that the celebration simply plays silently.
const NOTES = { G4: 392, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };

// First two lines of "Jingle Bells" (1857, public domain): [note, beats].
const JINGLE = [
    ["E5", 1], ["E5", 1], ["E5", 2], ["E5", 1], ["E5", 1], ["E5", 2],
    ["E5", 1], ["G5", 1], ["C5", 1.5], ["D5", 0.5], ["E5", 4],
];

const bell = (context, output, frequency, at, length) => {
    [[1, 0.5], [2.76, 0.16], [5.4, 0.06]].forEach(([ratio, level]) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.frequency.value = frequency * ratio;
        gain.gain.setValueAtTime(0, at);
        gain.gain.linearRampToValueAtTime(level, at + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.001, at + length / ratio ** 0.4);
        oscillator.connect(gain).connect(output);
        oscillator.start(at);
        oscillator.stop(at + length);
    });
};

const TUNES = {
    jingle(context, output) {
        let at = context.currentTime + 0.15;
        JINGLE.forEach(([note, beats]) => {
            bell(context, output, NOTES[note], at, 0.9);
            at += beats * 0.26;
        });
    },
};

export const playSound = (name) => {
    const tune = TUNES[name];
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!tune || !AudioContext || navigator.userActivation?.hasBeenActive === false) return () => {};
    try {
        const context = new AudioContext();
        const volume = context.createGain();
        volume.gain.value = 0.12;
        volume.connect(context.destination);
        tune(context, volume);
        return () => { context.close().catch(() => {}); };
    } catch {
        return () => {};
    }
};
