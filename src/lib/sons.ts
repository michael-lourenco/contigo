/** Sons da partida, feitos na hora pelo navegador. Nada é baixado. */
export type Som = "gameStart" | "wrongAnswer" | "correctAnswer";

interface Nota { freq: number; em: number; dura: number; onda?: OscillatorType; ate?: number; corte?: number; volume?: number }

const SONS: Record<Som, Nota[]> = {
  gameStart: [
    ...[523, 659, 784, 1046].map((freq, i) => ({ freq, em: i * 0.07, dura: i === 3 ? 0.4 : 0.1, onda: "sawtooth" as const, corte: 2600, volume: 0.1 })),
    { freq: 131, em: 0, dura: 0.3, onda: "sine" },
  ],
  correctAnswer: [
    { freq: 659, em: 0, dura: 0.09 },
    { freq: 988, em: 0.07, dura: 0.1 },
    { freq: 1318, em: 0.14, dura: 0.28 },
  ],
  wrongAnswer: [
    { freq: 220, em: 0, dura: 0.26, ate: 92, onda: "square", corte: 900, volume: 0.14 },
    { freq: 110, em: 0.02, dura: 0.3, ate: 55, onda: "sine" },
  ],
};

let contexto: AudioContext | null = null;

export function tocar(som: Som) {
  try {
    contexto ??= new AudioContext();
    void contexto.resume();
    for (const n of SONS[som]) {
      const inicio = contexto.currentTime + n.em, fim = inicio + n.dura;
      const fonte = contexto.createOscillator(), filtro = contexto.createBiquadFilter(), ganho = contexto.createGain();
      fonte.type = n.onda ?? "triangle";
      fonte.frequency.setValueAtTime(n.freq, inicio);
      if (n.ate) fonte.frequency.exponentialRampToValueAtTime(n.ate, fim);
      filtro.type = "lowpass";
      filtro.frequency.value = n.corte ?? 3000;
      ganho.gain.setValueAtTime(0.0001, inicio);
      ganho.gain.linearRampToValueAtTime(n.volume ?? 0.22, inicio + 0.006);
      ganho.gain.exponentialRampToValueAtTime(0.0001, fim);
      fonte.connect(filtro).connect(ganho).connect(contexto.destination);
      fonte.start(inicio);
      fonte.stop(fim);
    }
  } catch (error) {
    console.error("Audio playback failed", error);
  }
}
