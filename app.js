/* =====================================================================
   Interactive FPS & Refresh Rate Explorable
   Pure HTML5 Canvas + Vanilla JavaScript (zero external dependencies)
   ===================================================================== */

// Helper: keep an object moving back and forth cleanly across a width
function pingPong(distance, span) {
  const period = span * 2;
  const mod = ((distance % period) + period) % period;
  return mod <= span ? mod : period - mod;
}

// =====================================================================
// EXPERIMENT 1: THE FLIPBOOK ILLUSION (Persistence of Vision)
// =====================================================================
const flipCanvas = document.getElementById("flipbookCanvas");
const flipCtx = flipCanvas.getContext("2d");
const flipSlider = document.getElementById("flipbookFpsSlider");
const flipFpsLabel = document.getElementById("flipbookFpsLabel");
const flipMsLabel = document.getElementById("flipbookMsLabel");
const flipInsight = document.getElementById("flipbookInsight");

let flipFps = 6;
let flipDisplayAngle = 0;
let flipLastUpdate = 0;
let flipFramesDrawn = 0;

function updateFlipbookText(fps) {
  const ms = (1000 / fps).toFixed(1);
  flipFpsLabel.textContent = `${fps} FPS`;
  flipMsLabel.textContent = `${ms} ms`;

  if (fps <= 8) {
    flipInsight.innerHTML = `At <strong>${fps} FPS</strong>, your brain easily spots every single snapshot like a slow flipbook.`;
  } else if (fps <= 18) {
    flipInsight.innerHTML = `At <strong>${fps} FPS</strong>, motion begins to connect — classic hand-drawn anime often runs around 12 FPS ("on twos").`;
  } else if (fps <= 32) {
    flipInsight.innerHTML = `At <strong>${fps} FPS</strong>, your brain accepts it as smooth cinema — Hollywood movies shoot at 24 FPS with natural lens blur.`;
  } else if (fps <= 75) {
    flipInsight.innerHTML = `At <strong>${fps} FPS</strong>, fast motion feels responsive and clean — the classic standard for smooth console and PC games.`;
  } else {
    flipInsight.innerHTML = `At <strong>${fps} FPS</strong>, individual jumps almost vanish — flagship phones use 120Hz so scrolling feels physically glued to your finger.`;
  }
}

flipSlider.addEventListener("input", () => {
  flipFps = Number(flipSlider.value);
  updateFlipbookText(flipFps);
});

document.querySelectorAll("[data-flip]").forEach((btn) => {
  btn.addEventListener("click", () => {
    flipFps = Number(btn.dataset.flip);
    flipSlider.value = flipFps;
    updateFlipbookText(flipFps);
  });
});

function drawFlipbook(now) {
  const interval = 1000 / flipFps;
  if (now - flipLastUpdate >= interval) {
    // Advance angle based on real elapsed time so rotation speed stays constant
    const dt = flipLastUpdate === 0 ? 0.016 : (now - flipLastUpdate) / 1000;
    flipDisplayAngle += dt * 3.1;
    flipLastUpdate = now;
    flipFramesDrawn++;
  }

  const w = flipCanvas.width;
  const h = flipCanvas.height;
  flipCtx.clearRect(0, 0, w, h);

  // Background grid
  flipCtx.strokeStyle = "rgba(148,163,184,0.08)";
  flipCtx.lineWidth = 1;
  for (let x = 0; x < w; x += 38) {
    flipCtx.beginPath();
    flipCtx.moveTo(x, 0);
    flipCtx.lineTo(x, h);
    flipCtx.stroke();
  }

  // Left: spinning radar wheel
  const cx = 190;
  const cy = h / 2;
  const r = 64;

  flipCtx.strokeStyle = "#334155";
  flipCtx.lineWidth = 4;
  flipCtx.beginPath();
  flipCtx.arc(cx, cy, r, 0, Math.PI * 2);
  flipCtx.stroke();

  const spokes = 4;
  for (let i = 0; i < spokes; i++) {
    const a = flipDisplayAngle + (i * Math.PI * 2) / spokes;
    flipCtx.strokeStyle = i === 0 ? "#f43f5e" : "#38bdf8";
    flipCtx.lineWidth = i === 0 ? 6 : 4;
    flipCtx.beginPath();
    flipCtx.moveTo(cx, cy);
    flipCtx.lineTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6));
    flipCtx.stroke();
  }

  flipCtx.fillStyle = "#eef3ff";
  flipCtx.beginPath();
  flipCtx.arc(cx, cy, 7, 0, Math.PI * 2);
  flipCtx.fill();

  // Right: orbiting dot traveling along a horizontal track
  const trackStart = 340;
  const trackWidth = 370;
  const dotX = trackStart + pingPong(flipDisplayAngle * 95, trackWidth);
  const dotY = cy;

  flipCtx.strokeStyle = "#263354";
  flipCtx.lineWidth = 4;
  flipCtx.beginPath();
  flipCtx.moveTo(trackStart, dotY);
  flipCtx.lineTo(trackStart + trackWidth, dotY);
  flipCtx.stroke();

  flipCtx.fillStyle = "#34d399";
  flipCtx.beginPath();
  flipCtx.arc(dotX, dotY, 18, 0, Math.PI * 2);
  flipCtx.fill();

  // Text captions
  flipCtx.fillStyle = "#9eb0d6";
  flipCtx.font = "600 13px system-ui, sans-serif";
  flipCtx.fillText(`Frames shown: ${flipFramesDrawn}`, trackStart, 36);
  flipCtx.fillText(`Target: ${flipFps} FPS`, 30, 36);
}

// =====================================================================
// EXPERIMENT 2: 30 FPS vs 60 FPS vs 120 FPS SIDE-BY-SIDE RACE
// =====================================================================
const raceCanvas = document.getElementById("raceCanvas");
const raceCtx = raceCanvas.getContext("2d");
const raceSpeedSlider = document.getElementById("raceSpeedSlider");
const raceSpeedLabel = document.getElementById("raceSpeedLabel");
const racePauseBtn = document.getElementById("racePauseBtn");
const raceTrailsBtn = document.getElementById("raceTrailsBtn");

let raceSpeed = 1.0;
let racePaused = false;
let raceShowTrails = true;
let raceClock = 0;

const raceLanes = [
  { label: "30 FPS (Console Film)", fps: 30, color: "#fbbf24", y: 58, lastUpdate: -1, x: 70, trail: [] },
  { label: "60 FPS (Standard)", fps: 60, color: "#38bdf8", y: 138, lastUpdate: -1, x: 70, trail: [] },
  { label: "120 FPS (Flagship Phone)", fps: 120, color: "#34d399", y: 218, lastUpdate: -1, x: 70, trail: [] },
];

raceSpeedSlider.addEventListener("input", () => {
  raceSpeed = Number(raceSpeedSlider.value);
  raceSpeedLabel.textContent = `${raceSpeed.toFixed(2)}x`;
});

racePauseBtn.addEventListener("click", () => {
  racePaused = !racePaused;
  racePauseBtn.textContent = racePaused ? "Resume" : "Freeze Frame";
});

raceTrailsBtn.addEventListener("click", () => {
  raceShowTrails = !raceShowTrails;
  raceTrailsBtn.textContent = `Ghost Trails: ${raceShowTrails ? "ON" : "OFF"}`;
});

function drawRace(dt) {
  if (!racePaused) {
    raceClock += dt * raceSpeed;
  }

  const w = raceCanvas.width;
  const h = raceCanvas.height;
  const padLeft = 40;
  const padRight = 40;
  const span = w - padLeft - padRight;

  raceCtx.clearRect(0, 0, w, h);

  raceLanes.forEach((lane) => {
    const step = 1 / lane.fps;
    if (!racePaused && raceClock - lane.lastUpdate >= step) {
      // Snap to the discrete frame time so 30/60/120 look truly distinct
      lane.lastUpdate = Math.floor(raceClock / step) * step;
      lane.x = padLeft + pingPong(lane.lastUpdate * 340, span);
      lane.trail.push(lane.x);
      if (lane.trail.length > 7) lane.trail.shift();
    }

    // Lane divider line
    raceCtx.strokeStyle = "#1e2948";
    raceCtx.lineWidth = 2;
    raceCtx.beginPath();
    raceCtx.moveTo(padLeft, lane.y);
    raceCtx.lineTo(w - padRight, lane.y);
    raceCtx.stroke();

    // Label
    raceCtx.fillStyle = "#c8d5f5";
    raceCtx.font = "700 13px system-ui, sans-serif";
    raceCtx.fillText(lane.label, padLeft, lane.y - 24);

    // Ghost trail showing pixel jump spacing between frames
    if (raceShowTrails) {
      lane.trail.forEach((tx, idx) => {
        const alpha = ((idx + 1) / lane.trail.length) * 0.25;
        raceCtx.globalAlpha = alpha;
        raceCtx.fillStyle = lane.color;
        raceCtx.beginPath();
        raceCtx.arc(tx, lane.y, 16, 0, Math.PI * 2);
        raceCtx.fill();
      });
      raceCtx.globalAlpha = 1;
    }

    // Active ball
    raceCtx.fillStyle = lane.color;
    raceCtx.beginPath();
    raceCtx.arc(lane.x, lane.y, 17, 0, Math.PI * 2);
    raceCtx.fill();
  });
}

// =====================================================================
// EXPERIMENT 3: FRAME PACING (Steady 30 vs Stuttery 60)
// =====================================================================
const pacingCanvas = document.getElementById("pacingCanvas");
const pacingCtx = pacingCanvas.getContext("2d");
const pacingJitterBtn = document.getElementById("pacingJitterBtn");
const pacingSpikeBtn = document.getElementById("pacingSpikeBtn");
const phonePacingStat = document.getElementById("phonePacingStat");

let pacingJitter = true;
let spikeRemaining = 0;
let pacingTime = 0;
let consoleNext = 0;
let consolePos = 40;
let phoneNext = 0;
let phonePos = 40;
const frameHistory = [];

pacingJitterBtn.addEventListener("click", () => {
  pacingJitter = !pacingJitter;
  pacingJitterBtn.textContent = `Phone Stutter: ${pacingJitter ? "ON" : "OFF"}`;
  phonePacingStat.textContent = pacingJitter ? "16.7 – 48 ms uneven" : "16.7 ms silky steady";
});

pacingSpikeBtn.addEventListener("click", () => {
  spikeRemaining = 0.28; // Freeze phone lane for ~280ms to mimic thermal throttle / GC spike
  phonePacingStat.textContent = "SPIKE! (~280 ms hitch)";
  setTimeout(() => {
    phonePacingStat.textContent = pacingJitter ? "16.7 – 48 ms uneven" : "16.7 ms silky steady";
  }, 900);
});

function drawPacing(dt) {
  pacingTime += dt;
  const w = pacingCanvas.width;
  const h = pacingCanvas.height;
  const span = w - 80;

  // Top lane: Locked 30 FPS (always 33.3ms intervals)
  if (pacingTime >= consoleNext) {
    consoleNext = pacingTime + 0.0333;
    consolePos = 40 + pingPong(pacingTime * 290, span);
  }

  // Bottom lane: Phone 60 FPS with optional jitter / thermal spike
  if (spikeRemaining > 0) {
    spikeRemaining -= dt;
  } else if (pacingTime >= phoneNext) {
    const jitterMs = pacingJitter ? (Math.random() < 0.28 ? 0.048 : 0.0167) : 0.0167;
    phoneNext = pacingTime + jitterMs;
    phonePos = 40 + pingPong(pacingTime * 290, span);
    frameHistory.push(jitterMs * 1000);
    if (frameHistory.length > 55) frameHistory.shift();
  }

  pacingCtx.clearRect(0, 0, w, h);

  // Top lane track
  pacingCtx.fillStyle = "#c8d5f5";
  pacingCtx.font = "700 13px system-ui, sans-serif";
  pacingCtx.fillText("Console — Locked 30 FPS (even 33.3 ms beats)", 40, 34);
  pacingCtx.strokeStyle = "#1f2a49";
  pacingCtx.lineWidth = 3;
  pacingCtx.beginPath();
  pacingCtx.moveTo(40, 62);
  pacingCtx.lineTo(w - 40, 62);
  pacingCtx.stroke();
  pacingCtx.fillStyle = "#34d399";
  pacingCtx.beginPath();
  pacingCtx.arc(consolePos, 62, 16, 0, Math.PI * 2);
  pacingCtx.fill();

  // Bottom lane track
  pacingCtx.fillStyle = "#c8d5f5";
  pacingCtx.fillText(
    pacingJitter ? "Phone — Unlocked 60 FPS (uneven frame pacing / stutter)" : "Phone — Locked 60 FPS (smooth)",
    40,
    114
  );
  pacingCtx.strokeStyle = "#1f2a49";
  pacingCtx.beginPath();
  pacingCtx.moveTo(40, 142);
  pacingCtx.lineTo(w - 40, 142);
  pacingCtx.stroke();
  pacingCtx.fillStyle = pacingJitter ? "#f43f5e" : "#38bdf8";
  pacingCtx.beginPath();
  pacingCtx.arc(phonePos, 142, 16, 0, Math.PI * 2);
  pacingCtx.fill();

  // Frame-time bar chart at bottom
  const barBaseY = h - 18;
  pacingCtx.fillStyle = "#9eb0d6";
  pacingCtx.font = "600 11px system-ui, sans-serif";
  pacingCtx.fillText("Live Phone Frame-Time Graph (tall bars = visible stutter):", 40, h - 56);

  frameHistory.forEach((ms, i) => {
    const barH = Math.min(34, (ms / 50) * 32);
    pacingCtx.fillStyle = ms > 25 ? "#f43f5e" : "#38bdf8";
    pacingCtx.fillRect(40 + i * 12.2, barBaseY - barH, 9, barH);
  });
}

// =====================================================================
// EXPERIMENT 4: MOTION BLUR vs CRISP OLED
// =====================================================================
const blurCanvas = document.getElementById("blurCanvas");
const blurCtx = blurCanvas.getContext("2d");
const blurSlider = document.getElementById("blurSlider");
const blurStrengthLabel = document.getElementById("blurStrengthLabel");
const blurInsight = document.getElementById("blurInsight");
const blurFps30Btn = document.getElementById("blurFps30Btn");
const blurFps60Btn = document.getElementById("blurFps60Btn");

let blurPercent = 0;
let blurFps = 60;
let blurTime = 0;
let blurLastSnap = -1;
let blurX = 60;

blurSlider.addEventListener("input", () => {
  blurPercent = Number(blurSlider.value);
  blurStrengthLabel.textContent = blurPercent === 0 ? "0% (Crisp OLED)" : `${blurPercent}% Blur`;
  blurInsight.innerHTML =
    blurPercent < 20
      ? "At low blur, each frame is razor-sharp — fast motion can look juddery on 30 FPS close-up screens."
      : blurPercent < 75
      ? `At <strong>${blurPercent}% motion blur</strong>, frames blend smoothly like a camera shutter — this is how 30 FPS console games look cinematic!`
      : "Too much blur makes everything look smeared and harder to read in fast competitive games.";
});

blurFps30Btn.addEventListener("click", () => {
  blurFps = 30;
  blurFps30Btn.classList.add("active");
  blurFps60Btn.classList.remove("active");
});

blurFps60Btn.addEventListener("click", () => {
  blurFps = 60;
  blurFps60Btn.classList.add("active");
  blurFps30Btn.classList.remove("active");
});

function drawBlur(dt) {
  blurTime += dt;
  const step = 1 / blurFps;
  if (blurTime - blurLastSnap >= step) {
    blurLastSnap = Math.floor(blurTime / step) * step;
    blurX = 60 + pingPong(blurLastSnap * 390, blurCanvas.width - 120);
  }

  const w = blurCanvas.width;
  const h = blurCanvas.height;
  // Trailing fade controls simulated motion blur
  const fadeAlpha = blurPercent === 0 ? 1 : Math.max(0.14, 1 - blurPercent * 0.0085);
  blurCtx.fillStyle = `rgba(7, 11, 23, ${fadeAlpha})`;
  blurCtx.fillRect(0, 0, w, h);

  // Moving crisp card representing game camera panning
  const boxW = 68;
  const boxH = 88;
  const boxY = h / 2 - boxH / 2;

  blurCtx.fillStyle = "#a78bfa";
  blurCtx.fillRect(blurX - boxW / 2, boxY, boxW, boxH);
  blurCtx.fillStyle = "#eef3ff";
  blurCtx.font = "800 18px system-ui, sans-serif";
  blurCtx.fillText("60", blurX - 11, h / 2 + 6);
  if (blurFps === 30) {
    blurCtx.fillStyle = "#fbbf24";
    blurCtx.fillRect(blurX - boxW / 2, boxY, boxW, boxH);
    blurCtx.fillStyle = "#0b1020";
    blurCtx.fillText("30", blurX - 11, h / 2 + 6);
  }
}

// =====================================================================
// EXPERIMENT 5: TOUCH & INPUT LATENCY PLAYGROUND
// =====================================================================
const latCanvas = document.getElementById("latencyCanvas");
const latCtx = latCanvas.getContext("2d");
const latencyInsight = document.getElementById("latencyInsight");

let extraLatencyMs = 0;
let pointer = { x: latCanvas.width / 2, y: latCanvas.height / 2, active: false };
const pointerQueue = [];

document.querySelectorAll("[data-lat]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-lat]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    extraLatencyMs = Number(btn.dataset.lat);
    pointerQueue.length = 0;

    if (extraLatencyMs === 0) {
      latencyInsight.innerHTML = "<strong>120Hz feel:</strong> The glowing dot stays glued right inside your finger/cursor ring.";
    } else if (extraLatencyMs < 80) {
      latencyInsight.innerHTML = `<strong>${extraLatencyMs} ms lag:</strong> You can already feel the dot chasing behind your hand — very obvious on touchscreens!`;
    } else {
      latencyInsight.innerHTML = `<strong>${extraLatencyMs} ms lag:</strong> Heavy rubber-band delay! This feels terrible when touching glass directly, though controllers mask it better.`;
    }
  });
});

function updatePointer(event) {
  const rect = latCanvas.getBoundingClientRect();
  const scaleX = latCanvas.width / rect.width;
  const scaleY = latCanvas.height / rect.height;
  const clientX = event.touches ? event.touches[0].clientX : event.clientX;
  const clientY = event.touches ? event.touches[0].clientY : event.clientY;
  pointer.x = (clientX - rect.left) * scaleX;
  pointer.y = (clientY - rect.top) * scaleY;
  pointer.active = true;
}

latCanvas.addEventListener("pointermove", updatePointer);
latCanvas.addEventListener("pointerdown", updatePointer);
latCanvas.addEventListener("touchmove", (e) => {
  e.preventDefault();
  updatePointer(e);
}, { passive: false });

function drawLatency(now) {
  pointerQueue.push({ t: now, x: pointer.x, y: pointer.y });

  // Find the position from `extraLatencyMs` ago
  let delayed = pointer;
  while (pointerQueue.length > 1 && now - pointerQueue[0].t >= extraLatencyMs) {
    delayed = pointerQueue.shift();
  }

  const w = latCanvas.width;
  const h = latCanvas.height;
  latCtx.clearRect(0, 0, w, h);

  // Subtle helper text when idle
  latCtx.fillStyle = "#4d618f";
  latCtx.font = "600 13px system-ui, sans-serif";
  latCtx.fillText("Drag your finger or mouse quickly in circles here!", 24, 30);

  // Line showing visible gap between hand and rendered pixel
  latCtx.strokeStyle = "rgba(244, 63, 94, 0.55)";
  latCtx.lineWidth = 2;
  latCtx.beginPath();
  latCtx.moveTo(pointer.x, pointer.y);
  latCtx.lineTo(delayed.x, delayed.y);
  latCtx.stroke();

  // Delayed rendered dot (what the screen actually draws)
  latCtx.fillStyle = extraLatencyMs === 0 ? "#34d399" : extraLatencyMs < 80 ? "#fbbf24" : "#f43f5e";
  latCtx.beginPath();
  latCtx.arc(delayed.x, delayed.y, 16, 0, Math.PI * 2);
  latCtx.fill();

  // Real finger / cursor ring
  latCtx.strokeStyle = "#eef3ff";
  latCtx.lineWidth = 2.5;
  latCtx.beginPath();
  latCtx.arc(pointer.x, pointer.y, 22, 0, Math.PI * 2);
  latCtx.stroke();
}

// =====================================================================
// MAIN ANIMATION LOOP
// =====================================================================
let lastFrameTime = performance.now();
function tick(now) {
  const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
  lastFrameTime = now;

  drawFlipbook(now);
  drawRace(dt);
  drawPacing(dt);
  drawBlur(dt);
  drawLatency(now);

  requestAnimationFrame(tick);
}

updateFlipbookText(flipFps);
requestAnimationFrame(tick);
