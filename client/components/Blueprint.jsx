import { useEffect, useRef } from "react";

// An axonometric drawing of the studio, projected from a small 3D floor plan.
export default function Blueprint() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const draw = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      const ratio = window.devicePixelRatio || 1;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      const g = canvas.getContext("2d");
      if (!g) return;
      g.scale(ratio, ratio);
      const scale = Math.min(width / 330, height / 182);
      g.translate(width * 0.49, height * 0.62);
      g.scale(scale, scale);
      const project = ([x, y, z]) => [(x - y) * 0.9, (x + y) * 0.42 - z];
      const path = (vertices, stroke, fill) => {
        g.beginPath();
        vertices
          .map(project)
          .forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        if (fill) {
          g.closePath();
          g.fillStyle = fill;
          g.fill();
        }
        g.lineWidth = 0.82;
        g.strokeStyle = stroke;
        g.stroke();
      };
      const line = (a, b, color = "#8fb99a") => path([a, b], color);
      const box = (x, y, z, w, d, h, color = "#a1c6a2") => {
        const a = [x, y, z + h],
          b = [x + w, y, z + h],
          c = [x + w, y + d, z + h],
          e = [x, y + d, z + h];
        path([e, c, [x + w, y + d, z], [x, y + d, z]], color, "#285949");
        path([b, c, [x + w, y + d, z], [x + w, y, z]], color, "#204d40");
        path([a, b, c, e], color, "#356551");
      };
      for (let i = -190; i <= 190; i += 16) {
        line([i, -190, -4], [i, 190, -4], "#2c5747");
        line([-190, i, -4], [190, i, -4], "#2c5747");
      }
      box(-77, -58, -3, 155, 116, 3);
      for (let y = -50; y < 58; y += 10)
        line([-77, y, 0], [78, y, 0], "#54816b");
      box(-77, -58, 0, 155, 3, 48);
      box(-77, -55, 0, 3, 113, 48);
      for (let x = -65; x < 64; x += 31) {
        path(
          [
            [x, -54, 15],
            [x + 25, -54, 15],
            [x + 25, -54, 39],
            [x, -54, 39],
          ],
          "#c0d4ae",
          "#214b3e",
        );
        line([x + 12, -54, 15], [x + 12, -54, 39]);
        line([x, -54, 26], [x + 25, -54, 26]);
      }
      for (let y = -44; y < 41; y += 24) {
        path(
          [
            [-73, y, 19],
            [-73, y + 18, 19],
            [-73, y + 18, 38],
            [-73, y, 38],
          ],
          "#95b698",
          "#244f42",
        );
      }
      const table = (x, y, w, d) => {
        for (const dx of [1, w - 3])
          for (const dy of [1, d - 3]) box(x + dx, y + dy, 0, 2, 2, 13);
        box(x, y, 13, w, d, 2);
      };
      table(-61, -38, 49, 19);
      table(21, -38, 42, 18);
      for (const x of [-51, -30, 31]) {
        box(x, -34, 15, 13, 2, 8);
        box(x + 5, -34, 15, 3, 5, 1);
      }
      const chair = (x, y) => {
        box(x + 4, y + 4, 0, 2, 2, 7);
        box(x, y, 7, 10, 10, 2);
        box(x, y + 9, 9, 10, 1, 8);
      };
      chair(-42, -16);
      chair(38, -16);
      table(-19, 11, 52, 22);
      chair(-13, 37);
      chair(12, 37);
      box(-64, 10, 0, 16, 37, 9);
      box(-63, 11, 9, 3, 35, 12);
      box(-60, 11, 9, 12, 16, 3);
      box(-60, 29, 9, 12, 16, 3);
      box(58, 12, 0, 14, 34, 13);
      line([65, 12, 13], [65, 46, 13]);
      line([58, 29, 13], [72, 29, 13]);
      g.setLineDash([2, 3]);
      line([-78, 72, -3], [78, 72, -3], "#93ae8b");
      line([92, -58, -3], [92, 58, -3], "#93ae8b");
      g.setLineDash([]);
    };
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);
  return <canvas ref={ref} className="blueprint" aria-hidden="true" />;
}
