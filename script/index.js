// Asset Preloader
let loadedAssets = 0;
const totalAssets = 2; // 1 image + 1 audio

function updateProgress() {
  loadedAssets++;
  const progress = (loadedAssets / totalAssets) * 100;
  const bar = document.getElementById("loadingProgress");
  const txt = document.getElementById("loadingText");
  if (bar) bar.style.width = progress + "%";
  if (txt) txt.textContent = `Загрузка... ${Math.round(progress)}%`;

  if (loadedAssets === totalAssets) {
    setTimeout(() => {
      const preloader = document.getElementById("preloader");
      const overlay = document.getElementById("cardOverlay");
      if (preloader) preloader.classList.add("loaded");
      if (overlay) overlay.classList.add("visible");
    }, 500);
  }
}

// Preload image
const img = new Image();
img.onload = updateProgress;
img.onerror = updateProgress;
img.src = "./img/sia.jpg";

// Preload audio
const audio = document.getElementById("bgMusic");
if (audio) {
  audio.addEventListener("canplaythrough", updateProgress, { once: true });
  audio.addEventListener("error", updateProgress, { once: true });
  audio.load();
} else {
  updateProgress();
}

// Main variables
const card = document.getElementById("birthdayCard");
const cardOverlay = document.getElementById("cardOverlay");
const openBtn = document.getElementById("openBtn");
const timelineContainer = document.getElementById("timelineContainer");
const musicControl = document.getElementById("musicControl");
const musicIcon = document.getElementById("musicIcon");
const bgMusic = audio;
const blowInstruction = document.getElementById("blowInstruction");
const blownMessage = document.getElementById("blownMessage");
const cakeElement = document.getElementById("cake");
const finalSection = document.getElementById("finalSection");

let musicPlaying = false;
let candlesBlown = false;
let candles = [];
let audioContext, analyser, microphone;
let micStream = null;
let isListening = false;
let tl = null;
let instructionClickHandler = null;
let cakeClickHandler = null;
let goToVideoTimer = null;
let videoShown = false;
let balloonInterval = null;
let confettiInterval = null;
let fireworkInterval = null;

// Card flip animation
if (card) {
  card.addEventListener("click", function () {
    if (!card.classList.contains("opened")) {
      card.classList.add("opened");
    }
  });
}

// Open button - start the experience
if (openBtn) {
  openBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    if (cardOverlay) cardOverlay.classList.add("hidden");

    setTimeout(() => {
      if (timelineContainer) timelineContainer.classList.add("active");
      if (musicControl) musicControl.style.display = "flex";

      if (bgMusic) {
        bgMusic.volume = 1;
        bgMusic.currentTime = 0;
        bgMusic
          .play()
          .then(() => {
            musicPlaying = true;
            if (musicIcon) musicIcon.textContent = "🔊";
          })
          .catch(() => {});
      }

      startBalloons();
      startConfetti();
      startFireworks();
      animationTimeline();
    }, 800);
  });
}

// Music control
if (musicControl) {
  musicControl.addEventListener("click", function () {
    if (!bgMusic) return;
    if (musicPlaying) {
      bgMusic.pause();
      if (musicIcon) musicIcon.textContent = "🔇";
      musicPlaying = false;
    } else {
      bgMusic.volume = 1;
      bgMusic.play();
      if (musicIcon) musicIcon.textContent = "🔊";
      musicPlaying = true;
    }
  });
}

function stopBackgroundEffects() {
  clearInterval(balloonInterval);
  clearInterval(confettiInterval);
  clearInterval(fireworkInterval);
  balloonInterval = null;
  confettiInterval = null;
  fireworkInterval = null;
}

function clearBlowListeners() {
  if (instructionClickHandler && blowInstruction) {
    blowInstruction.removeEventListener("click", instructionClickHandler);
    instructionClickHandler = null;
  }
  if (cakeClickHandler && cakeElement) {
    cakeElement.removeEventListener("click", cakeClickHandler);
    cakeClickHandler = null;
  }
}

function clearCandles() {
  candles.forEach((c) => c.remove());
  candles = [];
}

function createCandles() {
  if (!cakeElement) return;
  clearCandles();
  const positions = [
    { left: 80, top: -20 },
    { left: 125, top: -20 },
    { left: 170, top: -20 },
  ];

  positions.forEach((pos) => {
    const candle = document.createElement("div");
    candle.className = "candle";
    candle.style.left = pos.left + "px";
    candle.style.top = pos.top + "px";

    const flame = document.createElement("div");
    flame.className = "flame";
    candle.appendChild(flame);

    cakeElement.appendChild(candle);
    candles.push(candle);
  });
}

function revealFinalSection() {
  if (videoShown) return;
  videoShown = true;

  if (tl) {
    tl.pause();
  }

  const cakeSec = document.querySelector(".section-cake");
  const nineSec =
    document.getElementById("finalSection") ||
    document.querySelector(".section-nine");

  if (cakeSec) {
    if (typeof gsap !== "undefined") gsap.killTweensOf(cakeSec);
    cakeSec.style.setProperty("display", "none", "important");
    cakeSec.style.setProperty("opacity", "0", "important");
    cakeSec.style.setProperty("visibility", "hidden", "important");
    cakeSec.style.setProperty("pointer-events", "none", "important");
  }

  if (nineSec) {
    if (typeof gsap !== "undefined") {
      gsap.killTweensOf(nineSec);
      gsap.killTweensOf(".section-nine p");
    }
    nineSec.classList.add("is-visible");
    nineSec.style.setProperty("display", "block", "important");
    nineSec.style.setProperty("visibility", "visible", "important");
    nineSec.style.setProperty("opacity", "1", "important");
    nineSec.style.setProperty("pointer-events", "auto", "important");
    nineSec.style.setProperty("z-index", "60", "important");

    nineSec.querySelectorAll("p, div, iframe, button").forEach((el) => {
      el.style.setProperty("opacity", "1", "important");
      el.style.setProperty("visibility", "visible", "important");
    });
  }
}

function animationTimeline() {
  if (typeof gsap === "undefined") {
    revealFinalSection();
    return;
  }

  const textBoxChars = document.querySelector(".hbd-chatbox");
  const hbd = document.querySelector(".wish-hbd");

  if (textBoxChars && !textBoxChars.dataset.wrapped) {
    textBoxChars.innerHTML = `<span>${textBoxChars.innerHTML
      .split("")
      .join("</span><span>")}</span>`;
    textBoxChars.dataset.wrapped = "true";
  }

  if (hbd && !hbd.dataset.wrapped) {
    hbd.innerHTML = `<span>${hbd.innerHTML
      .split("")
      .join("</span><span>")}</span>`;
    hbd.dataset.wrapped = "true";
  }

  const ideaTextTrans = {
    opacity: 0,
    y: -20,
    rotationX: 5,
    skewX: "15deg",
  };

  const ideaTextTransLeave = {
    opacity: 0,
    y: 20,
    rotationY: 5,
    skewX: "-15deg",
  };

  tl = gsap.timeline();

  tl.to(".timeline-container", 0.6, { visibility: "visible" })
    .from(".section-one", 0.7, { opacity: 0, y: 10 })
    .from(".section-two", 0.4, { opacity: 0, y: 10 })
    .to(".section-one", 0.7, { opacity: 0, y: 10 }, "+=3")
    .to(".section-two", 0.7, { opacity: 0, y: 10 }, "-=1")
    .from(".section-three", 0.7, { opacity: 0, y: 10 })
    .to(".section-three", 0.7, { opacity: 0, y: 10 }, "+=2.5")
    .from(".section-four", 0.7, { scale: 0.2, opacity: 0 })
    .from(".fake-btn", 0.3, { scale: 1, opacity: 1 })
    .staggerTo(".hbd-chatbox span", 1.5, { visibility: "visible" }, 0.05)
    .to(
      ".fake-btn",
      0.1,
      {
        background: "linear-gradient(135deg, #FFD54F 0%, #FF4DA6 100%)",
        scale: 0.95,
        y: 2,
        boxShadow: "0 2px 5px rgba(255, 77, 166, 0.4)",
        ease: "power2.inOut",
      },
      "+=3.5"
    )
    .to(
      ".fake-btn",
      0.2,
      {
        scale: 1,
        y: 0,
        boxShadow: "0 5px 15px rgba(255, 77, 166, 0.4)",
        ease: "back.out(1.7)",
      },
      "+=0.1"
    )
    .to(".section-four", 0.5, { scale: 0.2, opacity: 0, y: -150 }, "+=1")
    .from(".idea-1", 0.7, ideaTextTrans)
    .to(".idea-1", 0.7, ideaTextTransLeave, "+=2")
    .from(".idea-2", 0.7, ideaTextTrans)
    .to(".idea-2", 0.7, ideaTextTransLeave, "+=2")
    .from(".idea-3", 0.7, ideaTextTrans)
    .to(".idea-3 strong", 0.5, {
      scale: 1.2,
      x: 10,
      boxShadow: "0 10px 30px rgba(255, 77, 166, 0.5)",
    })
    .to(".idea-3", 0.7, ideaTextTransLeave, "+=2")
    .from(".idea-4", 0.7, ideaTextTrans)
    .to(".idea-4", 0.7, ideaTextTransLeave, "+=2")
    .from(
      ".idea-5",
      0.7,
      {
        rotationX: 15,
        rotationZ: -10,
        skewY: "-5deg",
        y: 50,
        z: 10,
        opacity: 0,
      },
      "+=1"
    )
    .to(".idea-5", 0.7, { scale: 0.2, opacity: 0 }, "+=2")
    .staggerFrom(
      ".idea-6 span",
      0.8,
      {
        scale: 3,
        opacity: 0,
        rotation: 15,
      },
      0.2
    )
    .staggerTo(
      ".idea-6 span",
      0.8,
      {
        scale: 3,
        opacity: 0,
        rotation: -15,
      },
      0.2,
      "+=1.5"
    )
    .from(".section-six .profile-picture", 0.5, {
      scale: 3.5,
      opacity: 0,
      x: 25,
      y: -25,
      rotationZ: -45,
    })
    .from(".hat", 0.5, {
      x: -100,
      y: 350,
      rotation: -180,
      opacity: 0,
    })
    .staggerFrom(
      ".wish-hbd span",
      0.7,
      {
        opacity: 0,
        y: -50,
        rotation: 150,
        skewX: "30deg",
      },
      0.1
    )
    .staggerFromTo(
      ".wish-hbd span",
      0.7,
      {
        scale: 1.4,
        rotationY: 150,
      },
      {
        scale: 1,
        rotationY: 0,
        color: "#FF4DA6",
      },
      0.1,
      "party"
    )
    .from(
      ".wish h5",
      0.5,
      {
        opacity: 0,
        y: 10,
        skewX: "-15deg",
      },
      "party"
    )
    .to(".section-six", 0.5, { opacity: 0, y: 30 }, "+=2")
    .from(".section-cake", 0.7, { opacity: 0, scale: 0.5 })
    .add(() => {
      createCandles();
      startMicrophoneDetection();
    });

  const replayEl = document.getElementById("replay");
  if (replayEl && !replayEl.dataset.bound) {
    replayEl.dataset.bound = "true";
    replayEl.addEventListener("click", () => {
      clearTimeout(goToVideoTimer);
      clearBlowListeners();
      stopMicrophoneDetection();
      stopBackgroundEffects();
      candlesBlown = false;
      videoShown = false;
      clearCandles();

      if (blowInstruction) {
        blowInstruction.style.display = "block";
        blowInstruction.textContent = "🌬️ Подуй в микрофон, чтобы задуть свечи! 🌬️";
      }
      if (blownMessage) {
        blownMessage.classList.remove("show");
        blownMessage.style.opacity = "";
        blownMessage.style.visibility = "";
      }

      const nineSec =
        document.getElementById("finalSection") ||
        document.querySelector(".section-nine");
      if (nineSec) {
        nineSec.classList.remove("is-visible");
        nineSec.style.removeProperty("display");
        nineSec.style.setProperty("opacity", "0", "important");
        nineSec.style.setProperty("visibility", "hidden", "important");
        nineSec.style.setProperty("pointer-events", "none", "important");
      }

      const cakeSec = document.querySelector(".section-cake");
      if (cakeSec) {
        cakeSec.style.removeProperty("display");
        cakeSec.style.setProperty("opacity", "1", "important");
        cakeSec.style.setProperty("visibility", "visible", "important");
        cakeSec.style.setProperty("pointer-events", "auto", "important");
      }

      gsap.set(".hbd-chatbox span", { visibility: "hidden" });
      gsap.set(".section-four", { clearProps: "transform,opacity" });

      if (bgMusic) {
        bgMusic.volume = 1;
        bgMusic.currentTime = 0;
        bgMusic
          .play()
          .then(() => {
            musicPlaying = true;
            if (musicIcon) musicIcon.textContent = "🔊";
          })
          .catch(() => {});
      }

      startBalloons();
      startConfetti();
      startFireworks();
      tl.restart(true);
    });
  }
}

function stopMicrophoneDetection() {
  if (micStream) {
    micStream.getTracks().forEach((track) => track.stop());
    micStream = null;
  }
  if (audioContext) {
    audioContext.close().catch(() => {});
    audioContext = null;
  }
  isListening = false;
}

async function checkMicrophonePermission() {
  try {
    const permissions = await navigator.permissions.query({
      name: "microphone",
    });
    return permissions.state === "granted";
  } catch (err) {
    return false;
  }
}

function bindManualBlow() {
  if (!blowInstruction || !cakeElement) return;
  clearBlowListeners();
  blowInstruction.textContent =
    "💡 Нажми сюда или на торт, чтобы задуть свечи! 💡";
  blowInstruction.style.cursor = "pointer";
  blowInstruction.style.pointerEvents = "auto";
  blowInstruction.style.animation = "pulse 2s infinite";
  cakeElement.style.cursor = "pointer";

  const handleManual = (e) => {
    if (e) e.stopPropagation();
    if (candlesBlown) return;
    clearBlowListeners();
    blowCandles();
  };

  instructionClickHandler = handleManual;
  cakeClickHandler = handleManual;

  blowInstruction.addEventListener("click", instructionClickHandler);
  cakeElement.addEventListener("click", cakeClickHandler);
}

async function startMicrophoneDetection() {
  if (candlesBlown || isListening) return;

  const isSecureContext =
    window.isSecureContext ||
    location.hostname === "localhost" ||
    location.hostname === "127.0.0.1";

  if (
    !isSecureContext ||
    !navigator.mediaDevices ||
    !navigator.mediaDevices.getUserMedia
  ) {
    bindManualBlow();
    return;
  }

  const hasPermission = await checkMicrophonePermission();

  if (hasPermission) {
    requestMicPermission();
  } else {
    pauseExperience();
    showPermissionRequest();
  }
}

function pauseExperience() {
  if (tl && !tl.paused()) {
    tl.pause();
  }
  if (musicPlaying && bgMusic) {
    bgMusic.pause();
    if (musicIcon) musicIcon.textContent = "🔇";
  }
}

function resumeExperience() {
  if (tl && tl.paused()) {
    tl.resume();
  }
  if (musicPlaying && bgMusic) {
    bgMusic.volume = 1;
    bgMusic.play();
    if (musicIcon) musicIcon.textContent = "🔊";
  }
}

function showPermissionRequest() {
  if (!blowInstruction || !cakeElement) return;
  clearBlowListeners();
  blowInstruction.textContent = "🎤 Нажми сюда, чтобы включить микрофон...";
  blowInstruction.style.cursor = "pointer";
  blowInstruction.style.pointerEvents = "auto";
  blowInstruction.style.animation = "pulse 2s infinite";
  cakeElement.style.cursor = "pointer";

  instructionClickHandler = (e) => {
    if (e) e.stopPropagation();
    requestMicPermission();
  };

  cakeClickHandler = (e) => {
    if (e) e.stopPropagation();
    if (candlesBlown) return;
    clearBlowListeners();
    blowCandles();
  };

  blowInstruction.addEventListener("click", instructionClickHandler);
  cakeElement.addEventListener("click", cakeClickHandler);
}

function requestMicPermission() {
  clearBlowListeners();
  if (blowInstruction) {
    blowInstruction.textContent = "🎤 Запрашиваем доступ к микрофону...";
  }

  navigator.mediaDevices
    .getUserMedia({ audio: true })
    .then((stream) => {
      micStream = stream;
      setupAudioAnalysis(stream);
      resumeExperience();
    })
    .catch(() => {
      bindManualBlow();
      resumeExperience();
    });
}

function setupAudioAnalysis(stream) {
  if (blowInstruction) {
    blowInstruction.textContent =
      "🌬️ Подуй в микрофон, чтобы задуть свечи! 🌬️";
    blowInstruction.style.animation = "pulse 2s infinite";
  }

  try {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioContext.createAnalyser();
    microphone = audioContext.createMediaStreamSource(stream);

    analyser.smoothingTimeConstant = 0.8;
    analyser.fftSize = 512;
    microphone.connect(analyser);

    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    isListening = true;

    function detectBlow() {
      if (!isListening || candlesBlown) {
        stopMicrophoneDetection();
        return;
      }

      analyser.getByteFrequencyData(dataArray);
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) {
        sum += dataArray[i];
      }
      const average = sum / dataArray.length;

      if (average > 35) {
        stopMicrophoneDetection();
        blowCandles();
        return;
      }

      requestAnimationFrame(detectBlow);
    }

    detectBlow();
  } catch (err) {
    stopMicrophoneDetection();
    bindManualBlow();
  }
}

function blowCandles() {
  if (candlesBlown) return;
  candlesBlown = true;

  clearBlowListeners();
  stopMicrophoneDetection();
  stopBackgroundEffects();

  candles.forEach((candle, index) => {
    setTimeout(() => {
      candle.classList.add("out");
    }, index * 200);
  });

  setTimeout(() => {
    if (blowInstruction) {
      blowInstruction.style.display = "none";
    }
    if (blownMessage) {
      blownMessage.classList.add("show");
      blownMessage.style.opacity = "1";
      blownMessage.style.visibility = "visible";
    }

    clearTimeout(goToVideoTimer);
    goToVideoTimer = setTimeout(() => {
      revealFinalSection();
    }, 2500);
  }, 800);
}

function startBalloons() {
  clearInterval(balloonInterval);
  balloonInterval = setInterval(() => {
    const balloon = document.createElement("div");
    balloon.className = "balloon";
    balloon.textContent = "🎈";
    balloon.style.left = Math.random() * 100 + "%";
    balloon.style.animationDuration = 12 + Math.random() * 8 + "s";
    balloon.style.animationDelay = Math.random() * 3 + "s";
    document.body.appendChild(balloon);
    setTimeout(() => balloon.remove(), 15000);
  }, 3000);
}

function startConfetti() {
  clearInterval(confettiInterval);
  const colors = ["#FF4DA6", "#FFD54F", "#00E5FF"];
  confettiInterval = setInterval(() => {
    const confetti = document.createElement("div");
    confetti.className = "confetti";
    confetti.style.left = Math.random() * 100 + "%";
    confetti.style.backgroundColor =
      colors[Math.floor(Math.random() * colors.length)];
    confetti.style.animationDuration = 3 + Math.random() * 2 + "s";
    confetti.style.animationDelay = Math.random() + "s";
    document.body.appendChild(confetti);
    setTimeout(() => confetti.remove(), 6000);
  }, 450);
}

function createFirework(x, y) {
  const colors = ["#FF4DA6", "#FFD54F", "#00E5FF"];
  for (let i = 0; i < 12; i++) {
    const firework = document.createElement("div");
    firework.className = "firework";
    firework.style.left = x + "px";
    firework.style.top = y + "px";
    firework.style.backgroundColor =
      colors[Math.floor(Math.random() * colors.length)];

    const angle = (Math.PI * 2 * i) / 12;
    const velocity = 2 + Math.random() * 3;
    document.body.appendChild(firework);

    let posX = x,
      posY = y;
    let velocityX = Math.cos(angle) * velocity;
    let velocityY = Math.sin(angle) * velocity;

    const animation = setInterval(() => {
      velocityY += 0.15;
      posX += velocityX;
      posY += velocityY;
      firework.style.left = posX + "px";
      firework.style.top = posY + "px";

      if (posY > window.innerHeight) {
        clearInterval(animation);
        firework.remove();
      }
    }, 35);
  }
}

function startFireworks() {
  clearInterval(fireworkInterval);
  fireworkInterval = setInterval(() => {
    const x = Math.random() * window.innerWidth;
    const y = Math.random() * (window.innerHeight / 2);
    createFirework(x, y);
  }, 5000);
}
