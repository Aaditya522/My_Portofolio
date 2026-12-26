import React, { useEffect, useRef } from "react";

/**
 * SnowfallEffect
 * Full-viewport fixed HTML5 Canvas snowfall overlay for the portfolio landing page.
 * Strictly uses the portfolio's two-color palette:
 *   - Warm Ivory Cream (#FFF0DC) for snowflakes, accumulated snowdrifts, puffs & accents
 *   - Deep Crimson Burgundy (#4A010F) for the snow cleaner's winter coat & crisp rim
 *
 * Every 15 seconds, a cute animated winter snow-cleaner character glides across the
 * bottom of the screen pushing a shovel, smoothly clearing the accumulated snowbank
 * and kicking up soft ivory snow puffs.
 */
export default function SnowfallEffect() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    const BURGUNDY = "#4A010F";
    const IVORY = "#FFF0DC";
    const CLEANER_INTERVAL_MS = 15000;

    let animationFrameId;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const isMobile = () =>
      width <= 768 ||
      window.matchMedia("(hover: none)").matches ||
      window.matchMedia("(pointer: coarse)").matches;

    let mobile = isMobile();
    const binWidth = 5;
    let numBins = Math.ceil(width / binWidth) + 1;
    let snowBank = new Float32Array(numBins);

    const seedInitialDrift = () => {
      for (let i = 0; i < numBins; i++) {
        const t = i / numBins;
        snowBank[i] =
          3.5 +
          Math.sin(t * Math.PI * 5) * 1.4 +
          Math.sin(t * Math.PI * 13) * 0.7;
      }
    };

    const getMaxBankHeight = () => (mobile ? 34 : 58);

    const resize = (preserveBank = true) => {
      const prevBank = preserveBank ? snowBank : null;
      const prevBins = numBins;

      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      mobile = isMobile();

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      numBins = Math.ceil(width / binWidth) + 1;
      snowBank = new Float32Array(numBins);

      if (prevBank && prevBins > 1) {
        const maxH = getMaxBankHeight();
        for (let i = 0; i < numBins; i++) {
          const srcPos = (i / Math.max(1, numBins - 1)) * (prevBins - 1);
          const idx = Math.floor(srcPos);
          const frac = srcPos - idx;
          const a = prevBank[idx] || 0;
          const b = prevBank[Math.min(idx + 1, prevBins - 1)] || a;
          snowBank[i] = Math.min(maxH, a + (b - a) * frac);
        }
      } else {
        seedInitialDrift();
      }
    };

    const onResize = () => resize(true);
    resize(false);
    window.addEventListener("resize", onResize, { passive: true });

    // Snowflakes
    const createFlake = (randomY = false) => {
      const radius = mobile
        ? 1.1 + Math.random() * 2.1
        : 1.2 + Math.random() * 2.8;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -10 - Math.random() * 60,
        r: radius,
        speedY: 0.45 + radius * 0.34 + Math.random() * 0.25,
        driftSpeed: 0.4 + Math.random() * 0.7,
        driftPhase: Math.random() * Math.PI * 2,
        driftAmp: 0.35 + Math.random() * 0.65,
        opacity: 0.38 + Math.min(0.57, (radius / 4) * 0.6),
      };
    };

    const flakeCount = mobile ? 45 : 115;
    const flakes = Array.from({ length: flakeCount }, () => createFlake(true));

    // Snow puffs kicked up by the cleaner's shovel
    const puffs = [];
    const spawnPuff = (x, y, dir, amount = 1) => {
      const count = Math.min(3, Math.ceil(amount));
      for (let i = 0; i < count; i++) {
        if (puffs.length > 90) puffs.shift();
        puffs.push({
          x: x + (Math.random() - 0.5) * 8,
          y: y - Math.random() * 6,
          vx: dir * (1.2 + Math.random() * 2.2) + (Math.random() - 0.5) * 0.8,
          vy: -(1.4 + Math.random() * 2.4),
          r: 1.8 + Math.random() * 3.0,
          life: 1,
          decay: 0.02 + Math.random() * 0.022,
        });
      }
    };

    // Snowbank helpers
    const depositSnow = (x, radius) => {
      const center = Math.round(x / binWidth);
      const spread = mobile ? 5 : 7;
      const amount = radius * (mobile ? 0.34 : 0.42);
      const maxH = getMaxBankHeight();

      for (let offset = -spread; offset <= spread; offset++) {
        const idx = center + offset;
        if (idx >= 0 && idx < numBins) {
          const weight = Math.exp(-(offset * offset) / (spread * spread * 0.45));
          const edgeFactor =
            0.78 + 0.22 * Math.sin((idx / Math.max(1, numBins - 1)) * Math.PI);
          snowBank[idx] = Math.min(maxH, snowBank[idx] + amount * weight * edgeFactor);
        }
      }
    };

    const relaxSnowBank = () => {
      const maxDiff = 1.65;
      for (let i = 0; i < numBins - 1; i++) {
        const diff = snowBank[i] - snowBank[i + 1];
        if (diff > maxDiff) {
          const shift = (diff - maxDiff) * 0.25;
          snowBank[i] -= shift;
          snowBank[i + 1] += shift;
        } else if (diff < -maxDiff) {
          const shift = (-diff - maxDiff) * 0.25;
          snowBank[i] += shift;
          snowBank[i + 1] -= shift;
        }
      }
    };

    // Snow Cleaner Character State (runs every 15s, alternating left->right and right->left)
    const cleaner = {
      active: false,
      x: -120,
      dir: 1, // 1 = left-to-right, -1 = right-to-left
      nextSpawnAt: performance.now() + CLEANER_INTERVAL_MS,
      stride: 0,
      scoopPile: 0, // growing snow pile carried on the shovel blade
    };

    const updateAndDrawCleaner = (dt, elapsed) => {
      const now = performance.now();

      if (!cleaner.active) {
        if (now >= cleaner.nextSpawnAt) {
          cleaner.active = true;
          cleaner.dir = -cleaner.dir; // first pass starts right->left or left->right nicely
          // Start first pass left-to-right
          if (cleaner.nextSpawnAt < now + 1 && cleaner.scoopPile === 0 && cleaner.stride === 0) {
            cleaner.dir = 1;
          }
          cleaner.x = cleaner.dir === 1 ? -70 : width + 70;
          cleaner.scoopPile = 0;
        } else {
          return;
        }
      }

      const scale = mobile ? 0.88 : 1.05;
      // Steady pleasant speed across screen (~6-7s on desktop, ~4s on mobile)
      const baseSpeed = mobile ? 1.8 : 2.35;
      const vx = cleaner.dir * baseSpeed * dt;
      const prevX = cleaner.x;
      cleaner.x += vx;
      cleaner.stride += 0.21 * dt * (baseSpeed / 2.2);

      // Blade position ahead of the character
      const bladeOffset = 28 * scale;
      const bladeX = cleaner.x + cleaner.dir * bladeOffset;

      // Smoothly clear snowbank under the swept segment from prevBlade -> bladeX
      const prevBladeX = prevX + cleaner.dir * bladeOffset;
      const minX = Math.min(prevBladeX, bladeX) - 4;
      const maxX = Math.max(prevBladeX, bladeX) + 4;
      const startBin = Math.max(0, Math.floor(minX / binWidth));
      const endBin = Math.min(numBins - 1, Math.ceil(maxX / binWidth));
      const residual = 1.5;

      let clearedThisFrame = 0;
      for (let i = startBin; i <= endBin; i++) {
        if (snowBank[i] > residual) {
          const removed = snowBank[i] - residual;
          snowBank[i] = residual;
          clearedThisFrame += removed;
        }
      }

      if (clearedThisFrame > 0.2) {
        cleaner.scoopPile = Math.min(18, cleaner.scoopPile + clearedThisFrame * 0.055);
        spawnPuff(bladeX, height - Math.min(18, clearedThisFrame * 0.6 + 4), cleaner.dir, clearedThisFrame * 0.08);
      } else {
        cleaner.scoopPile = Math.max(0, cleaner.scoopPile - 0.04 * dt);
      }

      // Draw the cute bundled-up winter snow cleaner character
      const bob = Math.abs(Math.sin(cleaner.stride)) * 2.8;
      const footSwing = Math.sin(cleaner.stride) * 7;
      const groundY = height - 1;

      ctx.save();
      ctx.translate(cleaner.x, groundY - bob);
      ctx.scale(cleaner.dir * scale, scale);

      // Crisp helper style: burgundy body with ivory outline so it pops on ANY background
      const drawOutline = () => {
        ctx.strokeStyle = IVORY;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      };

      // --- Soft contact shadow on the ground ---
      ctx.beginPath();
      ctx.ellipse(2, bob, 16, 2.6, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(74, 1, 15, 0.28)";
      ctx.fill();

      // --- Back Leg & Boot ---
      ctx.save();
      ctx.translate(-3, -15);
      ctx.rotate((-footSwing * Math.PI) / 180 * 3.2);
      ctx.beginPath();
      ctx.roundRect(-3.5, 0, 7, 12, 3);
      ctx.fillStyle = BURGUNDY;
      ctx.fill();
      drawOutline();
      // Boot
      ctx.beginPath();
      ctx.roundRect(-3.5, 10, 10, 5.5, 2.5);
      ctx.fillStyle = IVORY;
      ctx.fill();
      ctx.strokeStyle = BURGUNDY;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();

      // --- Front Leg & Boot ---
      ctx.save();
      ctx.translate(3, -15);
      ctx.rotate((footSwing * Math.PI) / 180 * 3.2);
      ctx.beginPath();
      ctx.roundRect(-3.5, 0, 7, 12, 3);
      ctx.fillStyle = BURGUNDY;
      ctx.fill();
      drawOutline();
      // Boot
      ctx.beginPath();
      ctx.roundRect(-3.5, 10, 10, 5.5, 2.5);
      ctx.fillStyle = IVORY;
      ctx.fill();
      ctx.strokeStyle = BURGUNDY;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();

      // --- Flowing Winter Scarf Tail (flutters behind) ---
      const flutter = Math.sin(elapsed * 9 + cleaner.stride) * 4;
      ctx.beginPath();
      ctx.moveTo(-4, -33);
      ctx.quadraticCurveTo(-15, -31 + flutter * 0.5, -23, -25 + flutter);
      ctx.lineTo(-21, -20 + flutter);
      ctx.quadraticCurveTo(-12, -26 + flutter * 0.5, -3, -29);
      ctx.closePath();
      ctx.fillStyle = IVORY;
      ctx.fill();
      ctx.strokeStyle = BURGUNDY;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // --- Cozy Winter Coat Torso ---
      ctx.beginPath();
      ctx.moveTo(-9, -33);
      ctx.lineTo(9, -33);
      ctx.quadraticCurveTo(13, -16, 11, -13);
      ctx.lineTo(-11, -13);
      ctx.quadraticCurveTo(-13, -16, -9, -33);
      ctx.closePath();
      ctx.fillStyle = BURGUNDY;
      ctx.fill();
      drawOutline();

      // Coat ivory fur hem trim
      ctx.beginPath();
      ctx.roundRect(-11.5, -15.5, 23, 4, 2);
      ctx.fillStyle = IVORY;
      ctx.fill();

      // Scarf collar wrap
      ctx.beginPath();
      ctx.roundRect(-9.5, -35.5, 19, 5.5, 2.5);
      ctx.fillStyle = IVORY;
      ctx.fill();
      ctx.strokeStyle = BURGUNDY;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // --- Head (Warm Ivory) ---
      ctx.beginPath();
      ctx.arc(1, -43, 9.5, 0, Math.PI * 2);
      ctx.fillStyle = IVORY;
      ctx.fill();
      ctx.strokeStyle = BURGUNDY;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Friendly eye & smile
      ctx.fillStyle = BURGUNDY;
      ctx.beginPath();
      ctx.arc(5, -43.5, 1.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(4.8, -40.2, 2.6, 0.15, Math.PI * 0.72);
      ctx.strokeStyle = BURGUNDY;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // --- Cozy Winter Beanie Hat ---
      ctx.beginPath();
      ctx.arc(0.5, -45.5, 9.8, Math.PI * 0.98, Math.PI * 0.04, false);
      ctx.closePath();
      ctx.fillStyle = BURGUNDY;
      ctx.fill();
      drawOutline();

      // Beanie brim
      ctx.beginPath();
      ctx.roundRect(-9.5, -47.5, 20, 4.5, 2.2);
      ctx.fillStyle = IVORY;
      ctx.fill();
      ctx.strokeStyle = BURGUNDY;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Bobbing pom-pom on beanie tip
      ctx.beginPath();
      ctx.arc(-4.5, -54.5 + Math.sin(cleaner.stride * 2) * 1.1, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = IVORY;
      ctx.fill();
      ctx.strokeStyle = BURGUNDY;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // --- Snow Shovel Handle & Pushing Arm ---
      ctx.beginPath();
      ctx.moveTo(4, -27);
      ctx.lineTo(27, -8);
      ctx.strokeStyle = IVORY;
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.strokeStyle = BURGUNDY;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Arm reaching forward to hold shovel handle
      ctx.beginPath();
      ctx.moveTo(4, -29);
      ctx.lineTo(15, -20);
      ctx.strokeStyle = BURGUNDY;
      ctx.lineWidth = 6.2;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.strokeStyle = IVORY;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Mitten hand on handle
      ctx.beginPath();
      ctx.arc(15, -20, 3.3, 0, Math.PI * 2);
      ctx.fillStyle = IVORY;
      ctx.fill();
      ctx.strokeStyle = BURGUNDY;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // --- Curved Snow Shovel Blade ---
      ctx.beginPath();
      ctx.moveTo(23, -15);
      ctx.quadraticCurveTo(26, -6, 32, -1 + bob * 0.4);
      ctx.lineTo(25, -0.5 + bob * 0.4);
      ctx.quadraticCurveTo(20, -6, 20, -14);
      ctx.closePath();
      ctx.fillStyle = BURGUNDY;
      ctx.fill();
      drawOutline();

      // --- Fluffy Scooped Snow Pile Ahead of Blade ---
      if (cleaner.scoopPile > 0.5) {
        const pSize = Math.min(13, 4 + cleaner.scoopPile * 0.6);
        ctx.beginPath();
        ctx.arc(32, -pSize * 0.3 + bob * 0.3, pSize * 0.68, Math.PI, 0, false);
        ctx.arc(36 + pSize * 0.25, -pSize * 0.15 + bob * 0.3, pSize * 0.5, Math.PI, 0, false);
        ctx.closePath();
        ctx.fillStyle = IVORY;
        ctx.fill();
        ctx.strokeStyle = "rgba(74, 1, 15, 0.22)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.restore();

      // Exit off-screen and schedule next pass in 15 seconds
      if (
        (cleaner.dir === 1 && cleaner.x > width + 85) ||
        (cleaner.dir === -1 && cleaner.x < -85)
      ) {
        cleaner.active = false;
        cleaner.nextSpawnAt = now + CLEANER_INTERVAL_MS;
      }
    };

    const drawPuffs = (dt) => {
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 0.12 * dt; // gentle gravity
        p.life -= p.decay * dt;

        if (p.life <= 0) {
          puffs.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (0.6 + p.life * 0.5), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 240, 220, ${p.life * 0.9})`;
        ctx.fill();
      }
    };

    // Subtle pointer breeze near falling flakes on desktop
    const pointer = { x: -9999, y: -9999 };
    const handlePointerMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const handlePointerLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    if (!mobile) {
      window.addEventListener("mousemove", handlePointerMove, { passive: true });
      document.addEventListener("mouseleave", handlePointerLeave);
    }

    const drawSnowBank = () => {
      if (numBins < 2) return;

      const tracePath = (offsetY = 0) => {
        ctx.beginPath();
        ctx.moveTo(0, height + 2);
        ctx.lineTo(0, height - snowBank[0] - offsetY);

        for (let i = 0; i < numBins - 1; i++) {
          const x1 = i * binWidth;
          const y1 = height - snowBank[i] - offsetY;
          const x2 = (i + 1) * binWidth;
          const y2 = height - snowBank[i + 1] - offsetY;
          const midX = (x1 + x2) * 0.5;
          const midY = (y1 + y2) * 0.5;
          ctx.quadraticCurveTo(x1, y1, midX, midY);
        }

        const lastX = (numBins - 1) * binWidth;
        const lastY = height - snowBank[numBins - 1] - offsetY;
        ctx.lineTo(lastX, lastY);
        ctx.lineTo(width + 2, lastY);
        ctx.lineTo(width + 2, height + 2);
        ctx.closePath();
      };

      tracePath(3);
      ctx.fillStyle = "rgba(255, 240, 220, 0.28)";
      ctx.fill();

      tracePath(0);
      ctx.fillStyle = "rgba(255, 240, 220, 0.96)";
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, height - snowBank[0]);
      for (let i = 0; i < numBins - 1; i++) {
        const x1 = i * binWidth;
        const y1 = height - snowBank[i];
        const x2 = (i + 1) * binWidth;
        const y2 = height - snowBank[i + 1];
        const midX = (x1 + x2) * 0.5;
        const midY = (y1 + y2) * 0.5;
        ctx.quadraticCurveTo(x1, y1, midX, midY);
      }
      ctx.strokeStyle = "rgba(74, 1, 15, 0.16)";
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    let lastTime = performance.now();

    const animate = (now) => {
      const dt = Math.min((now - lastTime) / 16.6667, 2.5);
      lastTime = now;
      const elapsed = now * 0.001;

      ctx.clearRect(0, 0, width, height);

      // Update & draw falling snowflakes
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];

        f.y += f.speedY * dt;
        f.x += Math.sin(elapsed * f.driftSpeed + f.driftPhase) * f.driftAmp * dt;

        if (!mobile) {
          const dx = f.x - pointer.x;
          const dy = f.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 6400 && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const push = (1 - dist / 80) * 1.4 * dt;
            f.x += (dx / dist) * push;
          }
        }

        if (f.x < -10) f.x = width + 10;
        if (f.x > width + 10) f.x = -10;

        const binIdx = Math.min(numBins - 1, Math.max(0, Math.round(f.x / binWidth)));
        const surfaceY = height - snowBank[binIdx];

        if (f.y + f.r * 0.6 >= surfaceY) {
          depositSnow(f.x, f.r);
          const fresh = createFlake(false);
          f.x = fresh.x;
          f.y = fresh.y;
          f.r = fresh.r;
          f.speedY = fresh.speedY;
          f.driftSpeed = fresh.driftSpeed;
          f.driftPhase = fresh.driftPhase;
          f.driftAmp = fresh.driftAmp;
          f.opacity = fresh.opacity;
          continue;
        }

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 240, 220, ${f.opacity})`;
        ctx.fill();
      }

      relaxSnowBank();
      drawSnowBank();
      drawPuffs(dt);
      updateAndDrawCleaner(dt, elapsed);

      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", onResize);
      if (!mobile) {
        window.removeEventListener("mousemove", handlePointerMove);
        document.removeEventListener("mouseleave", handlePointerLeave);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-30 block w-full h-full"
    />
  );
}
