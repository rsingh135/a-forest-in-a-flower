export class AudioGuide {
  enabled = true;
  context?: AudioContext;
  filter?: BiquadFilterNode;
  start() {
    const ctx = (this.context = new AudioContext());
    const data = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const channel = data.getChannelData(0);
    for (let i = 0; i < channel.length; i++)
      channel[i] = (Math.random() - 0.5) * 0.14;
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
