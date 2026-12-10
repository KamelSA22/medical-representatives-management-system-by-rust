/**
 * A short, soft, three-note chime for incoming messages, generated in the browser, so no audio file is needed.
 * Browsers allow sound only after the user has interacted with the page, so the audio context starts on the
 * first click or key press.
 */
let context: AudioContext | null = null;

function audioContext(): AudioContext {
    context ??= new AudioContext();

    return context;
}

if (typeof window !== 'undefined') {
    const unlock = () => void audioContext().resume();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
}

const notes = [
    { frequency: 1174.66, start: 0 },
    { frequency: 1396.91, start: 0.11 },
    { frequency: 1760.0, start: 0.22 },
];

export function playMessageTone() {
    const audio = audioContext();

    if (audio.state !== 'running') {
        return;
    }

    for (const note of notes) {
        const oscillator = audio.createOscillator();
        const volume = audio.createGain();
        const startsAt = audio.currentTime + note.start;

        oscillator.type = 'sine';
        oscillator.frequency.value = note.frequency;
        volume.gain.setValueAtTime(0, startsAt);
        volume.gain.linearRampToValueAtTime(0.25, startsAt + 0.01);
        volume.gain.exponentialRampToValueAtTime(0.001, startsAt + 0.35);

        oscillator.connect(volume).connect(audio.destination);
        oscillator.start(startsAt);
        oscillator.stop(startsAt + 0.4);
    }
}
