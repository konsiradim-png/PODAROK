// Asset Preloader
let loadedAssets = 0;
const totalAssets = 2; // 1 image + 1 audio

function updateProgress() {
  loadedAssets++;
  const progress = (loadedAssets / totalAssets) * 100;
  document.getElementById("loadingProgress").style.width = progress + "%";
  document.getElementById("loadingText").textContent = `Загрузка... ${Math.round(
    progress
  )}%`;

  if (loadedAssets === totalAssets) {
    setTimeout(() => {
      document.getElementById("preloader").classList.add("loaded");
      document.getElementById("cardOverlay").classList.add("visible");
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
audio.addEventListener("canplaythrough", updateProgress, { once: true });
audio.addEventListener("error", updateProgress, { once: true });
audio.load();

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
let finalShown = false;
let finalTransitionTimer = null;
let candles = [];
let audioContext, analyser, microphone;
let micStream = null;
let isListening = false;
let tl = null;

// Card flip animation
card.addEventListener("click", function () {
  if (!card.classList.contains("opened")) {
    card.classList.add("opened");
  }
});

// Open button - start the experience
openBtn.addEventListener("click", function (e) {
  e.stopPropagation();
  cardOverlay.classList.add("hidden");

  setTimeout(() => {
    timelineContainer.classList.add("active");
    musicControl.style.display = "flex";

    // Reset and play music
    bgMusic.currentTime = 0;
    bgMusic.volume = 1;
    bgMusic
      .play()
      .then(() => {
        musicPlaying = true;
        musicIcon.textContent = "🔊";
      })
      .catch(() => {
        console.log("Music autoplay prevented");
      });

    startBalloons();
    startConfetti();
    startFireworks();
    animationTimeline();
  }, 800);
});

// Music control
musicControl.addEventListener("click", function () {
  if (musicPlaying) {
    bgMusic.pause();
    musicIcon.textContent = "🔇";
    musicPlaying = false;
  } else {
    bgMusic.play();
    musicIcon.textContent = "🔊";
    musicPlaying = true;
  }
});

// Create candles on cake
function createCandles() {
  if (!cakeElement) return;
  cakeElement.querySelectorAll(".candle").forEach((el) => el.remove());
  candles = [];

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

// Show final section with video smoothly
function showFinalSection() {
  if (!finalSection || finalShown) return;
  finalShown = true;

  if (bgMusic) {
    bgMusic.pause();
    musicPlaying = false;
    if (musicIcon) musicIcon.textContent = "🔇";
  }

  if (finalTransitionTimer) {
    clearTimeout(finalTransitionTimer);
    finalTransitionTimer = null;
  }

  if (tl) {
    tl.pause();
  }

  const cakeSection = document.querySelector(".section-cake");
  if (cakeSection) {
    gsap.to(cakeSection, {
      opacity: 0,
      duration: 0.45,
      onComplete: () => {
        cakeSection.style.visibility = "hidden";
      },
    });
  }

  finalSection.classList.add("is-visible");
  finalSection.style.display = "block";
  gsap.fromTo(
    finalSection,
    { opacity: 0, y: 20, visibility: "visible" },
    { opacity: 1, y: 0, duration: 0.8, clearProps: "transform" }
  );

  gsap.from("#finalSection p, #finalSection .bonus-video-block", {
    opacity: 0,
    y: 16,
    duration: 0.6,
    stagger: 0.15,
    clearProps: "transform,opacity",
  });
}

// Main GSAP Animation Timeline
function animationTimeline() {
  const textBoxChars = document.querySelector(".hbd-chatbox");
  const hbd = document.querySelector(".wish-hbd");

  if (textBoxChars && !textBoxChars.dataset.splitDone) {
    textBoxChars.innerHTML = `<span>${textBoxChars.innerHTML
      .split("")
      .join("</span><span>")}</span>`;
    textBoxChars.dataset.splitDone = "true";
  }

  if (hbd && !hbd.dataset.splitDone) {
    hbd.innerHTML = `<span>${hbd.innerHTML
      .split("")
      .join("</span><span>")}</span>`;
    hbd.dataset.splitDone = "true";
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
    })
    .add(() => {
      if (!candlesBlown && !finalShown) {
        showFinalSection();
      }
    }, "+=15");

  document.getElementById("replay").addEventListener("click", () => {
    candlesBlown = false;
    finalShown = false;
    if (finalTransitionTimer) {
      clearTimeout(finalTransitionTimer);
      finalTransitionTimer = null;
    }

    if (finalSection) {
      finalSection.classList.remove("is-visible");
      finalSection.style.display = "none";
      finalSection.style.opacity = "0";
      finalSection.style.visibility = "hidden";
    }

    gsap.set(
      ".section-one, .section-two, .section-three, .section-four, .section-five, .section-six",
      { opacity: 0, clearProps: "transform" }
    );
    gsap.set(".hbd-chatbox span", { visibility: "hidden" });

    candles.forEach((c) => c.classList.remove("out"));
    blowInstruction.style.display = "block";
    blownMessage.classList.remove("show");

    const cakeSection = document.querySelector(".section-cake");
    if (cakeSection) {
      cakeSection.style.visibility = "visible";
      cakeSection.style.opacity = "1";
    }

    // Reset and play music again
    bgMusic.currentTime = 0;
    bgMusic.volume = 1;
    bgMusic
      .play()
      .then(() => {
        musicPlaying = true;
        musicIcon.textContent = "🔊";
      })
      .catch(() => {
        console.log("Music autoplay prevented");
      });

    tl.restart();
  });
}

// Microphone detection for blowing candles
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

async function startMicrophoneDetection() {
  if (candlesBlown || isListening || finalShown) return;

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    setupClickFallback();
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
  if (musicPlaying) {
    bgMusic.pause();
    musicIcon.textContent = "🔇";
  }
}

function resumeExperience() {
  if (tl && tl.paused() && !finalShown) {
    tl.resume();
  }
  if (musicPlaying) {
    bgMusic.play().catch(() => {});
    musicIcon.textContent = "🔊";
  }
}

function showPermissionRequest() {
  blowInstruction.textContent = "🎤 Нажми сюда, чтобы включить микрофон...";
  blowInstruction.style.animation = "pulse 2s infinite";
  blowInstruction.addEventListener("click", requestMicPermission, {
    once: true,
  });
}

function requestMicPermission() {
  blowInstruction.textContent = "🎤 Запрашиваем доступ к микрофону...";

  navigator.mediaDevices
    .getUserMedia({ audio: true })
    .then((stream) => {
      micStream = stream;
      setupAudioAnalysis(stream);
      resumeExperience();
    })
    .catch((err) => {
      console.error("Microphone access denied:", err);
      setupClickFallback();
      resumeExperience();
    });
}

function setupClickFallback() {
  blowInstruction.textContent = "💡 Нажми на торт, чтобы задуть свечи! 💡";
  blowInstruction.style.animation = "pulse 2s infinite";
  cakeElement.addEventListener("click", blowCandles, { once: true });
}

function setupAudioAnalysis(stream) {
  blowInstruction.textContent = "🌬️ Подуй в микрофон, чтобы задуть свечи! 🌬️";
  blowInstruction.style.animation = "pulse 2s infinite";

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
      if (!isListening || candlesBlown || finalShown) {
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
    console.error("Audio setup error:", err);
    stopMicrophoneDetection();
    setupClickFallback();
  }
}

function blowCandles() {
  if (candlesBlown) return;
  candlesBlown = true;

  stopMicrophoneDetection();

  candles.forEach((candle, index) => {
    setTimeout(() => {
      candle.classList.add("out");
    }, index * 200);
  });

  setTimeout(() => {
    blowInstruction.style.display = "none";
    blownMessage.classList.add("show");

    for (let i = 0; i < 6; i++) {
      setTimeout(() => {
        const x = Math.random() * window.innerWidth;
        const y = Math.random() * (window.innerHeight / 2);
        createFirework(x, y);
      }, i * 400);
    }

    // Переходим к финалу с видео через 3 секунды после сообщения о желании
    finalTransitionTimer = setTimeout(() => {
      showFinalSection();
    }, 3000);
  }, 800);
}

// Balloons effect
function startBalloons() {
  setInterval(() => {
    const balloon = document.createElement("div");
    balloon.className = "balloon";
    const balloons = ["🎈", "🎈", "🎈"];
    balloon.textContent = balloons[Math.floor(Math.random() * balloons.length)];
    balloon.style.left = Math.random() * 100 + "%";
    balloon.style.animationDuration = 12 + Math.random() * 8 + "s";
    balloon.style.animationDelay = Math.random() * 3 + "s";
    document.body.appendChild(balloon);
    setTimeout(() => balloon.remove(), 15000);
  }, 1200);
}

// Confetti effect
function startConfetti() {
  const colors = ["#FF4DA6", "#FFD54F", "#00E5FF"];
  setInterval(() => {
    const confetti = document.createElement("div");
    confetti.className = "confetti";
    confetti.style.left = Math.random() * 100 + "%";
    confetti.style.backgroundColor =
      colors[Math.floor(Math.random() * colors.length)];
    confetti.style.animationDuration = 3 + Math.random() * 2 + "s";
    confetti.style.animationDelay = Math.random() + "s";
    document.body.appendChild(confetti);
    setTimeout(() => confetti.remove(), 6000);
  }, 150);
}

// Fireworks effect
function createFirework(x, y) {
  const colors = ["#FF4DA6", "#FFD54F", "#00E5FF"];
  for (let i = 0; i < 40; i++) {
    const firework = document.createElement("div");
    firework.className = "firework";
    firework.style.left = x + "px";
    firework.style.top = y + "px";
    firework.style.backgroundColor =
      colors[Math.floor(Math.random() * colors.length)];

    const angle = (Math.PI * 2 * i) / 40;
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
    }, 16);
  }
}

function startFireworks() {
  setInterval(() => {
    const x = Math.random() * window.innerWidth;
    const y = Math.random() * (window.innerHeight / 2);
    createFirework(x, y);
  }, 2500);
}
