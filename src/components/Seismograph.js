import React, { useEffect, useRef } from "react";

const SPEED = 110; // kâğıdın saniyede aldığı piksel
const RANGE = 34;

// Ana binanın çatı hareketini kayan kâğıda çizer.
function Seismograph({ street, className = "" }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    let points = []; // [toplam yol, ötelenme]
    let travel = 0;

    const draw = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width) return;
      const ratio = window.devicePixelRatio || 1;
      if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      }
      const context = canvas.getContext("2d");
      const color = getComputedStyle(canvas).color;
      const middle = height / 2;
      const scale = (middle - 5) / RANGE;
      const pen = width - 8;
      const yOf = (value) => middle + Math.max(-RANGE, Math.min(RANGE, value)) * scale;
      const tip = points.length ? yOf(points[points.length - 1][1]) : middle;

      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      context.strokeStyle = color;
      context.lineWidth = 2;
      context.lineJoin = "round";
      context.beginPath();
      context.moveTo(0, middle);
      if (points.length) context.lineTo(Math.max(0, pen - (travel - points[0][0])), middle);
      points.forEach(([at, value]) => context.lineTo(pen - (travel - at), yOf(value)));
      context.lineTo(pen, tip);
      context.stroke();

      context.fillStyle = color;
      context.beginPath();
      context.arc(pen, tip, 5, 0, Math.PI * 2);
      context.fill();
    };

    draw();
    window.addEventListener("resize", draw);
    const unsubscribe = street.onFrame((seconds, roof) => {
      travel += seconds * SPEED;
      points.push([travel, roof]);
      const oldest = travel - canvas.clientWidth - 20;
      if (points[0][0] < oldest) points = points.filter(([at]) => at >= oldest);
      draw();
    });
    return () => {
      unsubscribe();
      window.removeEventListener("resize", draw);
    };
  }, [street]);

  return <canvas ref={canvasRef} className={`seismograph ${className}`} aria-hidden="true" />;
}

export default Seismograph;
