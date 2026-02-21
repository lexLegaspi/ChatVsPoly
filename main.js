import { Particle } from "./entities/Particle.js";
import { Ball } from "./entities/Ball.js";
import { Shape } from "./entities/Shape.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const margin = 20;
let round = 1;
let stdCost = 10,
  hvyCost = 100,
  hmCost = 250;
let stdDmg = 1,
  hvyDmg = 20;
let multiCost = 500;
let balls = [],
  shapes = [],
  particles = [];
const MARGIN = 50;
const gameContext = {
  particles,
  money: { value: 0 },
  incomeMult: { value: 1.0 },
  createHitParticle: (x, y) =>
    new Particle(x, y, "#ffffff", {
      size: 4,
      speed: 6,
      fadeSpeed: 0.05,
    }),
  createDestroyParticle: (x, y, sides) =>
    new Particle(x, y, `hsl(${sides * 60}, 100%, 50%)`, {
      size: 6,
      speed: 10,
      fadeSpeed: 0.02,
      life: 1.2,
    }),
  onShapeDestroyed: () => {
    checkLevelClear();
  },
};
const STD_SCALING = 1.35;
const HVY_SCALING = 1.5;
const HM_SCALING = 1.6;

function init() {
  resize();
  generateLevel();
  spawnBall("std");
  updateUI();
  canvas.addEventListener("pointerdown", handleInput);
  requestAnimationFrame(update);
}

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function handleInput(e) {
  const rect = canvas.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;
  for (let s of shapes) {
    if (!s.active) continue;
    if (Math.hypot(mouseX - s.x, mouseY - s.y) < s.size) {
      s.takeDamage(1, gameContext);
      updateUI();
      break;
    }
  }
}

function generateLevel() {
  shapes = [];
  const centerX = canvas.width / 2;
  const centerY = (canvas.height - 220) / 2 + 40;
  const baseHP = Math.ceil(Math.pow(round, 1.3) * 5);
  const templates = ["grid", "spiral", "robot", "smile"];
  const choice = templates[Math.floor(Math.random() * templates.length)];
  if (choice === "grid") {
    const cols = 6,
      rows = 8;
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        if (Math.random() > 0.2) {
          addShape(
            MARGIN + c * ((canvas.width - MARGIN * 2) / (cols - 1)),
            MARGIN + 60 + r * ((canvas.height - 400) / (rows - 1)),
            baseHP,
          );
        }
      }
    }
  } else if (choice === "spiral") {
    for (let i = 0; i < 60; i++) {
      const angle = 0.4 * i;
      const distance = 14 * angle;
      const x = centerX + distance * Math.cos(angle);
      const y = centerY + distance * Math.sin(angle);
      addShape(x, y, baseHP);
    }
  } else if (choice === "robot") {
    for (let x = -2; x <= 2; x++) {
      for (let y = -3; y <= 3; y++) {
        if (Math.abs(x) === 1 && y === -1) continue;
        addShape(centerX + x * 45, centerY + y * 45, baseHP);
      }
    }
  } else if (choice === "smile") {
    addShape(centerX - 65, centerY - 60, baseHP, 6);
    addShape(centerX + 65, centerY - 60, baseHP, 6);
    for (let i = -4; i <= 4; i++) {
      const x = centerX + i * 35;
      const y = centerY + 60 + i * i * 4;
      addShape(x, y, baseHP, 4);
    }
  }
}

function addShape(x, y, baseHP, forcedSides = null) {
  if (
    x < MARGIN ||
    x > canvas.width - MARGIN ||
    y < MARGIN + 40 ||
    y > canvas.height - 200
  )
    return;
  const isOverlapping = shapes.some(
    (existing) => Math.hypot(existing.x - x, existing.y - y) < 30,
  );
  if (isOverlapping) return;
  let sides = forcedSides || (Math.random() > 0.5 ? 4 : 6);
  shapes.push(new Shape(x, y, sides, baseHP));
}

function buyBall(type) {
  if (type === "std" && gameContext.money.value >= stdCost) {
    gameContext.money.value -= stdCost;
    spawnBall("std");
    stdCost = Math.floor(stdCost * STD_SCALING);
    stdDmg += 1;
  } else if (type === "hvy" && gameContext.money.value >= hvyCost) {
    gameContext.money.value -= hvyCost;
    spawnBall("hvy");
    hvyCost = Math.floor(hvyCost * HVY_SCALING);
    hvyDmg += 20;
  } else if (type === "hm" && gameContext.money.value >= hmCost) {
    gameContext.money.value -= hmCost;
    spawnBall("hm");
    hmCost = Math.floor(hmCost * HM_SCALING);
  }
  updateUI();
}

function spawnBall(type) {
  const damage = type === "hvy" ? hvyDmg : stdDmg;
  balls.push(new Ball(canvas.width / 2, canvas.height - 220, type, damage));
}

function buyMultiplier() {
  if (gameContext.money.value >= multiCost) {
    gameContext.money.value -= multiCost;
    gameContext.incomeMult.value += 0.2;
    multiCost = Math.floor(multiCost * 2.5);
    updateUI();
  }
}

function updateUI() {
  document.getElementById("moneyVal").innerText = Math.floor(gameContext.money.value);
  document.getElementById("roundVal").innerText = round;
  document.getElementById("stdCostText").innerText = `$${stdCost}`;
  document.getElementById("hvyCostText").innerText = `$${hvyCost}`;
  document.getElementById("hmCostText").innerText = `$${hmCost}`;
  document.getElementById("stdDmgText").innerText = stdDmg;
  document.getElementById("hvyDmgText").innerText = hvyDmg;
  document.getElementById("hmDmgText").innerText = stdDmg;
  document.getElementById("multiValText").innerText = gameContext.incomeMult.value.toFixed(1);
  document.getElementById("multiCostText").innerText = `$${multiCost}`;
  document.getElementById("buyBallBtn").disabled = gameContext.money.value < stdCost;
  document.getElementById("buyHvyBtn").disabled = gameContext.money.value < hvyCost;
  document.getElementById("buyHmBtn").disabled = gameContext.money.value < hmCost;
  document.getElementById("buyMultiBtn").disabled = gameContext.money.value < multiCost;
}

function checkLevelClear() {
  if (shapes.every((s) => !s.active)) {
    round++;
    generateLevel();
    updateUI();
  }
}

function handleBallShapeCollision(ball, state) {
  for (let s of state.shapes) {
    if (!s.active) continue;
    if (Math.hypot(ball.x - s.x, ball.y - s.y) < s.size + ball.radius) {
      const angle = Math.atan2(ball.y - s.y, ball.x - s.x);
      ball.dx = Math.cos(angle) * ball.speed;
      ball.dy = Math.sin(angle) * ball.speed;
      if (ball.type === "hm") ball.isHomingActive = false;
      s.takeDamage(ball.damage, state.context);
      break;
    }
  }
}

function update() {
  const state = {
    shapes,
    margin,
    canvas,
    stdDmg,
    hvyDmg,
    context: gameContext,
  };

  ctx.fillStyle = "#020205";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#222";
  ctx.strokeRect(MARGIN, MARGIN + 40, canvas.width - MARGIN * 2, canvas.height - 220);

  shapes.forEach((shape) => shape.draw(ctx));

  particles.forEach((p, i) => {
    p.update();
    p.draw(ctx);
    if (p.life <= 0) particles.splice(i, 1);
  });

  balls.forEach((ball) => {
    ball.move(state);
    handleBallShapeCollision(ball, state);
    ball.draw(ctx); // ← FIX: was missing, balls were invisible
  });

  requestAnimationFrame(update);
}

window.onload = init;
window.addEventListener("resize", resize);

document.getElementById("buyBallBtn").addEventListener("click", () => buyBall("std"));
document.getElementById("buyHvyBtn").addEventListener("click", () => buyBall("hvy"));
document.getElementById("buyHmBtn").addEventListener("click", () => buyBall("hm"));
document.getElementById("buyMultiBtn").addEventListener("click", buyMultiplier);