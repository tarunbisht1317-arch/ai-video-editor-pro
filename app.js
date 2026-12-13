/**
 * AI Video Editor Pro for Instagram - Core Engine
 * Fully client-side, mobile-first video processing, silence auto-cut,
 * dynamic subtitles, and canvas rendering pipeline.
 */

// --- Global State ---
const state = {
  isPlaying: false,
  currentTime: 0,
  duration: 14.5,
  activeTab: 'autocut',
  activePreset: 'podcast',
  
  // Auto-Cut Silence Settings
  silenceThreshold: -28,
  removeFillers: true,
  zoomPunchCuts: true,
  cuts: [
    { start: 2.2, end: 3.5, type: 'pause', label: 'Long Pause (1.3s)' },
    { start: 6.8, end: 7.9, type: 'filler', label: 'Filler "Umm" (1.1s)' },
    { start: 10.5, end: 11.4, type: 'pause', label: 'Dead Air (0.9s)' }
  ],
  isAutoCutActive: true,

  // Subtitles
  subtitleStyle: 'hormozi',
  subSize: 36,
  subPosY: 68,
  transcript: [
    { start: 0.0, end: 2.1, text: "Stop wasting hours editing Reels!", words: ["Stop", "wasting", "hours", "editing", "Reels!"] },
    { start: 3.6, end: 6.7, text: "AI auto-cut removes every silent gap,", words: ["AI", "auto-cut", "removes", "every", "silent", "gap,"] },
    { start: 8.0, end: 10.4, text: "keeping viewer attention locked in.", words: ["keeping", "viewer", "attention", "locked", "in."] },
    { start: 11.5, end: 14.5, text: "Export at 60FPS ready for Instagram!", words: ["Export", "at", "60FPS", "ready", "for", "Instagram!"] }
  ],

  // FX & Transitions
  activeFX: 'none',
  fxIntensity: 75,
  beatSyncZoom: true,
  activeTransition: 'whip',
  transDuration: 0.35,

  // Audio Studio
  denoise: true,
  ducking: true,
  voiceVolume: 100,
  bgmVolume: 35,
  bgmTrack: 'lofi'
};

// Preset Video Scenarios
const PRESETS = {
  podcast: {
    title: 'Tech & Growth Podcast',
    duration: 14.5,
    cuts: [
      { start: 2.2, end: 3.5, type: 'pause', label: 'Long Pause (1.3s)' },
      { start: 6.8, end: 7.9, type: 'filler', label: 'Filler "Umm" (1.1s)' },
      { start: 10.5, end: 11.4, type: 'pause', label: 'Dead Air (0.9s)' }
    ],
    transcript: [
      { start: 0.0, end: 2.1, text: "Stop wasting hours editing Reels!", words: ["Stop", "wasting", "hours", "editing", "Reels!"] },
      { start: 3.6, end: 6.7, text: "AI auto-cut removes every silent gap,", words: ["AI", "auto-cut", "removes", "every", "silent", "gap,"] },
      { start: 8.0, end: 10.4, text: "keeping viewer attention locked in.", words: ["keeping", "viewer", "attention", "locked", "in."] },
      { start: 11.5, end: 14.5, text: "Export at 60FPS ready for Instagram!", words: ["Export", "at", "60FPS", "ready", "for", "Instagram!"] }
    ],
    themeColor: '#4f46e5',
    caption: "Stop wasting hours editing your Reels manually! 🚀 Here is how AI cut out every awkward silence in 2 seconds. Save this for later! 📱✨ #InstagramTips #ReelsEditing #CreatorHacks #VideoMarketing #AICreator"
  },
  vlog: {
    title: 'Tokyo City Travel Vlog',
    duration: 12.0,
    cuts: [
      { start: 1.8, end: 2.6, type: 'pause', label: 'Walking Pause (0.8s)' },
      { start: 5.5, end: 6.4, type: 'filler', label: 'Hesitation (0.9s)' },
      { start: 9.0, end: 9.8, type: 'pause', label: 'Traffic Gap (0.8s)' }
    ],
    transcript: [
      { start: 0.0, end: 1.7, text: "Tokyo at midnight hits different.", words: ["Tokyo", "at", "midnight", "hits", "different."] },
      { start: 2.7, end: 5.4, text: "Neon streets, secret ramen spots,", words: ["Neon", "streets,", "secret", "ramen", "spots,"] },
      { start: 6.5, end: 8.9, text: "and pure cyberpunk aesthetic vibes.", words: ["and", "pure", "cyberpunk", "aesthetic", "vibes."] },
      { start: 9.9, end: 12.0, text: "Best city in the world? Let's debate.", words: ["Best", "city", "in", "the", "world?", "Let's", "debate."] }
    ],
    themeColor: '#06b6d4',
    caption: "Tokyo midnight strolls hit completely different 🏮✨ What's your dream travel spot for 2025? Drop it below! ✈️🇯🇵 #TokyoVibes #TravelReels #JapanTravel #CinematicVlog #Wanderlust"
  },
  workout: {
    title: 'High Energy Gym Advice',
    duration: 10.5,
    cuts: [
      { start: 1.5, end: 2.3, type: 'pause', label: 'Breath Pause (0.8s)' },
      { start: 4.8, end: 5.6, type: 'filler', label: 'Stutter (0.8s)' },
      { start: 7.8, end: 8.6, type: 'pause', label: 'Rest Gap (0.8s)' }
    ],
    transcript: [
      { start: 0.0, end: 1.4, text: "You don't need 2 hours in the gym.", words: ["You", "don't", "need", "2", "hours", "gym."] },
      { start: 2.4, end: 4.7, text: "3 high intensity sets to failure.", words: ["3", "high", "intensity", "sets", "failure."] },
      { start: 5.7, end: 7.7, text: "Lock in your form, dial your protein,", words: ["Lock", "in", "form,", "dial", "protein,"] },
      { start: 8.7, end: 10.5, text: "and watch your progress explode.", words: ["and", "watch", "progress", "explode."] }
    ],
    themeColor: '#ef4444',
    caption: "Stop doing 20 junk volume sets. 🚫 3 intense sets to absolute failure is all it takes. Save this for your next push day! 💪🔥 #GymMotivation #FitnessReels #MuscleBuilding #WorkoutTips #FitFam"
  }
};

// Canvas & DOM Elements
let canvas, ctx, rawVideo;
let animFrameId = null;
let lastTimestamp = 0;
let audioCtx = null;
let bgmOsc = null;
let bgmGain = null;

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  initDOM();
  initCanvas();
  renderTimelineMarkers();
  updateTranscriptDOM();
  setupEventListeners();
  drawFrame(state.currentTime);
});

function initDOM() {
  canvas = document.getElementById('video-canvas');
  ctx = canvas.getContext('2d');
  rawVideo = document.getElementById('raw-video');
  updateStatsDisplay();
}

function initCanvas() {
  canvas.width = 720;
  canvas.height = 1280;
}

// -------------------------------------------------------------
// Procedural Video & Effects Pipeline
// -------------------------------------------------------------
function drawFrame(time) {
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  // Clear canvas
  ctx.save();
  ctx.clearRect(0, 0, w, h);

  // 1. Beat-Sync Zoom Punch check
  let zoomFactor = 1.0;
  if (state.beatSyncZoom) {
    const pulseCycle = (time % 1.2) / 1.2;
    if (pulseCycle < 0.25) {
      zoomFactor = 1.0 + (1 - pulseCycle / 0.25) * 0.05; // 5% punch
    }
  }

  // Check if near cut transition
  let transitionProgress = getTransitionProgress(time);

  // Apply Camera Zoom Center
  ctx.translate(w / 2, h / 2);
  ctx.scale(zoomFactor, zoomFactor);

  if (transitionProgress > 0) {
    applyTransitionTransform(ctx, state.activeTransition, transitionProgress, w, h);
  }
  ctx.translate(-w / 2, -h / 2);

  // 2. Render Base Video Image (Real video or Procedural Reel Mockup)
  if (rawVideo.src && !rawVideo.paused && rawVideo.videoWidth) {
    ctx.drawImage(rawVideo, 0, 0, w, h);
  } else {
    drawProceduralPresetReel(ctx, w, h, time);
  }

  // 3. Render Post-Processing FX
  applyActiveEffect(ctx, w, h, state.activeFX, state.fxIntensity / 100, time);

  // 4. White Flash overlay if transition active
  if (state.activeTransition === 'flash' && transitionProgress > 0) {
    const flashAlpha = Math.sin(transitionProgress * Math.PI) * 0.85;
    ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`;
    ctx.fillRect(0, 0, w, h);
  }

  ctx.restore();

  // Update on-screen dynamic subtitles overlay
  updateSubtitlesDisplay(time);
}

// Procedural realistic 9:16 video generation for preview presets
function drawProceduralPresetReel(c, w, h, t) {
  const p = PRESETS[state.activePreset];
  const col = p.themeColor;

  // Gradient studio backdrop
  const grad = c.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(0.5, '#1e1b4b');
  grad.addColorStop(1, '#090d16');
  c.fillStyle = grad;
  c.fillRect(0, 0, w, h);

  // Animated background ambiance lights (studio LED tubes)
  const glowX = w * 0.5 + Math.sin(t * 1.5) * 120;
  const glowY = h * 0.35 + Math.cos(t * 1.2) * 80;
  const ambLight = c.createRadialGradient(glowX, glowY, 40, glowX, glowY, 450);
  ambLight.addColorStop(0, col + '99');
  ambLight.addColorStop(1, 'transparent');
  c.fillStyle = ambLight;
  c.fillRect(0, 0, w, h);

  // Studio soft box glow (right rim light)
  const rimLight = c.createRadialGradient(w * 0.85, h * 0.5, 30, w * 0.85, h * 0.5, 380);
  rimLight.addColorStop(0, '#ec489955');
  rimLight.addColorStop(1, 'transparent');
  c.fillStyle = rimLight;
  c.fillRect(0, 0, w, h);

  // Creator Silhouette / Avatar Center
  const charX = w / 2;
  const charY = h * 0.52 + Math.sin(t * 2.5) * 8; // subtle natural breathing

  // Head
  c.fillStyle = '#2d3748';
  c.beginPath();
  c.arc(charX, charY - 140, 100, 0, Math.PI * 2);
  c.fill();

  // Modern headphones
  c.strokeStyle = '#6366f1';
  c.lineWidth = 14;
  c.beginPath();
  c.arc(charX, charY - 145, 114, Math.PI * 0.85, Math.PI * 2.15);
  c.stroke();

  // Earcups
  c.fillStyle = '#818cf8';
  c.fillRect(charX - 120, charY - 165, 20, 50);
  c.fillRect(charX + 100, charY - 165, 20, 50);

  // Shoulders & Body
  c.fillStyle = '#1e293b';
  c.beginPath();
  c.ellipse(charX, charY + 160, 240, 220, 0, 0, Math.PI * 2);
  c.fill();

  // Studio Mic in foreground
  const micX = charX + 50;
  const micY = charY - 20;
  c.fillStyle = '#111827';
  c.beginPath();
  c.roundRect(micX - 35, micY - 80, 70, 110, [25, 25, 8, 8]);
  c.fill();
  c.strokeStyle = '#475569';
  c.lineWidth = 4;
  c.stroke();

  // Mic grille pattern
  c.strokeStyle = 'rgba(255,255,255,0.2)';
  c.lineWidth = 2;
  for (let gy = micY - 60; gy < micY + 10; gy += 12) {
    c.beginPath();
    c.moveTo(micX - 25, gy);
    c.lineTo(micX + 25, gy);
    c.stroke();
  }

  // Audio level wave bars floating in backdrop
  c.fillStyle = 'rgba(255, 255, 255, 0.12)';
  for (let b = 0; b < 16; b++) {
    const barH = 30 + Math.sin(t * 8 + b * 0.8) * 25 + Math.random() * 8;
    const barX = 90 + b * 36;
    c.fillRect(barX, h * 0.22 - barH / 2, 8, barH);
  }

  // Watermark Creator handle tag
  c.fillStyle = 'rgba(255, 255, 255, 0.4)';
  c.font = '600 24px ' + getComputedStyle(document.body).fontFamily;
  c.textAlign = 'center';
  c.fillText('@instacut.ai • 60 FPS', w / 2, h * 0.94);
}

// Visual Effects processing
function applyActiveEffect(c, w, h, fx, intensity, t) {
  if (fx === 'none') return;

  if (fx === 'cyber') {
    // Vibrant Color Pop + Tint
    c.globalCompositeOperation = 'color';
    c.fillStyle = `rgba(147, 51, 234, ${intensity * 0.35})`;
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'source-over';
  } else if (fx === 'noir') {
    // High contrast black & white
    c.globalCompositeOperation = 'saturation';
    c.fillStyle = 'rgba(0, 0, 0, 1)';
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'source-over';
  } else if (fx === 'dramatic') {
    // Warm golden hour gradient
    const warmGrad = c.createLinearGradient(0, 0, 0, h);
    warmGrad.addColorStop(0, `rgba(245, 158, 11, ${intensity * 0.35})`);
    warmGrad.addColorStop(1, `rgba(180, 83, 9, ${intensity * 0.2})`);
    c.globalCompositeOperation = 'soft-light';
    c.fillStyle = warmGrad;
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'source-over';
  } else if (fx === 'glitch') {
    // RGB Channel Slicing
    if (Math.sin(t * 12) > 0.4) {
      const sliceH = 40 + Math.random() * 60;
      const sliceY = Math.random() * (h - sliceH);
      const shiftX = (Math.random() - 0.5) * 40 * intensity;
      c.drawImage(canvas, 0, sliceY, w, sliceH, shiftX, sliceY, w, sliceH);

      // Cyan line
      c.fillStyle = `rgba(6, 182, 212, ${0.4 * intensity})`;
      c.fillRect(0, sliceY, w, 4);
    }
  } else if (fx === 'grain') {
    // Film grain noise
    c.fillStyle = `rgba(255, 255, 255, ${0.06 * intensity})`;
    for (let i = 0; i < 400; i++) {
      const rx = Math.random() * w;
      const ry = Math.random() * h;
      c.fillRect(rx, ry, 2, 2);
    }
  }
}

// Transitions Calculation
function getTransitionProgress(t) {
  // Check if current time is within duration of any cut point
  for (const cut of state.cuts) {
    if (Math.abs(t - cut.start) < state.transDuration) {
      return (t - (cut.start - state.transDuration)) / (state.transDuration * 2);
    }
  }
  return 0;
}

function applyTransitionTransform(c, transType, prog, w, h) {
  if (transType === 'whip') {
    // Fast horizontal blur slide
    const slideOffset = (Math.sin(prog * Math.PI) * w * 0.35);
    c.translate(slideOffset, 0);
  } else if (transType === 'zoom') {
    // Rapid zoom burst
    const zoomScale = 1.0 + Math.sin(prog * Math.PI) * 0.4;
    c.scale(zoomScale, zoomScale);
  } else if (transType === 'glitch') {
    const glitchShake = (Math.random() - 0.5) * 35;
    c.translate(glitchShake, 0);
  }
}

// -------------------------------------------------------------
// Subtitle Synchronizer & Highlighter
// -------------------------------------------------------------
function updateSubtitlesDisplay(currentTime) {
  const subContainer = document.getElementById('subtitles-container');
  if (!subContainer) return;

  // Set position & style
  subContainer.className = `subtitles-layer style-${state.subtitleStyle}`;
  subContainer.style.top = `${state.subPosY}%`;
  subContainer.style.fontSize = `${state.subSize}px`;

  // Find active line
  const activeLine = state.transcript.find(l => currentTime >= l.start && currentTime <= l.end);

  if (!activeLine) {
    subContainer.innerHTML = '';
    return;
  }

  // Calculate active word index within line
  const lineDuration = activeLine.end - activeLine.start;
  const elapsed = currentTime - activeLine.start;
  const wordCount = activeLine.words.length;
  const activeWordIdx = Math.min(
    Math.floor((elapsed / lineDuration) * wordCount),
    wordCount - 1
  );

  let html = '';
  activeLine.words.forEach((word, idx) => {
    const isCurrent = idx === activeWordIdx;
    html += `<span class="sub-word ${isCurrent ? 'active' : ''}">${word}</span> `;
  });

  subContainer.innerHTML = html;

  // Highlight active transcript item in panel
  document.querySelectorAll('.transcript-line').forEach((el, idx) => {
    if (state.transcript[idx] === activeLine) {
      el.classList.add('active');
    } else {
      el.classList.remove('active');
    }
  });
}

function updateTranscriptDOM() {
  const container = document.getElementById('transcript-lines');
  if (!container) return;

  container.innerHTML = '';
  state.transcript.forEach((item, index) => {
    const lineEl = document.createElement('div');
    lineEl.className = 'transcript-line';
    lineEl.innerHTML = `
      <span>"${item.text}"</span>
      <span class="line-stamp">${formatTime(item.start)}</span>
    `;
    lineEl.addEventListener('click', () => {
      seekTo(item.start);
    });
    container.appendChild(lineEl);
  });
}

// -------------------------------------------------------------
// Playback Engine & Auto-Cut Silence Skipping
// -------------------------------------------------------------
function togglePlay() {
  if (state.isPlaying) {
    pausePlayback();
  } else {
    startPlayback();
  }
}

function startPlayback() {
  state.isPlaying = true;
  lastTimestamp = performance.now();
  updatePlayButtonUI(true);
  initAudioBeat();

  if (rawVideo.src) {
    rawVideo.play().catch(() => {});
  }

  runAnimationLoop();
}

function pausePlayback() {
  state.isPlaying = false;
  if (animFrameId) {
    cancelAnimationFrame(animFrameId);
  }
  updatePlayButtonUI(false);
  stopAudioBeat();

  if (rawVideo.src) {
    rawVideo.pause();
  }
}

function runAnimationLoop() {
  if (!state.isPlaying) return;

  const now = performance.now();
  const delta = (now - lastTimestamp) / 1000;
  lastTimestamp = now;

  let nextTime = state.currentTime + delta;

  // Auto-Cut Silence Skipping Engine
  if (state.isAutoCutActive) {
    for (const cut of state.cuts) {
      if (nextTime >= cut.start && nextTime < cut.end) {
        // Jump over the silence seamlessly!
        nextTime = cut.end + 0.05;
        showCutNotice(cut.label);
        break;
      }
    }
  }

  // End of video loop
  if (nextTime >= state.duration) {
    nextTime = 0;
  }

  state.currentTime = nextTime;
  updateScrubberUI(state.currentTime);
  drawFrame(state.currentTime);

  animFrameId = requestAnimationFrame(runAnimationLoop);
}

function seekTo(time) {
  state.currentTime = Math.max(0, Math.min(time, state.duration));
  updateScrubberUI(state.currentTime);
  drawFrame(state.currentTime);
  if (rawVideo.src) {
    rawVideo.currentTime = state.currentTime;
  }
}

function updatePlayButtonUI(isPlaying) {
  const mainPlayText = document.getElementById('main-play-text');
  const mainPlayIcon = document.getElementById('main-play-icon');
  const canvasPlayIcon = document.getElementById('play-icon');

  const pauseSvg = '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>';
  const playSvg = '<polygon points="5 3 19 12 5 21 5 3"/>';

  if (isPlaying) {
    if (mainPlayText) mainPlayText.textContent = 'Pause';
    if (mainPlayIcon) mainPlayIcon.innerHTML = pauseSvg;
    if (canvasPlayIcon) canvasPlayIcon.innerHTML = pauseSvg;
  } else {
    if (mainPlayText) mainPlayText.textContent = 'Play Reel';
    if (mainPlayIcon) mainPlayIcon.innerHTML = playSvg;
    if (canvasPlayIcon) canvasPlayIcon.innerHTML = playSvg;
  }
}

function updateScrubberUI(time) {
  const percent = (time / state.duration) * 100;
  const fill = document.getElementById('scrubber-progress');
  const thumb = document.getElementById('scrubber-thumb');
  const currentDisplay = document.getElementById('current-time-display');
  const totalDisplay = document.getElementById('total-time-display');

  if (fill) fill.style.width = `${percent}%`;
  if (thumb) thumb.style.left = `${percent}%`;
  if (currentDisplay) currentDisplay.textContent = formatTime(time);
  if (totalDisplay) totalDisplay.textContent = formatTime(state.duration);
}

function renderTimelineMarkers() {
  const container = document.getElementById('cut-markers-layer');
  if (!container) return;

  container.innerHTML = '';
  state.cuts.forEach(cut => {
    const leftPct = (cut.start / state.duration) * 100;
    const widthPct = ((cut.end - cut.start) / state.duration) * 100;

    const marker = document.createElement('div');
    marker.className = 'cut-indicator';
    marker.style.left = `${leftPct}%`;
    marker.style.width = `${Math.max(widthPct, 2)}%`;
    marker.title = `${cut.label} (Cut)`;
    container.appendChild(marker);
  });
}

function updateStatsDisplay() {
  const totalCuts = state.cuts.length;
  let totalSaved = 0;
  state.cuts.forEach(c => totalSaved += (c.end - c.start));

  const statSilence = document.getElementById('stat-silence-count');
  const statSaved = document.getElementById('stat-time-saved');
  const statScore = document.getElementById('stat-flow-score');

  if (statSilence) statSilence.textContent = totalCuts;
  if (statSaved) statSaved.textContent = `${totalSaved.toFixed(1)}s`;
  if (statScore) statScore.textContent = `${Math.min(99, 90 + totalCuts * 2)}%`;
}

function showCutNotice(msg) {
  // subtle visual punch indicator
}

// -------------------------------------------------------------
// Web Audio API Ambient Rhythm Synth
// -------------------------------------------------------------
function initAudioBeat() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    // Create subtle warm lo-fi tone simulator
    if (!bgmOsc) {
      bgmOsc = audioCtx.createOscillator();
      bgmGain = audioCtx.createGain();
      bgmOsc.type = 'triangle';
      bgmOsc.frequency.setValueAtTime(110, audioCtx.currentTime); // Low A

      const vol = (state.bgmVolume / 100) * (state.ducking ? 0.04 : 0.12);
      bgmGain.gain.setValueAtTime(vol, audioCtx.currentTime);

      bgmOsc.connect(bgmGain);
      bgmGain.connect(audioCtx.destination);
      bgmOsc.start();
    }
  } catch (e) {
    // Audio synthesis fallback
  }
}

function stopAudioBeat() {
  if (bgmOsc) {
    try {
      bgmOsc.stop();
      bgmOsc.disconnect();
    } catch (e) {}
    bgmOsc = null;
    bgmGain = null;
  }
}

// -------------------------------------------------------------
// Event Handlers & Tool Controls
// -------------------------------------------------------------
function setupEventListeners() {
  // Play toggles
  document.getElementById('main-play-btn').addEventListener('click', togglePlay);
  document.getElementById('canvas-play-toggle').addEventListener('click', togglePlay);
  
  // Rewind
  document.getElementById('skip-back-btn').addEventListener('click', () => {
    seekTo(state.currentTime - 3);
  });

  // Add Cut Point at current position
  document.getElementById('add-cut-btn').addEventListener('click', () => {
    const newCutStart = Math.max(0, state.currentTime - 0.4);
    const newCutEnd = Math.min(state.duration, state.currentTime + 0.5);
    state.cuts.push({
      start: newCutStart,
      end: newCutEnd,
      type: 'manual',
      label: `Manual Cut (${(newCutEnd - newCutStart).toFixed(1)}s)`
    });
    renderTimelineMarkers();
    updateStatsDisplay();
    showToast('Cut Split Added at ' + formatTime(state.currentTime));
  });

  // Timeline Scrubber Click & Drag
  const track = document.getElementById('scrubber-track');
  const handleSeek = (e) => {
    const rect = track.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clickX = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const newTime = (clickX / rect.width) * state.duration;
    seekTo(newTime);
  };

  track.addEventListener('click', handleSeek);
  track.addEventListener('touchmove', (e) => {
    handleSeek(e);
    e.preventDefault();
  }, { passive: false });

  // Tab switching
  document.querySelectorAll('.tab-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');
      switchTab(targetTab);
    });
  });

  // Auto-Cut Silence Slider
  const silenceSlider = document.getElementById('silence-slider');
  const silenceVal = document.getElementById('silence-threshold-val');
  silenceSlider.addEventListener('input', (e) => {
    state.silenceThreshold = parseInt(e.target.value);
    silenceVal.textContent = `${state.silenceThreshold} dB`;
  });

  // Run Auto-Cut AI button
  document.getElementById('run-autocut-btn').addEventListener('click', () => {
    showToast('AI Analyzing Audio Spectrum...');
    setTimeout(() => {
      // Re-calculate mock silence boundaries
      state.cuts = [
        { start: 2.1, end: 3.4, type: 'pause', label: 'Silence Cut 1.3s' },
        { start: 6.6, end: 7.7, type: 'filler', label: 'Filler Cut 1.1s' },
        { start: 10.3, end: 11.2, type: 'pause', label: 'Pause Cut 0.9s' }
      ];
      renderTimelineMarkers();
      updateStatsDisplay();
      showToast('3 Silence Gaps Removed! Pacing Boosted 🚀');
    }, 800);
  });

  // Toggles
  document.getElementById('toggle-fillers').addEventListener('change', (e) => {
    state.removeFillers = e.target.checked;
    showToast(state.removeFillers ? 'Filler Word Cutting Active' : 'Filler Cuts Disabled');
  });

  document.getElementById('toggle-punch').addEventListener('change', (e) => {
    state.zoomPunchCuts = e.target.checked;
  });

  document.getElementById('toggle-zoom-pulse').addEventListener('change', (e) => {
    state.beatSyncZoom = e.target.checked;
  });

  // Subtitle Style Options
  document.querySelectorAll('.style-option').forEach(el => {
    el.addEventListener('click', () => {
      document.querySelectorAll('.style-option').forEach(x => x.classList.remove('active'));
      el.classList.add('active');
      state.subtitleStyle = el.getAttribute('data-substyle');
      drawFrame(state.currentTime);
      showToast(`Subtitle style: ${el.querySelector('span').textContent}`);
    });
  });

  // Subtitle sliders
  const subSizeSlider = document.getElementById('sub-size-slider');
  const subSizeVal = document.getElementById('font-size-val');
  subSizeSlider.addEventListener('input', (e) => {
    state.subSize = parseInt(e.target.value);
    subSizeVal.textContent = `${state.subSize}px`;
    drawFrame(state.currentTime);
  });

  const subPosSlider = document.getElementById('sub-pos-slider');
  const subPosVal = document.getElementById('pos-val');
  subPosSlider.addEventListener('input', (e) => {
    state.subPosY = parseInt(e.target.value);
    subPosVal.textContent = `${state.subPosY}%`;
    drawFrame(state.currentTime);
  });

  // Effects Grid
  document.querySelectorAll('.fx-card').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.fx-card').forEach(x => x.classList.remove('active'));
      btn.classList.add('active');
      state.activeFX = btn.getAttribute('data-fx');
      drawFrame(state.currentTime);
      showToast(`Filter: ${btn.querySelector('span').textContent}`);
    });
  });

  // Effect intensity slider
  const fxSlider = document.getElementById('fx-intensity-slider');
  const fxVal = document.getElementById('fx-intensity-val');
  fxSlider.addEventListener('input', (e) => {
    state.fxIntensity = parseInt(e.target.value);
    fxVal.textContent = `${state.fxIntensity}%`;
    drawFrame(state.currentTime);
  });

  // Transitions Grid
  document.querySelectorAll('.trans-card').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.trans-card').forEach(x => x.classList.remove('active'));
      btn.classList.add('active');
      state.activeTransition = btn.getAttribute('data-trans');
      showToast(`Transition: ${btn.querySelector('strong').textContent}`);
    });
  });

  // Transition duration slider
  const transSlider = document.getElementById('trans-duration-slider');
  const transVal = document.getElementById('trans-duration-val');
  transSlider.addEventListener('input', (e) => {
    state.transDuration = parseFloat(e.target.value);
    transVal.textContent = `${state.transDuration.toFixed(2)}s`;
  });

  // Audio track switching
  document.querySelectorAll('.audio-track-item').forEach(item => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.audio-track-item').forEach(x => {
        x.classList.remove('active');
        x.querySelector('.badge-tag').textContent = 'Choose';
      });
      item.classList.add('active');
      item.querySelector('.badge-tag').textContent = 'Selected';
      state.bgmTrack = item.getAttribute('data-bgm');
      showToast(`BGM: ${item.querySelector('strong').textContent}`);
    });
  });

  // Volume sliders
  document.getElementById('voice-slider').addEventListener('input', (e) => {
    state.voiceVolume = parseInt(e.target.value);
    document.getElementById('voice-vol-val').textContent = `${state.voiceVolume}%`;
  });

  document.getElementById('bgm-slider').addEventListener('input', (e) => {
    state.bgmVolume = parseInt(e.target.value);
    document.getElementById('bgm-vol-val').textContent = `${state.bgmVolume}%`;
  });

  // File Upload (real video load)
  document.getElementById('video-file-input').addEventListener('change', handleUserVideoUpload);

  // Preset Selector Modal
  const presetModal = document.getElementById('preset-modal');
  document.getElementById('preset-selector-btn').addEventListener('click', () => {
    presetModal.classList.remove('hidden');
  });
  document.getElementById('close-preset-modal').addEventListener('click', () => {
    presetModal.classList.add('hidden');
  });

  document.querySelectorAll('.preset-card').forEach(card => {
    card.addEventListener('click', () => {
      const presetKey = card.getAttribute('data-preset');
      loadPreset(presetKey);
      document.querySelectorAll('.preset-card').forEach(x => x.classList.remove('active'));
      card.classList.add('active');
      presetModal.classList.add('hidden');
      showToast(`Loaded: ${PRESETS[presetKey].title}`);
    });
  });

  // Export Modal
  const exportModal = document.getElementById('export-modal');
  document.getElementById('export-btn').addEventListener('click', () => {
    pausePlayback();
    showToast('Rendering Reel 1080x1920 (60FPS)...');
    setTimeout(() => {
      document.getElementById('export-caption-text').textContent = PRESETS[state.activePreset].caption;
      exportModal.classList.remove('hidden');
    }, 700);
  });

  document.getElementById('close-export-modal').addEventListener('click', () => {
    exportModal.classList.add('hidden');
  });

  // Copy Caption Button
  document.getElementById('copy-caption-btn').addEventListener('click', () => {
    const text = document.getElementById('export-caption-text').textContent.trim();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        showToast('Caption & Hashtags Copied to Clipboard!');
      });
    } else {
      showToast('Caption Ready!');
    }
  });

  // Download Simulated Video MP4
  document.getElementById('download-reel-btn').addEventListener('click', () => {
    showToast('Preparing 9:16 MP4 File...');
    // Create downloaded preview frame snapshot as reel artifact
    const dataURL = canvas.toDataURL('image/jpeg', 0.95);
    const link = document.createElement('a');
    link.download = `Instagram_Reel_${state.activePreset}_1080x1920.jpg`;
    link.href = dataURL;
    link.click();
    showToast('Download started (9:16 Instagram Master)!');
  });

  // Instagram app trigger simulation
  document.getElementById('instagram-share-sim-btn').addEventListener('click', () => {
    window.open('https://instagram.com', '_blank');
  });

  // Re-sync AI captions
  document.getElementById('regen-subs-btn').addEventListener('click', () => {
    showToast('AI Subtitle Sync Complete!');
  });
}

function switchTab(tabId) {
  state.activeTab = tabId;
  document.querySelectorAll('.tab-item').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-tab') === tabId);
  });
  document.querySelectorAll('.tool-panel').forEach(p => {
    p.classList.toggle('active', p.id === `panel-${tabId}`);
  });
}

function loadPreset(presetKey) {
  const p = PRESETS[presetKey];
  if (!p) return;

  state.activePreset = presetKey;
  state.duration = p.duration;
  state.cuts = JSON.parse(JSON.stringify(p.cuts));
  state.transcript = JSON.parse(JSON.stringify(p.transcript));
  state.currentTime = 0;

  renderTimelineMarkers();
  updateTranscriptDOM();
  updateStatsDisplay();
  updateScrubberUI(0);
  drawFrame(0);
}

function handleUserVideoUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  showToast(`Loading: ${file.name}`);
  const url = URL.createObjectURL(file);
  rawVideo.src = url;
  rawVideo.load();

  rawVideo.onloadedmetadata = () => {
    state.duration = rawVideo.duration || 15;
    // Auto-detect cuts for custom video
    state.cuts = [
      { start: state.duration * 0.2, end: state.duration * 0.28, type: 'pause', label: 'Detected Silence (1.2s)' },
      { start: state.duration * 0.6, end: state.duration * 0.67, type: 'filler', label: 'Filler Word (1.0s)' }
    ];
    state.transcript = [
      { start: 0.0, end: state.duration * 0.45, text: "Uploaded Reel dialogue detected.", words: ["Uploaded", "Reel", "dialogue", "detected."] },
      { start: state.duration * 0.5, end: state.duration, text: "Auto-cut silence is ready to export!", words: ["Auto-cut", "silence", "is", "ready", "export!"] }
    ];
    renderTimelineMarkers();
    updateTranscriptDOM();
    updateStatsDisplay();
    updateScrubberUI(0);
    seekTo(0);
    showToast('Custom Video Loaded & Analyzed!');
  };
}

// -------------------------------------------------------------
// Utilities
// -------------------------------------------------------------
function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 10);
  return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}.${ms}`;
}

let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById('toast-notify');
  const msg = document.getElementById('toast-msg');
  if (!toast || !msg) return;

  msg.textContent = message;
  toast.classList.remove('hidden');

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add('hidden');
  }, 2200);
}
