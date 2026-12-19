// Adapted from the supplied desk pet (assets/js/doraemon-3d.js).
// Retain its original painted features and 192 x 208 frame coordinates.
import * as T from "three";

const ink = "#0a0d14";

// Trace in the original frame's pixel coordinates; project onto the curved front.
function decal(cx, cy, rx, ry, draw) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 512;
  const ctx = tile.getContext("2d");
  ctx.translate(256, 256);
  ctx.scale(256 / rx, 256 / ry);
  ctx.translate(-cx, -cy);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = 2.25;
  ctx.strokeStyle = ink;
  ctx.fillStyle = "#fff";
  draw(ctx);
  const texture = new T.CanvasTexture(tile);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

function face(ctx, expression) {
  // Keep the eyes and their outlines on the same surface even when blinking.
  const cheeks = new Path2D("M96 49 C62 46 42 57 42 82 C42 108 67 124 96 124 C125 124 150 108 150 82 C150 57 130 46 96 49Z");
  ctx.fill(cheeks);
  ctx.stroke(cheeks);
  ctx.save();
  ctx.strokeStyle = "white";
  ctx.lineWidth = 3.2;
  ctx.stroke(new Path2D("M62 24 Q65 20 69 19"));
  ctx.restore();
  ctx.stroke(new Path2D("M96 70 V109 M60 91 C75 115 117 115 132 91"));
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(96, 0);
    ctx.scale(side, 1);
    ctx.stroke(new Path2D("M26 72 L45 66 M26 79 L48 79 M26 86 L45 90"));
    ctx.beginPath();
    ctx.ellipse(12, 49, 12.4, 18, -0.055, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
    if (expression === "blink") {
      ctx.stroke(new Path2D("M5 52 Q11 57 17 52"));
    } else {
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.ellipse(8, 51, 4.6, 6.7, 0, 0, 2 * Math.PI);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(7, 49, 1.65, 0, 2 * Math.PI);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function flightDecals() {
  const faces = {};
  for (const expression of ["smile", "blink"]) {
    faces[expression] = decal(96, 66, 62, 60, (ctx) => face(ctx, expression));
  }
  const nose = decal(96, 66, 8, 8, (ctx) => {
    ctx.beginPath();
    ctx.arc(93.6, 63, 2.5, 0, 2 * Math.PI);
    ctx.fill();
  });
  const pocket = decal(96, 150, 42, 38, (ctx) => {
    ctx.beginPath();
    ctx.ellipse(96, 152, 32, 27, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
    ctx.stroke(new Path2D("M75 149 H117 C117 176 75 176 75 149Z"));
  });
  const bell = decal(96, 134, 9, 9, (ctx) => {
    ctx.lineWidth = 1.6;
    ctx.stroke(new Path2D("M86 131 H106 M86 134 H106 M96 137 V143"));
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.ellipse(96, 137, 3.1, 1.8, 0, 0, 2 * Math.PI);
    ctx.fill();
  });

  return { faces, nose, pocket, bell };
}
