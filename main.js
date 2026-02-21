const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let money = 0,
  round = 1;
let stdCost = 10,
  hvyCost = 100,
  hmCost = 250;
let stdDmg = 1,
  hvyDmg = 20;
let incomeMult = 1.0,
  multiCost = 500;
let balls = [],
  shapes = [],
  particles = [];
const MARGIN = 50;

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
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  for (let s of shapes) {
    if (!s.active) continue;
    if (Math.hypot(x - s.x, y - s.y) < s.size + 15) {
      applyDamage(s, stdDmg);

      break;
    }
  }
}

function applyDamage(shape, amount) {
  const actualDmg = Math.min(shape.hp, amount);
  shape.hp -= actualDmg;
  money += actualDmg * incomeMult;
  updateUI();
  // Small hit particles (always on damage)
  for (let i = 0; i < 6; i++) {
    particles.push(
      new Particle(shape.x, shape.y, "#ffffff", {
        size: 4,
        speed: 6,
        fadeSpeed: 0.05,
      }),
    );
  }
  if (shape.hp <= 0) {
    shape.active = false;
    for (let i = 0; i < 25; i++) {
      particles.push(
        new Particle(shape.x, shape.y, `hsl(${shape.sides * 60}, 100%, 50%)`, {
          size: 6,
          speed: 10,
          fadeSpeed: 0.02,
          life: 1.2,
        }),
      );
    }
    checkLevelClear();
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
    // Reduced number of iterations and increased spacing to prevent clumped spirals
    for (let i = 0; i < 60; i++) {
      const angle = 0.4 * i;
      const distance = 14 * angle; // Increased multiplier for wider spacing
      const x = centerX + distance * Math.cos(angle);
      const y = centerY + distance * Math.sin(angle);
      addShape(x, y, baseHP);
    }
  } else if (choice === "robot") {
    // Robot head logic remains, but addShape will now filter to 4 or 6 sides
    for (let x = -2; x <= 2; x++) {
      for (let y = -3; y <= 3; y++) {
        if (Math.abs(x) === 1 && y === -1) continue;
        addShape(centerX + x * 45, centerY + y * 45, baseHP);
      }
    }
  } else if (choice === "smile") {
    // Eyes (Forced Hexagons)
    addShape(centerX - 65, centerY - 60, baseHP, 6);
    addShape(centerX + 65, centerY - 60, baseHP, 6);
    // Mouth
    for (let i = -4; i <= 4; i++) {
      const x = centerX + i * 35;
      const y = centerY + 60 + i * i * 4;
      addShape(x, y, baseHP, 4); // Forced Squares for the teeth/mouth
    }
  }
}
function addShape(x, y, baseHP, forcedSides = null) {
  // 1. BOUNDS CHECK: Ensure bricks don't spawn off-screen or behind UI
  if (
    x < MARGIN ||
    x > canvas.width - MARGIN ||
    y < MARGIN + 40 ||
    y > canvas.height - 200
  )
    return;

  // 2. OVERLAP CHECK: Check if a brick already exists at this coordinate (within 30 pixels)
  const isOverlapping = shapes.some(
    (existing) => Math.hypot(existing.x - x, existing.y - y) < 30,
  );
  if (isOverlapping) return;

  // 3. REMOVE ODD SIDES: Only allow 4 (Square) or 6 (Hexagon)
  // If no forced sides, pick randomly between 4 and 6
  let sides = forcedSides || (Math.random() > 0.5 ? 4 : 6);

  shapes.push({
    x: x,
    y: y,
    sides: sides,
    size: 18,
    hp: baseHP * sides,
    active: true,
    isMoneyBrick: Math.random() > 0.9,
  });
}

function buyBall(type) {
  if (type === "std" && money >= stdCost) {
    money -= stdCost;
    spawnBall("std");
    stdCost = Math.floor(stdCost * STD_SCALING);
    stdDmg += 1;
  } else if (type === "hvy" && money >= hvyCost) {
    money -= hvyCost;
    spawnBall("hvy");
    hvyCost = Math.floor(hvyCost * HVY_SCALING);
    hvyDmg += 20;
  } else if (type === "hm" && money >= hmCost) {
    money -= hmCost;
    spawnBall("hm");
    hmCost = Math.floor(hmCost * HM_SCALING);
  }
  updateUI();
}

function spawnBall(type) {
  balls.push(new Ball(canvas.width / 2, canvas.height - 220, type));
}

function buyMultiplier() {
  if (money >= multiCost) {
    money -= multiCost;
    incomeMult += 0.2;
    multiCost = Math.floor(multiCost * 2.5);
    updateUI();
  }
}

function updateUI() {
  document.getElementById("moneyVal").innerText = Math.floor(money);
  document.getElementById("roundVal").innerText = round;
  document.getElementById("stdCostText").innerText = `$${stdCost}`;
  document.getElementById("hvyCostText").innerText = `$${hvyCost}`;
  document.getElementById("hmCostText").innerText = `$${hmCost}`;
  document.getElementById("stdDmgText").innerText = stdDmg;
  document.getElementById("hvyDmgText").innerText = hvyDmg;
  document.getElementById("hmDmgText").innerText = stdDmg;
  document.getElementById("multiValText").innerText = incomeMult.toFixed(1);
  document.getElementById("multiCostText").innerText = `$${multiCost}`;
  document.getElementById("buyBallBtn").disabled = money < stdCost;
  document.getElementById("buyHvyBtn").disabled = money < hvyCost;
  document.getElementById("buyHmBtn").disabled = money < hmCost;
  document.getElementById("buyMultiBtn").disabled = money < multiCost;
}

function checkLevelClear() {
  if (shapes.every((s) => !s.active)) {
    round++;
    generateLevel();
    updateUI();
  }
}

function update() {
  ctx.fillStyle = "#020205";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#222";
  ctx.strokeRect(
    MARGIN,
    MARGIN + 40,
    canvas.width - MARGIN * 2,
    canvas.height - 220,
  );

  shapes.forEach((s) => {
    if (!s.active) return;
    ctx.beginPath();
    for (let i = 0; i < s.sides; i++) {
      const angle = (i / s.sides) * Math.PI * 2;
      ctx.lineTo(
        s.x + s.size * Math.cos(angle),
        s.y + s.size * Math.sin(angle),
      );
    }
    ctx.closePath();

    // Visuals based on your screenshots: Special bricks are pink/red
    if (s.isMoneyBrick) {
      ctx.strokeStyle = "#ff0066";
      ctx.shadowBlur = 10;
      ctx.shadowColor = "#ff0066";
    } else {
      ctx.strokeStyle = `hsl(${s.sides * 60}, 80%, 50%)`;
      ctx.shadowBlur = 0;
    }

    ctx.lineWidth = s.sides - 1;
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.fillStyle = "#fff";
    ctx.font = "bold 9px Arial";
    ctx.textAlign = "center";

    // Show "$" symbol on money bricks like your screenshots
    const text = s.isMoneyBrick ? "$" : Math.ceil(s.hp);
    ctx.fillText(text, s.x, s.y + 4);
  });

  // ... [Rest of the particles/balls logic remain same] ...
  particles.forEach((p, i) => {
    p.update();
    p.draw(ctx);

    if (p.life <= 0) {
      particles.splice(i, 1);
    }
  });
  balls.forEach((ball) => {
    ball.move({
      shapes,
      canvas,
      margin: MARGIN,
      stdDmg,
      hvyDmg,
      applyDamage,
    });
    ball.draw(ctx);
  });
  requestAnimationFrame(update);
}
window.onload = init;
window.addEventListener("resize", resize);

document
  .getElementById("buyBallBtn")
  .addEventListener("click", () => buyBall("std"));

document
  .getElementById("buyHvyBtn")
  .addEventListener("click", () => buyBall("hvy"));

document
  .getElementById("buyHmBtn")
  .addEventListener("click", () => buyBall("hm"));

document.getElementById("buyMultiBtn").addEventListener("click", buyMultiplier);

import { Particle } from "./entities/Particle.js";
import { Ball } from "./entities/Ball.js";

