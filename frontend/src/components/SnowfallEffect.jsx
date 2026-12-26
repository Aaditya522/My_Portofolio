import React, { useEffect, useRef } from "react";

/**
 * SnowfallEffect
 * Full-viewport fixed HTML5 Canvas snowfall overlay for the portfolio landing page.
 * Strictly uses the portfolio's two-color palette:
 *   - Warm Ivory Cream (#FFF0DC) for snowflakes & accumulated snowdrifts
 *   - Deep Crimson Burgundy (#4A010F) subtle hairline rim so the snowbank stays
 *     defined when scrolled over inverted ivory sections.
 */
export default function SnowfallEffect() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Respect user's reduced-motion preference
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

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

    // Seed a tiny natural starter dusting so the bottom drift feels organic immediately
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

    // Create snowflakes with varied depth layers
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

    // Deposit a landed flake smoothly into neighboring heightmap bins
    const depositSnow = (x, radius) => {
      const center = Math.round(x / binWidth);
      const spread = mobile ? 5 : 7;
      const amount = radius * (mobile ? 0.34 : 0.42);
      const maxH = getMaxBankHeight();

      for (let offset = -spread; offset <= spread; offset++) {
        const idx = center + offset;
        if (idx >= 0 && idx < numBins) {
          const weight = Math.exp(-(offset * offset) / (spread * spread * 0.45));
          // Slight natural curve so edges taper softly but center collects deeper
          const edgeFactor =
            0.78 + 0.22 * Math.sin((idx / Math.max(1, numBins - 1)) * Math.PI);
          snowBank[idx] = Math.min(maxH, snowBank[idx] + amount * weight * edgeFactor);
        }
      }
    };

    // Subtle smoothing/avalanche pass for pillowy rolling snowdrifts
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

    // Track subtle pointer breeze near the bottom snowbank on desktop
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

      // Build smooth quadratic path along the top contour of the snowbank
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

      // Soft upper powder halo strictly in Warm Ivory Cream (#FFF0DC)
      tracePath(3);
      ctx.fillStyle = "rgba(255, 240, 220, 0.28)";
      ctx.fill();

      // Main solid accumulated snowdrift (#FFF0DC)
      tracePath(0);
      ctx.fillStyle = "rgba(255, 240, 220, 0.96)";
      ctx.fill();

      // Subtle burgundy hairline crest so the snowbank remains visible over ivory bands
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

        // Gentle breeze deflecting flakes near the cursor (desktop only)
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

        // Wrap horizontally
        if (f.x < -10) f.x = width + 10;
        if (f.x > width + 10) f.x = -10;

        // Check collision with collected snowbank at bottom of viewport
        const binIdx = Math.min(numBins - 1, Math.max(0, Math.round(f.x / binWidth)));
        const surfaceY = height - snowBank[binIdx];

        if (f.y + f.r * 0.6 >= surfaceY) {
          depositSnow(f.x, f.r);
          // Respawn flake cleanly at the top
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
