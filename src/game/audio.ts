export class TinySynth {
  private context?: AudioContext;

  private getContext(): AudioContext | undefined {
    if (typeof window === "undefined") return undefined;
    this.context ??= new AudioContext();
    void this.context.resume();
    return this.context;
  }

  tone(frequency: number, duration = 0.1, type: OscillatorType = "square", volume = 0.035): void {
    const context = this.getContext();
    if (!context) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  eat(): void {
    this.tone(740, 0.08);
    window.setTimeout(() => this.tone(980, 0.1), 50);
  }

  jump(): void {
    this.tone(310, 0.12, "square", 0.025);
  }

  unlock(): void {
    [440, 660, 880].forEach((note, index) => {
      window.setTimeout(() => this.tone(note, 0.18, "triangle", 0.045), index * 100);
    });
  }

  fire(): void {
    this.tone(120, 0.16, "sawtooth", 0.03);
  }

  hurt(): void {
    this.tone(90, 0.25, "sawtooth", 0.04);
  }

  win(): void {
    [523, 659, 784, 1047].forEach((note, index) => {
      window.setTimeout(() => this.tone(note, 0.3, "triangle", 0.05), index * 130);
    });
  }
}
