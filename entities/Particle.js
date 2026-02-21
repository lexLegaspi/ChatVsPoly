export class Particle {
    constructor(x, y, color, options = {}) {
        this.x = x;
        this.y = y;
        this.color = color;

        this.size = options.size || 3;
        this.life = options.life || 1.0;
        this.fadeSpeed = options.fadeSpeed || 0.03;

        const speed = options.speed || 4;

        this.vx = (Math.random() - 0.5) * speed;
        this.vy = (Math.random() - 0.5) * speed;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= this.fadeSpeed;
    }

    draw(ctx) {
        ctx.globalAlpha = Math.max(this.life, 0);
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }
}