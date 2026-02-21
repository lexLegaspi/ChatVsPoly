export class Shape {
  constructor(x, y, sides, baseHP) {
    this.x = x;
    this.y = y;
    this.sides = sides;
    this.size = 18;
    this.hp = baseHP * sides;
    this.active = true;
    this.isMoneyBrick = Math.random() > 0.9;
  }

  draw(ctx) {
    if (!this.active) return;

    ctx.beginPath();
    for (let i = 0; i < this.sides; i++) {
      const angle = (i / this.sides) * Math.PI * 2;
      ctx.lineTo(
        this.x + this.size * Math.cos(angle),
        this.y + this.size * Math.sin(angle),
      );
    }
    ctx.closePath();

    if (this.isMoneyBrick) {
      ctx.strokeStyle = "#ff0066";
      ctx.shadowBlur = 10;
      ctx.shadowColor = "#ff0066";
    } else {
      ctx.strokeStyle = `hsl(${this.sides * 60}, 80%, 50%)`;
      ctx.shadowBlur = 0;
    }

    ctx.lineWidth = this.sides - 1;
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.fillStyle = "#fff";
    ctx.font = "bold 9px Arial";
    ctx.textAlign = "center";

    const text = this.isMoneyBrick ? "$" : Math.ceil(this.hp);
    ctx.fillText(text, this.x, this.y + 4);
  }

  takeDamage(amount, context) {
    if (!this.active) return;

    const actualDmg = Math.min(this.hp, amount);
    this.hp -= actualDmg;

    // income
    context.money.value += actualDmg * context.incomeMult.value;

    // small hit particles
    for (let i = 0; i < 6; i++) {
      context.particles.push(context.createHitParticle(this.x, this.y));
    }

    if (this.hp <= 0) {
      this.active = false;

      for (let i = 0; i < 25; i++) {
        context.particles.push(
          context.createDestroyParticle(this.x, this.y, this.sides),
        );
      }

      context.onShapeDestroyed();
    }
  }
}
