const CONFIG = {
  name: "Tharun Kumar",
  nickname: "Kanna",
  age: 24,
  pin: "2002",
  pinHint: "Hint: the year we were born",
  letterText: `Dear Kanna,

Happy 24th birthday to my favorite person. I hope today brings you all the joy, laughter, and love you deserve. Thank you for making ordinary days feel special and for being my safe place and my biggest smile.

I am so proud of the person you are, and I feel lucky that I get to celebrate you. May this new year bring you every good thing your heart is wishing for.

I love you so much. Happy birthday, my Kanna!

Forever yours,
Sahasra`,
  memoryCards: [
    { title: "Your laughter", text: "You make ordinary days feel like something worth remembering." },
    { title: "My safe place", text: "Being with you makes the world feel a little softer." },
    { title: "The little things", text: "The smallest moments with you mean the most to me." },
    { title: "Always in my corner", text: "Thank you for making me feel loved and understood." },
    { title: "More, always", text: "Here's to another year of growing, laughing, and loving you." }
  ]
};

const screens = Array.from(document.querySelectorAll(".screen"));
const pinDots = Array.from(document.querySelectorAll(".pin-dot"));
const pinMessage = document.getElementById("pin-message");
const pinHint = document.querySelector(".pin-hint");
const keypad = document.getElementById("keypad");
const canvas = document.getElementById("celebration-canvas");
const context = canvas.getContext("2d");
const particles = [];
let enteredPin = "";
let screenNumber = 1;
let nextAmbientParticle = 0;
let swipeStart = null;
let cakeCut = false;
let candlesBlown = 0;
let wishReady = false;
let wishCountdownInterval = 0;
let cakeNoteTimeout = 0;
let activeMemory = 0;
let letterTimer = 0;
let letterOpen = false;
let typeToken = 0;
let pointerDown = false;
let carouselStartX = null;

pinHint.textContent = CONFIG.pinHint;
document.querySelectorAll("[data-go]").forEach((button) => {
  button.addEventListener("click", () => showScreen(Number(button.dataset.go)));
});

function showScreen(number) {
  if (!Number.isInteger(number) || number < 1 || number > screens.length) return;
  screenNumber = number;
  screens.forEach((screen) => {
    const active = Number(screen.dataset.screen) === number;
    screen.classList.toggle("active", active);
    screen.setAttribute("aria-hidden", String(!active));
  });
  if (number === 4) renderMemory(activeMemory);
  if (number === 3 && !wishReady) startWishCountdown();
}

function renderPin() {
  pinDots.forEach((dot, index) => dot.classList.toggle("filled", index < enteredPin.length));
}

function handlePinKey(key) {
  if (screenNumber !== 1 || keypad.getAttribute("aria-disabled") === "true") return;
  pinMessage.textContent = "";
  pinDots.forEach((dot) => dot.classList.remove("error", "shake"));
  if (key === "backspace") {
    enteredPin = enteredPin.slice(0, -1);
    renderPin();
    return;
  }
  if (!/^\d$/.test(key) || enteredPin.length >= 4) return;
  enteredPin += key;
  renderPin();
  if (enteredPin.length === 4) {
    if (enteredPin === CONFIG.pin) {
      keypad.setAttribute("aria-disabled", "true");
      document.querySelector(".lock-icon").classList.add("unlocking");
      burst(window.innerWidth / 2, window.innerHeight * 0.38, 90, false);
      window.setTimeout(() => showScreen(2), 780);
    } else {
      pinDots.forEach((dot) => dot.classList.add("error"));
      pinDots[0].parentElement.classList.add("shake");
      pinMessage.textContent = `Oops ${CONFIG.nickname}, try again.`;
      window.setTimeout(() => {
        enteredPin = "";
        renderPin();
        pinDots.forEach((dot) => dot.classList.remove("error", "shake"));
      }, 650);
    }
  }
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-key]");
  if (button) handlePinKey(button.dataset.key);
});

document.getElementById("cake-next").addEventListener("click", () => showScreen(4));

const cakeZone = document.getElementById("cake-touch-zone");
const trail = document.querySelectorAll(".knife-trail path");
const cakeMessage = document.getElementById("cake-message");
const cakeStage = document.getElementById("cake-stage");
const cakeCandles = Array.from(document.querySelectorAll(".candle"));
const wishCountdown = document.getElementById("wish-countdown");
const wishSeconds = document.getElementById("wish-seconds");

function showCakeNote(message) {
  window.clearTimeout(cakeNoteTimeout);
  cakeMessage.textContent = message;
  cakeMessage.classList.remove("pop");
  void cakeMessage.offsetWidth;
  cakeMessage.classList.add("pop");
  cakeNoteTimeout = window.setTimeout(() => {
    if (!cakeCut) cakeMessage.textContent = "";
  }, 3500);
}

function startWishCountdown() {
  window.clearInterval(wishCountdownInterval);
  wishReady = false;
  wishSeconds.textContent = "10";
  wishCountdown.hidden = false;
  document.getElementById("swipe-prompt").textContent = "Kanna, make a wish in 10 seconds.";
  showCakeNote("Close your eyes and make your wish, Kanna.");
  let secondsLeft = 10;
  wishCountdownInterval = window.setInterval(() => {
    secondsLeft -= 1;
    wishSeconds.textContent = String(secondsLeft);
    if (secondsLeft <= 0) {
      window.clearInterval(wishCountdownInterval);
      wishCountdown.hidden = true;
      wishReady = true;
      document.getElementById("swipe-prompt").textContent = "Now blow out the candles. Tap each flame.";
      showCakeNote("Your wish is ready. Tap each flame to blow it out.");
    }
  }, 1000);
}

function blowOutCandle(candle) {
  if (!wishReady || cakeCut || candle.classList.contains("blown")) return;
  candle.classList.add("blown");
  candle.setAttribute("aria-pressed", "true");
  candlesBlown += 1;
  if (candlesBlown === cakeCandles.length) {
    document.getElementById("swipe-prompt").textContent = "Swipe anywhere across the cake to cut a slice.";
    showCakeNote("Beautiful wish. Now cut the cake wherever you like.");
  } else {
    showCakeNote("One candle down. Tap the other flame.");
  }
}

cakeCandles.forEach((candle) => {
  candle.addEventListener("pointerdown", (event) => event.stopPropagation());
  candle.addEventListener("click", () => blowOutCandle(candle));
});

function pointInCake(event) {
  const bounds = cakeZone.getBoundingClientRect();
  return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
}

function drawTrail(from, to) {
  const d = `M ${from.x} ${from.y} L ${to.x} ${to.y}`;
  trail.forEach((path) => path.setAttribute("d", d));
}

function beginCakeSwipe(event) {
  if (cakeCut || candlesBlown < cakeCandles.length || (event.pointerType === "mouse" && event.button !== 0)) return;
  event.preventDefault();
  pointerDown = true;
  cakeZone.setPointerCapture(event.pointerId);
  swipeStart = pointInCake(event);
  drawTrail(swipeStart, swipeStart);
  cakeMessage.textContent = "";
}

function moveCakeSwipe(event) {
  if (!pointerDown || !swipeStart) return;
  event.preventDefault();
  drawTrail(swipeStart, pointInCake(event));
}

function endCakeSwipe(event) {
  if (!pointerDown || !swipeStart) return;
  const end = pointInCake(event);
  pointerDown = false;
  const deltaX = Math.abs(end.x - swipeStart.x);
  const deltaY = Math.abs(end.y - swipeStart.y);
  const stageBounds = cakeStage.getBoundingClientRect();
  const zoneBounds = cakeZone.getBoundingClientRect();
  const startX = swipeStart.x + zoneBounds.left;
  const startY = swipeStart.y + zoneBounds.top;
  const endX = end.x + zoneBounds.left;
  const endY = end.y + zoneBounds.top;
  const horizontalCut = deltaX >= stageBounds.width * 0.62
    && Math.min(startX, endX) <= stageBounds.left + stageBounds.width * 0.3
    && Math.max(startX, endX) >= stageBounds.left + stageBounds.width * 0.7
    && Math.abs(endY - startY) <= deltaX * 0.45
    && startY >= stageBounds.top + 75 && startY <= stageBounds.bottom - 12
    && endY >= stageBounds.top + 75 && endY <= stageBounds.bottom - 12;
  const verticalCut = deltaY >= stageBounds.height * 0.48
    && Math.min(startY, endY) <= stageBounds.top + stageBounds.height * 0.4
    && Math.max(startY, endY) >= stageBounds.top + stageBounds.height * 0.78
    && Math.abs(endX - startX) <= deltaY * 0.45
    && startX >= stageBounds.left && startX <= stageBounds.right
    && endX >= stageBounds.left && endX <= stageBounds.right;
  if (horizontalCut || verticalCut) finishCakeCut(end, swipeStart);
  else showCakeNote("Swipe straight across the cake, from edge to edge.");
  swipeStart = null;
  window.setTimeout(() => {
    if (!cakeCut) trail.forEach((path) => path.setAttribute("d", ""));
  }, 650);
}

cakeZone.addEventListener("pointerdown", beginCakeSwipe);
cakeZone.addEventListener("pointermove", moveCakeSwipe);
cakeZone.addEventListener("pointerup", endCakeSwipe);
cakeZone.addEventListener("pointercancel", endCakeSwipe);

function finishCakeCut(point, start) {
  if (cakeCut) return;
  cakeCut = true;
  const zoneBounds = cakeZone.getBoundingClientRect();
  const stageBounds = cakeStage.getBoundingClientRect();
  const startPoint = { x: start.x + zoneBounds.left - stageBounds.left, y: start.y + zoneBounds.top - stageBounds.top };
  const endPoint = { x: point.x + zoneBounds.left - stageBounds.left, y: point.y + zoneBounds.top - stageBounds.top };
  const dx = endPoint.x - startPoint.x;
  const dy = endPoint.y - startPoint.y;
  const length = Math.hypot(dx, dy) || 1;
  const normalX = -dy / length;
  const normalY = dx / length;
  const cutCopies = [
    { side: 1, x: normalX * 18, y: normalY * 18 },
    { side: -1, x: normalX * -18, y: normalY * -18 }
  ];

  cutCopies.forEach((piece) => {
    const copy = cakeStage.cloneNode(true);
    copy.removeAttribute("id");
    copy.classList.add("cake-split-copy");
    copy.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));
    copy.style.clipPath = `polygon(${cutPolygon(stageBounds.width, stageBounds.height, startPoint, endPoint, piece.side)})`;
    copy.style.setProperty("--piece-x", `${piece.x}px`);
    copy.style.setProperty("--piece-y", `${piece.y}px`);
    copy.querySelectorAll(".candle").forEach((candle) => {
      candle.disabled = true;
      candle.setAttribute("aria-hidden", "true");
    });
    const puff = copy.querySelector(".cake-puff");
    if (puff) puff.style.animation = "puff 850ms ease-out forwards";
    cakeZone.appendChild(copy);
  });
  cakeStage.style.visibility = "hidden";
  document.getElementById("swipe-prompt").textContent = `Happy Birthday, ${CONFIG.nickname}.`;
  cakeMessage.textContent = "";
  burst(zoneBounds.left + point.x, zoneBounds.top + point.y, 72, true);
  document.getElementById("cake-next").hidden = false;
}

function cutPolygon(width, height, start, end, side) {
  const corners = [
    { x: 0, y: 0 },
    { x: width, y: 0 },
    { x: width, y: height },
    { x: 0, y: height }
  ];
  const distanceFromCut = (point) => side * ((end.x - start.x) * (point.y - start.y) - (end.y - start.y) * (point.x - start.x));
  const clipped = [];
  let previous = corners[corners.length - 1];
  let previousDistance = distanceFromCut(previous);

  corners.forEach((current) => {
    const currentDistance = distanceFromCut(current);
    const previousInside = previousDistance >= 0;
    const currentInside = currentDistance >= 0;
    if (previousInside !== currentInside) {
      const ratio = previousDistance / (previousDistance - currentDistance);
      clipped.push({
        x: previous.x + (current.x - previous.x) * ratio,
        y: previous.y + (current.y - previous.y) * ratio
      });
    }
    if (currentInside) clipped.push(current);
    previous = current;
    previousDistance = currentDistance;
  });

  return clipped.map((point) => `${(point.x / width) * 100}% ${(point.y / height) * 100}%`).join(", ");
}

/* The five-card gallery uses buttons and pointer swipes, so it works with touch and mouse. */
const cards = Array.from(document.querySelectorAll(".memory-card"));
const dotsContainer = document.getElementById("carousel-dots");
CONFIG.memoryCards.forEach((memory, index) => {
  if (cards[index]) {
    cards[index].querySelector(".memory-card-title").textContent = memory.title;
    cards[index].querySelector(".memory-card-copy").textContent = memory.text;
  }
  const dot = document.createElement("button");
  dot.type = "button";
  dot.className = "carousel-dot";
  dot.setAttribute("aria-label", `Show memory ${index + 1}`);
  dot.addEventListener("click", () => renderMemory(index));
  dotsContainer.appendChild(dot);
});

function renderMemory(index) {
  activeMemory = (index + cards.length) % cards.length;
  cards.forEach((card, cardIndex) => {
    const active = cardIndex === activeMemory;
    card.classList.toggle("active", active);
    card.setAttribute("aria-hidden", String(!active));
  });
  Array.from(dotsContainer.children).forEach((dot, dotIndex) => {
    dot.classList.toggle("active", dotIndex === activeMemory);
    dot.setAttribute("aria-current", dotIndex === activeMemory ? "true" : "false");
  });
}

document.querySelector(".carousel-arrow.previous").addEventListener("click", () => renderMemory(activeMemory - 1));
document.querySelector(".carousel-arrow.next").addEventListener("click", () => renderMemory(activeMemory + 1));
const memoryTrack = document.getElementById("memory-track");
memoryTrack.addEventListener("pointerdown", (event) => { carouselStartX = event.clientX; });
memoryTrack.addEventListener("pointerup", (event) => {
  if (carouselStartX === null) return;
  const difference = event.clientX - carouselStartX;
  if (Math.abs(difference) > 35) renderMemory(activeMemory + (difference < 0 ? 1 : -1));
  carouselStartX = null;
});
memoryTrack.addEventListener("pointercancel", () => { carouselStartX = null; });
memoryTrack.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight") renderMemory(activeMemory + 1);
  if (event.key === "ArrowLeft") renderMemory(activeMemory - 1);
});
renderMemory(0);

/* Envelope and live letter */
const envelope = document.getElementById("envelope");
const paper = document.getElementById("letter-paper");
const typedLetter = document.getElementById("typed-letter");
const letterScroll = document.getElementById("letter-scroll");
const cursor = document.getElementById("typing-cursor");
const replayButton = document.getElementById("replay-letter");
const finalHearts = document.getElementById("final-hearts");

envelope.addEventListener("click", () => {
  if (letterOpen) return;
  letterOpen = true;
  envelope.classList.add("opened");
  document.getElementById("envelope-prompt").textContent = "For you, with all my love.";
  window.setTimeout(() => {
    const envelopeBounds = envelope.getBoundingClientRect();
    const paperBounds = paper.getBoundingClientRect();
    paper.style.setProperty("--paper-origin-offset", `${envelopeBounds.top + 22 - paperBounds.top}px`);
    paper.classList.add("open");
    const unrollDuration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 50 : 1550;
    window.setTimeout(typeLetter, unrollDuration);
  }, 500);
});

function typeLetter() {
  window.clearTimeout(letterTimer);
  const token = ++typeToken;
  typedLetter.textContent = "";
  cursor.hidden = false;
  replayButton.hidden = true;
  finalHearts.replaceChildren();
  let index = 0;
  const text = CONFIG.letterText;
  const typeNext = () => {
    if (token !== typeToken) return;
    if (index >= text.length) {
      cursor.hidden = true;
      replayButton.hidden = false;
      releaseHearts();
      return;
    }
    const character = text[index++];
    typedLetter.textContent += character;
    letterScroll.scrollTop = letterScroll.scrollHeight;
    const punctuationPause = /[,.!?;:]/.test(character) ? 250 : character === "\n" ? 140 : 0;
    letterTimer = window.setTimeout(typeNext, 24 + Math.random() * 43 + punctuationPause);
  };
  typeNext();
}

function releaseHearts() {
  for (let index = 0; index < 7; index += 1) {
    const heart = document.createElement("span");
    heart.textContent = "♥";
    heart.style.left = `${12 + Math.random() * 76}%`;
    heart.style.animationDelay = `${Math.random() * 650}ms`;
    heart.style.fontSize = `${14 + Math.random() * 14}px`;
    finalHearts.appendChild(heart);
  }
}

replayButton.addEventListener("click", typeLetter);

/* Music starts only on an explicit press; missing files are reported without breaking the page. */
const music = document.getElementById("background-music");
const musicToggle = document.getElementById("music-toggle");
const musicStatus = document.getElementById("music-status");
music.addEventListener("error", () => {
  musicToggle.setAttribute("aria-pressed", "false");
  musicToggle.setAttribute("aria-label", "Play background music");
  musicStatus.textContent = "Add audio/music.mp3 to enable music";
});
musicToggle.addEventListener("click", async () => {
  if (!music.paused) {
    music.pause();
    musicToggle.setAttribute("aria-pressed", "false");
    musicToggle.setAttribute("aria-label", "Play background music");
    musicStatus.textContent = "Music paused";
    return;
  }
  try {
    await music.play();
    musicToggle.setAttribute("aria-pressed", "true");
    musicToggle.setAttribute("aria-label", "Pause background music");
    musicStatus.textContent = "Music is playing";
  } catch {
    musicToggle.setAttribute("aria-pressed", "false");
    musicStatus.textContent = "Add audio/music.mp3 to enable music";
  }
});

/* Small canvas confetti system; it also adds a few gentle pieces on the welcome screen. */
const palette = ["#FFFFFF", "#000000", "#19213B", "#E5173F"];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function burst(x, y, count, hearts) {
  const amount = reducedMotion ? Math.min(count, 20) : count;
  for (let index = 0; index < amount; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.5 + Math.random() * (hearts ? 4.3 : 5.8);
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (hearts ? 1.4 : 0.5),
      size: 3 + Math.random() * 5,
      color: palette[Math.floor(Math.random() * palette.length)],
      heart: hearts && index % 2 === 0,
      life: 75 + Math.random() * 55,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.16
    });
  }
}

function drawHeart(particle) {
  context.save();
  context.translate(particle.x, particle.y);
  context.rotate(particle.rotation);
  context.fillStyle = particle.color;
  const size = particle.size;
  context.beginPath();
  context.moveTo(0, size * 0.35);
  context.bezierCurveTo(-size * 1.2, -size * 0.4, -size * 0.7, -size * 1.1, 0, -size * 0.45);
  context.bezierCurveTo(size * 0.7, -size * 1.1, size * 1.2, -size * 0.4, 0, size * 0.35);
  context.fill();
  context.restore();
}

function animateCanvas(time) {
  if (!reducedMotion && screenNumber === 2 && time > nextAmbientParticle) {
    burst(Math.random() * window.innerWidth, -8, 2, false);
    nextAmbientParticle = time + 1100;
  }
  context.clearRect(0, 0, window.innerWidth, window.innerHeight);
  for (let index = particles.length - 1; index >= 0; index -= 1) {
    const particle = particles[index];
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += 0.045;
    particle.vx *= 0.992;
    particle.rotation += particle.spin;
    particle.life -= 1;
    context.globalAlpha = Math.min(1, particle.life / 18);
    if (particle.heart) drawHeart(particle);
    else {
      context.save();
      context.translate(particle.x, particle.y);
      context.rotate(particle.rotation);
      context.fillStyle = particle.color;
      context.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size * 1.5);
      context.restore();
    }
    if (particle.life <= 0 || particle.y > window.innerHeight + 20) particles.splice(index, 1);
  }
  context.globalAlpha = 1;
  window.requestAnimationFrame(animateCanvas);
}
window.requestAnimationFrame(animateCanvas);
