const SOUND_MUTE_KEY = "cerdassd_sound_muted_v1";

export function readSoundMuted(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(SOUND_MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveSoundMuted(muted: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SOUND_MUTE_KEY, muted ? "1" : "0");
  } catch {
    // Abaikan jika localStorage penuh
  }
}

/**
 * Memutar nada fanfare lembut berbasis Web Audio API (tanpa file MP3 eksternal).
 * Hanya dipanggil di halaman hasil akhir setelah seluruh kuis selesai dikumpulkan.
 * Tidak pernah diputar saat siswa sedang mengerjakan soal.
 */
export function playCelebrationFanfare(score: number): void {
  if (typeof window === "undefined") return;
  if (readSoundMuted()) return;

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Nada arpeggio lembut & ramah ruang kelas (gain rendah 0.07)
    const notes =
      score >= 85
        ? [
            { freq: 523.25, start: 0.0, dur: 0.16 }, // C5
            { freq: 659.25, start: 0.13, dur: 0.16 }, // E5
            { freq: 783.99, start: 0.26, dur: 0.18 }, // G5
            { freq: 1046.5, start: 0.4, dur: 0.42 }, // C6
          ]
        : score >= 60
          ? [
              { freq: 440.0, start: 0.0, dur: 0.16 }, // A4
              { freq: 554.37, start: 0.14, dur: 0.16 }, // C#5
              { freq: 659.25, start: 0.28, dur: 0.36 }, // E5
            ]
          : [
              { freq: 392.0, start: 0.0, dur: 0.18 }, // G4
              { freq: 493.88, start: 0.16, dur: 0.18 }, // B4
              { freq: 523.25, start: 0.32, dur: 0.32 }, // C5
            ];

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(note.freq, now + note.start);

      gain.gain.setValueAtTime(0.0001, now + note.start);
      gain.gain.exponentialRampToValueAtTime(0.07, now + note.start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + note.start + note.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + note.start);
      osc.stop(now + note.start + note.dur + 0.04);
    }

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 1400);
  } catch {
    // Abaikan jika browser memblokir autoplay audio
  }
}
