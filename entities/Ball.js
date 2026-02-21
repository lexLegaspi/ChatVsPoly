export class Ball {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.type = type;
    this.radius = type === "hvy" ? 6 : 3;
    this.speed = type === "hm" ? 4 : type === "hvy" ? 4.5 : 6.5;
    const angle = -Math.PI / 2 + (Math.random() - 0.5);
    this.dx = Math.cos(angle) * this.speed;
    this.dy = Math.sin(angle) * this.speed;
    this.isHomingActive = true;
  }
  move(state) {
    if (this.type === "hm" && this.isHomingActive) this.applyHoming();
    this.x += this.dx;
    this.y += this.dy;
    const b = {
      l: state.margin,
      r: state.canvas.width - state.margin,
      t: state.margin + 40,
      bot: state.canvas.height - 180,
    };

    if (this.x < b.l) {
      this.dx = Math.abs(this.dx);
      this.x = b.l;
      if (this.type === "hm") this.isHomingActive = true;
    }
    if (this.x > b.r) {
      this.dx = -Math.abs(this.dx);
      this.x = b.r;
      if (this.type === "hm") this.isHomingActive = true;
    }
    if (this.y < b.t) {
      this.dy = Math.abs(this.dy);
      this.y = b.t;
      if (this.type === "hm") this.isHomingActive = true;
    }
    if (this.y > b.bot) {
      this.dy = -Math.abs(this.dy);
      this.y = b.bot;
      if (this.type === "hm") this.isHomingActive = true;
    }

    const dmg = this.type === "hvy" ? state.hvyDmg : state.stdDmg;
    for (let s of state.shapes) {
      if (!s.active) continue;
      if (Math.hypot(this.x - s.x, this.y - s.y) < s.size + this.radius) {
        const angle = Math.atan2(this.y - s.y, this.x - s.x);
        this.dx = Math.cos(angle) * this.speed;
        this.dy = Math.sin(angle) * this.speed;
        if (this.type === "hm") this.isHomingActive = false;
        state.applyDamage(s, dmg);
        break;
      }
    }
  }
  applyHoming() {
    let nearest = null;
    let minDist = Infinity;
    shapes.forEach((s) => {
      if (!s.active) return;
      let d = Math.hypot(this.x - s.x, this.y - s.y);
      if (d < minDist) {
        minDist = d;
        nearest = s;
      }
    });
    if (nearest) {
      const angle = Math.atan2(nearest.y - this.y, nearest.x - this.x);
      this.dx = this.dx * 0.9 + Math.cos(angle) * this.speed * 0.1;
      this.dy = this.dy * 0.9 + Math.sin(angle) * this.speed * 0.1;
    }
  }
  draw(ctx) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);

    ctx.fillStyle =
      this.type === "hvy" ? "#f0f" : this.type === "hm" ? "#ff0" : "#0ff";

    ctx.fill();
  }
}
