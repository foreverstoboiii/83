(() => {
  const canvas = document.getElementById('c');
  const ctx = canvas.getContext('2d');

  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  const NUM_PARTICLES = 32;  // количество трейлов и точек
  const heartPath = [];
  const trails = [];

  const TWO_PI = Math.PI * 2;

  // пересчёт при ресайзе
  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    heartPath.length = 0;
    createHeartPath();
  });

  // создаём точки сердца
  function createHeartPath() {
    for (let t = 0; t < TWO_PI; t += 0.2) {
      const x = width / 2 + 180 * Math.pow(Math.sin(t), 3);
      const y = height / 2 - (15 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 10;
      heartPath.push([x, y]);
    }
  }

  createHeartPath();

  // создаём частицы для трейлов
  for (let i = 0; i < NUM_PARTICLES; i++) {
    const trail = [];
    const x = Math.random() * width;
    const y = Math.random() * height;

    const hue = i / NUM_PARTICLES * 80 + 280; // цветовая палитра
    const sat = Math.random() * 40 + 60;
    const light = Math.random() * 60 + 20;

    for (let k = 0; k < NUM_PARTICLES; k++) {
      trail.push({
        x,
        y,
        vx: 0,
        vy: 0,
        radius: 1 + (1 - k / NUM_PARTICLES),
        speed: Math.random() + 1,
        target: Math.floor(Math.random() * heartPath.length),
        direction: i % 2 ? 1 : -1,
        friction: Math.random() * 0.2 + 0.7,
        color: `hsla(${~~hue},${~~sat}%,${~~light}%,0.1)`
      });
    }
    trails.push(trail);
  }

  // рендер одной частицы
  function renderParticle(p) {
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, TWO_PI);
    ctx.fill();
  }

  // основной цикл
  function loop() {
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < trails.length; i++) {
      const trail = trails[i];
      const head = trail[0];
      const targetNode = heartPath[head.target];
      const dx = head.x - targetNode[0];
      const dy = head.y - targetNode[1];
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 10) {
        if (Math.random() > 0.95) {
          head.target = Math.floor(Math.random() * heartPath.length);
        } else {
          if (Math.random() > 0.99) head.direction *= -1;
          head.target += head.direction;
          head.target %= heartPath.length;
          if (head.target < 0) head.target += heartPath.length;
        }
      }

      head.vx += -dx / dist * head.speed;
      head.vy += -dy / dist * head.speed;

      head.x += head.vx;
      head.y += head.vy;

      renderParticle(head);

      head.vx *= head.friction;
      head.vy *= head.friction;

      for (let k = 0; k < trail.length - 1; k++) {
        const p = trail[k];
        const next = trail[k + 1];
        next.x -= (next.x - p.x) * 0.7;
        next.y -= (next.y - p.y) * 0.7;
        renderParticle(next);
      }
    }

    requestAnimationFrame(loop);
  }

  loop();
})();
