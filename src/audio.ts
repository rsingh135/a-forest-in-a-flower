export class AudioGuide {
  enabled = true;
  context?: AudioContext;
  filter?: BiquadFilterNode;
  private rustle?: AudioBuffer;
  private nextCue = 0;
  start() {
    const ctx = (this.context = new AudioContext());
    const data = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const channel = data.getChannelData(0);
    for (let i = 0; i < channel.length; i++)
      channel[i] = (Math.random() - 0.5) * 0.14;
    this.rustle = data;
    const noise = ctx.createBufferSource();
    noise.buffer = data;
    noise.loop = true;
    const filter = (this.filter = ctx.createBiquadFilter());
    filter.frequency.value = 360;
    noise.connect(filter).connect(ctx.destination);
    noise.start();
  }
  setAir(air: boolean) {
    if (this.context)
      this.filter?.frequency.setTargetAtTime(
        air ? 3400 : 360,
        this.context.currentTime,
        0.4,
      );
  }
  workers(direction: number, distance: number, handling = false) {
    const ctx = this.context;
    if (!ctx || !this.enabled || !this.rustle) return;
    const now = ctx.currentTime;
    if (!handling && now < this.nextCue) return;
    this.nextCue = now + 0.9 + Math.random() * 0.85;
    const pan = ctx.createStereoPanner();
    pan.pan.value = handling ? 0 : Math.sin(direction) * 0.92;
    pan.connect(ctx.destination);
    const volume = handling ? 0.9 : 0.56 / (1 + 0.18 * distance * distance);
    for (let i = 0; i < (handling ? 5 : 3); i++) {
      const source = ctx.createBufferSource();
      source.buffer = this.rustle;
      const band = ctx.createBiquadFilter();
      band.type = "bandpass";
      band.frequency.value = (handling ? 2400 : 1400) + Math.random() * 1400;
      const gain = ctx.createGain();
      const start = now + i * 0.074 + Math.random() * 0.038;
      gain.gain.setValueAtTime(0.00001, start);
      gain.gain.linearRampToValueAtTime(volume, start + 0.009);
      gain.gain.exponentialRampToValueAtTime(0.00001, start + 0.091);
      source.connect(band).connect(gain).connect(pan);
      source.start(start, Math.random() * 3, 0.1);
    }
  }
  drop() {
    const ctx = this.context;
    if (!ctx || !this.enabled) return;
    const voice = ctx.createOscillator(),
      gain = ctx.createGain(),
      now = ctx.currentTime;
    voice.frequency.value = 370 + Math.random() * 380;
    voice.frequency.exponentialRampToValueAtTime(1250, now + 0.065);
    gain.gain.value = 0.032;
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
    voice.connect(gain).connect(ctx.destination);
    voice.start();
    voice.stop(now + 0.15);
  }
  narrate(text: string) {
    if (!this.enabled || !window.speechSynthesis) return;
    speechSynthesis.cancel();
    const line = new SpeechSynthesisUtterance(text);
    line.lang = "en-GB";
    line.rate = 0.91;
    speechSynthesis.speak(line);
  }
  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) this.context?.resume();
    else {
      this.context?.suspend();
      window.speechSynthesis?.cancel();
    }
  }
}
