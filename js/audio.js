// CelestialAudio — Sample-Accurate Web Audio Music-Box & Orchestral Synth Engine
// 100% self-contained procedural synthesis with studio limiter, chime-room echo bus,
// 3 original playable compositions, and bulletproof iOS Safari / Android / WeChat unlock!

const NOTE_FREQ = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99,
  G4: 392.0, Gs4: 415.30, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99,
  G5: 783.99, Gs5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5, Cs6: 1108.73, D6: 1174.66, E6: 1318.51, Fs6: 1479.98, G6: 1567.98, A6: 1760.0
};

export const TRACK_LIST = ['sunlit', 'clockwork', 'allegro'];

export const TRACKS = {
  sunlit: {
    id: 'sunlit',
    label: 'SUNLIT ORBIT',
    shortLabel: 'SUNLIT',
    subtitle: 'Golden Hour Sky-Harp',
    bpm: 104,
    scoreMult: 1.0,
    perfectWin: 0.105, // seconds (±105ms generous musical sweet-spot)
    greatWin: 0.19,
    goodWin: 0.27,
    next: 'clockwork',
    // 32 eighth-note steps (4 bars of 4/4) — Dreamy Ghibli × Monument Valley melody!
    melody: [
      'E5', null, 'G5', 'A5', 'C6', null, 'B5', 'G5',
      'A5', null, 'E5', 'G5', 'D5', null, 'E5', null,
      'F5', null, 'A5', 'C6', 'D6', null, 'C6', 'A5',
      'G5', null, 'E5', 'D5', 'C5', null, null, null
    ],
    bass: [
      'C3', null, null, null, 'G3', null, null, null,
      'A3', null, null, null, 'E3', null, null, null,
      'F3', null, null, null, 'C3', null, null, null,
      'G3', null, 'D3', null, 'G3', null, null, null
    ],
    chords: [
      ['C5', 'E5', 'G5', 'B5'],
      ['A4', 'C5', 'E5', 'G5'],
      ['F4', 'A4', 'C5', 'E5'],
      ['G4', 'B4', 'D5', 'G5']
    ],
    scale: ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6', 'G6']
  },
  clockwork: {
    id: 'clockwork',
    label: 'CLOCKWORK GARDEN',
    shortLabel: 'CLOCKWORK',
    subtitle: 'Baroque Brass & Marimba',
    bpm: 118,
    scoreMult: 1.25,
    perfectWin: 0.095,
    greatWin: 0.175,
    goodWin: 0.25,
    next: 'allegro',
    // F Lydian sparkling clockwork escapement melody!
    melody: [
      'F5', 'A5', 'C6', null, 'B5', 'A5', 'G5', null,
      'E5', 'G5', 'B5', null, 'A5', 'G5', 'F5', null,
      'D5', 'F5', 'A5', 'C6', 'D6', null, 'C6', 'A5',
      'G5', 'B5', 'D6', null, 'C6', null, null, null
    ],
    bass: [
      'F3', null, 'C3', null, 'F3', null, 'C3', null,
      'E3', null, 'B3', null, 'E3', null, 'B3', null,
      'D3', null, 'A3', null, 'D3', null, 'A3', null,
      'G3', null, 'D3', null, 'C3', null, 'G3', null
    ],
    chords: [
      ['F4', 'A4', 'C5', 'E5'],
      ['E4', 'G4', 'B4', 'D5'],
      ['D4', 'F4', 'A4', 'C5'],
      ['G4', 'B4', 'D5', 'F5']
    ],
    scale: ['F5', 'G5', 'A5', 'B5', 'C6', 'D6', 'E6', 'G6']
  },
  allegro: {
    id: 'allegro',
    label: 'CELESTIAL ALLEGRO',
    shortLabel: 'ALLEGRO',
    subtitle: 'Starlight Sky Symphony',
    bpm: 132,
    scoreMult: 1.5,
    perfectWin: 0.088,
    greatWin: 0.16,
    goodWin: 0.23,
    next: 'sunlit',
    // Radiant E-Major / C#-Minor soaring sky-symphony!
    melody: [
      'E5', 'Gs5', 'B5', 'E6', 'Ds6' in NOTE_FREQ ? 'Ds6' : 'E6', 'Cs6', 'B5', null,
      'Cs5', 'E5', 'Gs5', 'Cs6', 'B5', 'Gs5', 'Fs5', null,
      'A4', 'Cs5', 'E5', 'A5', 'B5', 'Gs5', 'E5', 'Fs5',
      'Gs5', 'B5', 'E6', null, 'Fs6', 'E6', 'B5', null
    ],
    bass: [
      'E3', null, 'B3', null, 'E3', null, 'B3', null,
      'A3', null, 'E3', null, 'A3', null, 'E3', null,
      'Fs4', null, 'B3', null, 'E3', null, 'A3', null,
      'B3', null, 'Fs4', null, 'B3', null, 'E3', null
    ],
    chords: [
      ['E5', 'Gs5', 'B5', 'E6'],
      ['Cs5', 'E5', 'Gs5', 'B5'],
      ['A4', 'Cs5', 'E5', 'Gs5'],
      ['B4', 'E5', 'Fs5', 'B5']
    ],
    scale: ['E5', 'Fs5', 'Gs5', 'B5', 'Cs6', 'E6', 'Fs6', 'A6']
  }
};

export class CelestialAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.compressor = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;

    this.muted = false;
    this.unlocked = false;
    this.playing = false;
    this.trackId = 'sunlit';
    this.bpm = TRACKS.sunlit.bpm;
    this.comboTier = 0; // 0: calm, 1: harmony pad, 2: overdrive sparkle arps

    // Sample-accurate continuous beat clock!
    this.songStartTime = 0;
    this.previewBeat = 0;
    this.lastPreviewTs = performance.now() / 1000;
    this.nextStepIndex = 0;
    this.schedulerId = null;
  }

  getTrack() {
    return TRACKS[this.trackId] || TRACKS.sunlit;
  }

  setTrack(id) {
    const tr = TRACKS[id] || TRACKS.sunlit;
    this.trackId = tr.id;
    this.bpm = tr.bpm;
  }

  setComboTier(combo, overdrive = false) {
    this.comboTier = overdrive || combo >= 10 ? 2 : combo >= 5 ? 1 : 0;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.80;
      this.master.connect(this.ctx.destination);

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 4;
      this.compressor.attack.value = 0.004;
      this.compressor.release.value = 0.14;
      this.compressor.connect(this.master);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.34;
      this.musicGain.connect(this.compressor);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.84;
      this.sfxGain.connect(this.compressor);

      // Warm celestial sanctuary echo bus (148ms lowpass delay for shimmering bell tails!)
      this.echoDelay = this.ctx.createDelay(0.5);
      this.echoDelay.delayTime.value = 0.148;
      this.echoFilter = this.ctx.createBiquadFilter();
      this.echoFilter.type = 'lowpass';
      this.echoFilter.frequency.value = 3400;
      this.echoFeedback = this.ctx.createGain();
      this.echoFeedback.gain.value = 0.20;
      this.echoWet = this.ctx.createGain();
      this.echoWet.gain.value = 0.26;

      this.sfxGain.connect(this.echoDelay);
      this.echoDelay.connect(this.echoFilter);
      this.echoFilter.connect(this.echoFeedback);
      this.echoFeedback.connect(this.echoDelay);
      this.echoFilter.connect(this.echoWet);
      this.echoWet.connect(this.compressor);

      this.noiseBuffer = this._createNoiseBuffer();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    // Bulletproof silent 1-sample unlock for iOS Safari & WeChat WebView
    if (!this._iosPrimed && this.ctx) {
      this._iosPrimed = true;
      try {
        const silent = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = silent;
        src.connect(this.ctx.destination);
        src.start(0);
      } catch (_) {}
    }
    this.unlocked = true;
  }

  _createNoiseBuffer() {
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * 0.45);
    const buf = this.ctx.createBuffer(1, len, sr);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    return buf;
  }

  suspendForBackground() {
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  resumeFromBackground() {
    if (this.ctx && this.ctx.state === 'suspended' && this.unlocked) {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.80, this.ctx.currentTime, 0.03);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  // Exact continuous beat clock shared between audio scheduler & 3D orbital pendulum!
  getSongBeat() {
    const secPerBeat = 60 / this.bpm;
    if (this.playing && this.ctx && this.ctx.state === 'running') {
      return Math.max(0, (this.ctx.currentTime - this.songStartTime) / secPerBeat);
    }
    const now = performance.now() / 1000;
    const dt = Math.max(0, Math.min(now - this.lastPreviewTs, 0.06));
    this.lastPreviewTs = now;
    this.previewBeat += dt / secPerBeat;
    return this.previewBeat;
  }

  getBeatInfo() {
    const beatFloat = this.getSongBeat();
    const beatIndex = Math.floor(beatFloat);
    const beatPhase = beatFloat - beatIndex;
    const secPerBeat = 60 / this.bpm;
    const beatPulse = Math.pow(Math.max(0, 1.0 - beatPhase * 2.3), 2.0);
    const barIndex = Math.floor(beatIndex / 4) % 4;
    return { beatFloat, beatIndex, beatPhase, secPerBeat, beatPulse, barIndex };
  }

  // Seamlessly hand off the live preview beat to the Web Audio sample clock on first tap!
  startSong(initialBeat = 0) {
    this.unlock();
    if (!this.ctx) return;
    this.stopSong();
    const secPerBeat = 60 / this.bpm;
    this.songStartTime = this.ctx.currentTime - initialBeat * secPerBeat;
    this.nextStepIndex = Math.ceil(initialBeat * 2);
    this.playing = true;
    this.schedulerId = window.setInterval(() => this._schedule(), 28);
    this._schedule();
  }

  stopSong() {
    this.playing = false;
    if (this.schedulerId !== null) {
      clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    this.lastPreviewTs = performance.now() / 1000;
  }

  _schedule() {
    if (!this.ctx || !this.playing || this.ctx.state !== 'running') return;
    const tr = this.getTrack();
    const stepDur = 60 / this.bpm / 2; // 8th-note steps
    const now = this.ctx.currentTime;
    const lookAhead = 0.15;

    let guard = 0;
    while (guard < 8) {
      const stepTime = this.songStartTime + this.nextStepIndex * stepDur;
      if (stepTime > now + lookAhead) break;
      guard++;

      if (stepTime >= now - 0.06) {
        const idx = ((this.nextStepIndex % tr.melody.length) + tr.melody.length) % tr.melody.length;
        const barIdx = Math.floor(idx / 8) % tr.chords.length;
        const isQuarter = idx % 2 === 0;
        const beatInBar = (idx / 2) % 4;
        const t = Math.max(now + 0.004, stepTime);

        // Main celestial music-box / harp melody
        const mNote = tr.melody[idx];
        if (mNote && NOTE_FREQ[mNote]) {
          this._playCelesta(NOTE_FREQ[mNote], t, stepDur * 1.85, 0.25, this.musicGain);
          if (this.comboTier >= 2) {
            this._playCelesta(NOTE_FREQ[mNote] * 2, t + 0.01, stepDur * 1.1, 0.075, this.musicGain);
          }
        }

        // Warm pizzicato bass foundation
        const bNote = tr.bass[idx];
        if (bNote && NOTE_FREQ[bNote]) {
          this._playWarmBass(NOTE_FREQ[bNote], t, stepDur * 1.75, 0.30, this.musicGain);
        }

        // Crisp organic clockwork-percussion groove (soft wood-kick + escapement ticks + rim backbeat)
        if (isQuarter) {
          this._playSoftKick(t, beatInBar === 0 ? 0.30 : 0.20);
          this._playClockTick(t, beatInBar === 0 ? 0.14 : 0.09, beatInBar === 0 ? 4800 : 6200);
          if (beatInBar === 1 || beatInBar === 3) {
            this._playBrushedRim(t, this.comboTier >= 1 ? 0.15 : 0.11);
          }
        } else {
          this._playClockTick(t, this.comboTier >= 1 ? 0.075 : 0.045, 7600);
        }

        // Adaptive Combo Tier 1: lush sunlit cathedral string-pad chord swells
        if (this.comboTier >= 1 && idx % 4 === 0) {
          const ch = tr.chords[barIdx];
          const cn = ch[(idx / 4) % ch.length];
          if (NOTE_FREQ[cn]) {
            this._playPad(NOTE_FREQ[cn] * 0.5, t, stepDur * 3.8, 0.085, this.musicGain);
          }
        }

        // Adaptive Combo Tier 2 (Overdrive!): shimmering harp arpeggio cascade
        if (this.comboTier >= 2) {
          const ch = tr.chords[barIdx];
          const an = ch[idx % ch.length];
          if (NOTE_FREQ[an]) {
            this._playCelesta(NOTE_FREQ[an], t, stepDur * 0.9, 0.085, this.musicGain);
          }
        }
      }
      this.nextStepIndex++;
    }
  }

  // ---- Core Synthesizers ----
  _playCelesta(freq, t, dur, vol, dest) {
    const o1 = this.ctx.createOscillator();
    const o2 = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    const g2 = this.ctx.createGain();

    o1.type = 'triangle';
    o2.type = 'sine';
    o1.frequency.setValueAtTime(freq, t);
    o2.frequency.setValueAtTime(freq * 2.0, t);
    g2.gain.value = 0.24;

    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    o1.connect(g);
    o2.connect(g2);
    g2.connect(g);
    g.connect(dest);

    o1.start(t);
    o2.start(t);
    o1.stop(t + dur + 0.03);
    o2.stop(t + dur + 0.03);
  }

  _playWarmBass(freq, t, dur, vol, dest) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + dur + 0.03);
  }

  _playPad(freq, t, dur, vol, dest) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(dest);
    o.start(t);
    o.stop(t + dur + 0.04);
  }

  _playSoftKick(t, vol) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(155, t);
    o.frequency.exponentialRampToValueAtTime(46, t + 0.085);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    o.connect(g);
    g.connect(this.musicGain);
    o.start(t);
    o.stop(t + 0.12);
  }

  _playClockTick(t, vol, freq = 6200) {
    if (!this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(freq, t);
    f.Q.value = 5.5;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    src.connect(f);
    f.connect(g);
    g.connect(this.musicGain);
    src.start(t);
    src.stop(t + 0.055);
  }

  _playBrushedRim(t, vol) {
    if (!this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(2100, t);
    f.Q.value = 1.8;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
    src.connect(f);
    f.connect(g);
    g.connect(this.musicGain);
    src.start(t);
    src.stop(t + 0.085);
  }

  _playMarimbaPop(freq, t, vol) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(freq * 1.38, t);
    o.frequency.exponentialRampToValueAtTime(freq, t + 0.04);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
    o.connect(g);
    g.connect(this.sfxGain);
    o.start(t);
    o.stop(t + 0.085);
  }

  _playAirSweep(f0, f1, dur, vol, t) {
    if (!this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    f.Q.value = 2.0;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + dur * 0.22);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(this.sfxGain);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  // ---- Interactive Gameplay SFX ----
  playUiClick() {
    this.unlock();
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    this._playMarimbaPop(560, t, 0.16);
    this._playCelesta(NOTE_FREQ.G5, t + 0.006, 0.12, 0.10, this.sfxGain);
  }

  playTrackPreview(trackId) {
    this.unlock();
    if (!this.ctx || this.muted) return;
    const tr = TRACKS[trackId] || TRACKS.sunlit;
    const t = this.ctx.currentTime;
    const notes = tr.melody.filter(Boolean).slice(0, 4);
    notes.forEach((n, i) => {
      if (NOTE_FREQ[n]) this._playCelesta(NOTE_FREQ[n], t + i * 0.09, 0.30, 0.22, this.sfxGain);
    });
  }

  playSnap(grade = 'PERFECT', combo = 1, spireType = 'chime') {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const tr = this.getTrack();
    const scale = tr.scale;
    const baseName = scale[Math.min(Math.max(combo - 1, 0), scale.length - 1)];
    const base = NOTE_FREQ[baseName] || NOTE_FREQ.C5;

    // Distinct tactile stone/brass attack per spire archetype!
    if (spireType === 'corner') {
      this._playMarimbaPop(420, t, 0.22);
    } else if (spireType === 'triplet') {
      this._playMarimbaPop(340, t, 0.20);
      this._playCelesta(base * 1.5, t + 0.015, 0.34, 0.20, this.sfxGain);
    } else if (spireType === 'hold') {
      this._playMarimbaPop(260, t, 0.24);
      this._playAirSweep(650, 2200, 0.14, 0.10, t);
    } else {
      this._playMarimbaPop(210, t, 0.22);
    }

    if (grade === 'PERFECT') {
      this._playCelesta(base, t, 0.40, 0.28, this.sfxGain);
      this._playCelesta(base * 1.25, t + 0.025, 0.42, 0.22, this.sfxGain);
      this._playCelesta(base * 1.5, t + 0.052, 0.48, 0.20, this.sfxGain);
      this._playCelesta(base * 2.0, t + 0.08, 0.50, 0.14, this.sfxGain);
    } else if (grade === 'GREAT') {
      this._playCelesta(base, t, 0.32, 0.24, this.sfxGain);
      this._playCelesta(base * 1.5, t + 0.036, 0.34, 0.17, this.sfxGain);
    } else {
      this._playCelesta(base, t, 0.24, 0.20, this.sfxGain);
    }
  }

  playHoldWindTick(step = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const tr = this.getTrack();
    const f = NOTE_FREQ[tr.scale[step % tr.scale.length]] || NOTE_FREQ.C5;
    this._playMarimbaPop(f * 0.5, t, 0.14);
    this._playCelesta(f, t + 0.008, 0.18, 0.16, this.sfxGain);
  }

  playHoldRelease(grade = 'PERFECT', combo = 1) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const tr = this.getTrack();
    this._playAirSweep(520, 4200, 0.28, 0.18, t);
    this._playMarimbaPop(170, t, 0.28);
    const notes = tr.scale.slice(0, grade === 'PERFECT' ? 5 : 3);
    notes.forEach((n, i) => {
      if (NOTE_FREQ[n]) {
        this._playCelesta(NOTE_FREQ[n] * (combo >= 8 ? 1.5 : 1.0), t + i * 0.028, 0.46, 0.22, this.sfxGain);
      }
    });
  }

  playMiss() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(195, t);
    o.frequency.exponentialRampToValueAtTime(92, t + 0.14);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.18, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    o.connect(g);
    g.connect(this.sfxGain);
    o.start(t);
    o.stop(t + 0.17);
  }

  playOverdriveStart() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const tr = this.getTrack();
    this._playAirSweep(480, 3800, 0.30, 0.16, t);
    tr.scale.slice(0, 6).forEach((n, i) => {
      if (NOTE_FREQ[n]) this._playCelesta(NOTE_FREQ[n], t + i * 0.036, 0.52, 0.23, this.sfxGain);
    });
  }

  playFinaleBloom() {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const tr = this.getTrack();
    this._playAirSweep(380, 4600, 0.36, 0.20, t);
    this._playPad(NOTE_FREQ.C4, t, 1.5, 0.18, this.sfxGain);
    this._playPad(NOTE_FREQ.G4, t + 0.2, 1.3, 0.15, this.sfxGain);
    tr.scale.slice(0, 7).forEach((n, i) => {
      if (NOTE_FREQ[n]) this._playCelesta(NOTE_FREQ[n], t + i * 0.065, 0.68, 0.26, this.sfxGain);
    });
  }
}
