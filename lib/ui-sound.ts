let audioContext: AudioContext | null = null;

const REF_FREQ = 330;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    const Ctx = window.AudioContext ?? (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audioContext ??= new Ctx();
    return audioContext;
  } catch {
    return null;
  }
}

async function ensureRunning(ctx: AudioContext): Promise<void> {
  if (ctx.state === "suspended") {
    await ctx.resume();
  }
}

/** Same peak loudness across pitch (lower notes get a bit more gain). */
function peakForFrequency(freq: number): number {
  const normalized = Math.sqrt(REF_FREQ / freq);
  return Math.min(0.045, 0.022 * normalized);
}

function playTick(ctx: AudioContext, at: number, freq: number): void {
  const peak = peakForFrequency(freq);
  const length = 0.032;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "square";
  osc.frequency.setValueAtTime(freq, at);
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(peak, at + 0.002);
  gain.gain.linearRampToValueAtTime(0, at + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + length + 0.01);
}

/**
 * 8-bit UI: hide = three level taps, show = ascending run (level-matched).
 */
export async function playPrivacyToggle(hiddenAfterToggle: boolean): Promise<void> {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    await ensureRunning(ctx);

    const t = ctx.currentTime;

    if (hiddenAfterToggle) {
      const pitch = 262;
      playTick(ctx, t, pitch);
      playTick(ctx, t + 0.045, pitch);
      playTick(ctx, t + 0.09, pitch);
    } else {
      const pitches = [262, 330, 440, 587];
      pitches.forEach((freq, i) => {
        playTick(ctx, t + i * 0.038, freq);
      });
    }
  } catch {
    // Unsupported or blocked — fail silently.
  }
}