import { useEffect, useRef, useState } from "react";

export default function NeuralBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  // Use ResizeObserver for responsive sizing
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setDimensions({ width, height });
      }
    });

    resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Retina display optimization
    const dpr = window.devicePixelRatio || 1;
    canvas.width = dimensions.width * dpr;
    canvas.height = dimensions.height * dpr;
    ctx.scale(dpr, dpr);

    // Setup 28 neural nodes arranged in layers
    // Layer 0 (Input): 8 nodes
    // Layer 1 (Hidden 1): 8 nodes
    // Layer 2 (Hidden 2): 7 nodes
    // Layer 3 (Output): 5 nodes
    // Total = 8 + 8 + 7 + 5 = 28 nodes
    const layerCounts = [8, 8, 7, 5];
    interface Node {
      x: number;
      y: number;
      targetY: number;
      layer: number;
      index: number;
      pulseOffset: number;
      glowIntensity: number;
    }

    const nodes: Node[] = [];
    const w = dimensions.width;
    const h = dimensions.height;

    // Distribute nodes beautifully across layers
    layerCounts.forEach((count, lIdx) => {
      const layerX = w * 0.15 + (w * 0.7) * (lIdx / (layerCounts.length - 1));
      for (let i = 0; i < count; i++) {
        // Distribute vertically
        const yOffset = h * 0.12;
        const availableHeight = h - yOffset * 2;
        const nodeY = yOffset + availableHeight * (i / (count - 1 || 1));
        
        nodes.push({
          x: layerX,
          y: nodeY,
          targetY: nodeY,
          layer: lIdx,
          index: i,
          pulseOffset: Math.random() * Math.PI * 2,
          glowIntensity: 0.5 + Math.random() * 0.5,
        });
      }
    });

    // Setup 50 secondary floating particles
    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
    }
    const particles: Particle[] = [];
    for (let i = 0; i < 50; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        size: Math.random() * 2 + 1,
        alpha: Math.random() * 0.4 + 0.1,
      });
    }

    let animationId: number;
    let time = 0;

    const draw = () => {
      time += 0.015;
      ctx.clearRect(0, 0, w, h);

      // 1. Draw elegant dark matrix background gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, "#030712"); // dark lead
      bgGrad.addColorStop(0.5, "#090d1f"); // neural navy
      bgGrad.addColorStop(1, "#020617"); // midnight slate
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Draw active subtle grid lines
      ctx.strokeStyle = "rgba(99, 102, 241, 0.03)";
      ctx.lineWidth = 1;
      const gridSize = 60;
      for (let x = 0; x < w; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Update and draw floating particles
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        // Bounce/Wrap boundaries
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(129, 140, 248, ${p.alpha})`;
        ctx.fill();
      });

      // 2. Draw Synapses / Connection lines (Layer to Layer)
      // Pulsing connection lines between adjacent layers
      ctx.lineWidth = 0.8;
      for (let i = 0; i < nodes.length; i++) {
        const nodeA = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const nodeB = nodes[j];
          // Only connect if Node B is in the next immediate layer
          if (nodeB.layer === nodeA.layer + 1) {
            // Distance check to prevent connections crossing way too far vertical space
            const verticalDist = Math.abs(nodeA.y - nodeB.y);
            if (verticalDist < h * 0.45) {
              const alphaBase = 0.08 - (verticalDist / h) * 0.1;
              const connAlpha = Math.max(0.01, alphaBase);

              // Pulsing signal traveling along connection line
              const pathProgress = (time + nodeA.pulseOffset) % 1;
              
              // Base Synapse Line
              ctx.strokeStyle = `rgba(99, 102, 241, ${connAlpha})`;
              ctx.beginPath();
              ctx.moveTo(nodeA.x, nodeA.y);
              ctx.lineTo(nodeB.x, nodeB.y);
              ctx.stroke();

              // Glowing signal traveling along connection lines
              const signalX = nodeA.x + (nodeB.x - nodeA.x) * pathProgress;
              const signalY = nodeA.y + (nodeB.y - nodeA.y) * pathProgress;

              ctx.beginPath();
              ctx.arc(signalX, signalY, 1.5, 0, Math.PI * 2);
              ctx.fillStyle = "rgba(14, 165, 233, 0.6)"; // glowing sky-blue signal
              ctx.fill();
            }
          }
        }
      }

      // 3. Draw 28 Neural nodes with glowing halo
      nodes.forEach((n) => {
        const breathe = Math.sin(time * 2 + n.pulseOffset);
        const radius = 5 + breathe * 0.8;
        const outerGlow = 14 + breathe * 4;

        // Draw radial glowing gradient
        const nodeGlow = ctx.createRadialGradient(n.x, n.y, 1, n.x, n.y, outerGlow);
        // Vary color based on layer for beautiful visual diversity
        let colorTheme = "99, 102, 241"; // Indigo (Input)
        if (n.layer === 1) colorTheme = "168, 85, 247"; // Purple (Hidden 1)
        if (n.layer === 2) colorTheme = "236, 72, 153"; // Pink / Fuchsia (Hidden 2)
        if (n.layer === 3) colorTheme = "14, 165, 233"; // Sky Blue (Output)

        nodeGlow.addColorStop(0, `rgba(${colorTheme}, 1)`);
        nodeGlow.addColorStop(0.2, `rgba(${colorTheme}, 0.5)`);
        nodeGlow.addColorStop(1, `rgba(${colorTheme}, 0)`);

        ctx.fillStyle = nodeGlow;
        ctx.beginPath();
        ctx.arc(n.x, n.y, outerGlow, 0, Math.PI * 2);
        ctx.fill();

        // Inner solid core node
        ctx.beginPath();
        ctx.arc(n.x, n.y, radius - 1.5, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = `rgba(${colorTheme}, 0.8)`;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0; // reset shadow
      });

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [dimensions]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full -z-10 overflow-hidden pointer-events-none"
      id="neural-canvas-container"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
