import React, { useEffect, useRef, useState } from "react";

export default function CustomCursor() {
  const canvasRef = useRef(null);
  const [position, setPosition] = useState({ x: -200, y: -200 });
  const [isHovered, setIsHovered] = useState(false);
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Enable only on non-touch desktop screens
    if (window.matchMedia("(pointer: coarse)").matches) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let animationFrameId;
    let points = [];
    const MAX_POINTS = 35; // Trail length

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    let mouseX = -200;
    let mouseY = -200;

    const onMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setPosition({ x: mouseX, y: mouseY });
      if (!isVisible) setIsVisible(true);

      // Add new fluid trail point
      points.push({
        x: mouseX,
        y: mouseY,
        vx: 0,
        vy: 0,
        life: 1.0,
      });

      // Hover check for interactive elements
      const target = e.target;
      const isInteractive = target.closest(
        "a, button, input, textarea, select, [role='button'], .interactive-hover"
      );
      setIsHovered(!!isInteractive);
    };

    const onMouseDown = () => setIsMouseDown(true);
    const onMouseUp = () => setIsMouseDown(false);
    const onMouseLeave = () => setIsVisible(false);

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    document.addEventListener("mouseleave", onMouseLeave);

    // Fluid motion trail rendering loop
    const renderTrail = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Keep points bounded
      if (points.length > MAX_POINTS) {
        points.shift();
      }

      // Decay points and apply fluid physics
      for (let i = 0; i < points.length; i++) {
        const pt = points[i];
        pt.life -= 0.025; // Fade rate
        pt.x += (Math.random() - 0.5) * 0.4;
        pt.y += (Math.random() - 0.5) * 0.4;
      }

      points = points.filter((p) => p.life > 0);

      // Draw fluid Warm Ivory ribbon trail (#FFF0DC)
      if (points.length > 2) {
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);

        for (let i = 1; i < points.length - 1; i++) {
          const xc = (points[i].x + points[i + 1].x) / 2;
          const yc = (points[i].y + points[i + 1].y) / 2;
          ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
        }

        ctx.lineTo(points[points.length - 1].x, points[points.length - 1].y);

        // Warm Ivory Cream Alpha Gradient (strictly #FFF0DC)
        const headPt = points[points.length - 1];
        const tailPt = points[0];
        const gradient = ctx.createLinearGradient(tailPt.x, tailPt.y, headPt.x, headPt.y);

        gradient.addColorStop(0, "rgba(255, 240, 220, 0)");
        gradient.addColorStop(0.35, "rgba(255, 240, 220, 0.16)");
        gradient.addColorStop(0.75, "rgba(255, 240, 220, 0.38)");
        gradient.addColorStop(1, "rgba(255, 240, 220, 0.62)");

        ctx.strokeStyle = gradient;
        ctx.lineWidth = isHovered ? 22 : 14;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // Soft Warm Ivory Glow
        ctx.shadowColor = "rgba(255, 240, 220, 0.55)";
        ctx.shadowBlur = isHovered ? 26 : 16;

        ctx.stroke();

        // Draw fluid inner core highlight line
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length - 1; i++) {
          const xc = (points[i].x + points[i + 1].x) / 2;
          const yc = (points[i].y + points[i + 1].y) / 2;
          ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
        }
        ctx.strokeStyle = "rgba(255, 240, 220, 0.5)";
        ctx.lineWidth = isHovered ? 4 : 2.5;
        ctx.shadowBlur = 0;
        ctx.stroke();
      }

      animationFrameId = requestAnimationFrame(renderTrail);
    };

    renderTrail();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("mouseleave", onMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isVisible, isHovered]);

  if (!isVisible) return null;

  return (
    <>
      {/* HTML5 Canvas for Green Fluid Motion Ribbon Trail */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-40 hidden md:block"
      />

      {/* Crisp Pointer Arrow Head */}
      <div
        className={`fixed top-0 left-0 pointer-events-none z-50 transition-transform duration-75 ease-out hidden md:block ${
          isHovered ? "scale-125" : isMouseDown ? "scale-90" : "scale-100"
        }`}
        style={{
          transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
        }}
      >
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-md -ml-1 -mt-1"
        >
          <path
            d="M3 3L10.5 21L13.8 13.8L21 10.5L3 3Z"
            fill="#FFF0DC"
            stroke="#790B13"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </>
  );
}
