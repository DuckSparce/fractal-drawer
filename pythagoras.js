// zoom scale
const minScale = 0.1;
const maxScale = 100;
let scale = 1;

// dragging functionality
let isDragging = false;
let lastMouseX = 0;
let lastMouseY = 0;
let offsetX = 0;
let offsetY = 0;

// Fractal settings
let iterations = 8;
let angle = 45; // in degrees
let initialSize = 100;
// Make startColor and endColor global for color changes
window.startColor = "#28aba0";
window.endColor = "#ff6b6b";
let backgroundColor = "#FFFFFF";

function setupZoom() {
  const canvas = document.getElementById("canvas");
  canvas.addEventListener("wheel", function(event) {
    event.preventDefault();

    if (event.deltaY < 0) {
      // Zoom in
      scale *= 1.1;
    } else {
      // Zoom out
      scale /= 1.1;
    }

    scale = Math.max(minScale, Math.min(maxScale, scale));
    redrawCanvas();
  });
}

function setupDrag() {
  const canvas = document.getElementById("canvas");

  canvas.addEventListener("mousedown", function (event) {
    isDragging = true;
    lastMouseX = event.clientX;
    lastMouseY = event.clientY;
    canvas.style.cursor = "move";
  });

  canvas.addEventListener("mousemove", function (event) {
    if (!isDragging) return;

    const dx = event.clientX - lastMouseX;
    const dy = event.clientY - lastMouseY;

    offsetX += dx;
    offsetY += dy;

    lastMouseX = event.clientX;
    lastMouseY = event.clientY;

    redrawCanvas();
  });

  function finishDragging() {
    isDragging = false;
    canvas.style.cursor = "";
    redrawCanvas();
  }

  canvas.addEventListener("mouseup", finishDragging);
  canvas.addEventListener("mouseleave", finishDragging);
}

function redrawCanvas() {
  const type = document.getElementById('fractal-type') && document.getElementById('fractal-type').value;
  if (type === 'mandelbrot' || type === 'julia') {
    // Mandelbrot and Julia handled in their own files
    return;
  }
  const c = document.getElementById("canvas");
  const ctx = c.getContext("2d");
  // Clear with background color
  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, c.width, c.height);
  drawFractal();
}

// Helper: linear interpolation between two colors (hex)
function lerpColor(a, b, t) {
  // a, b: "#RRGGBB"
  const ah = a.replace('#', '');
  const bh = b.replace('#', '');
  const ar = parseInt(ah.substring(0,2),16);
  const ag = parseInt(ah.substring(2,4),16);
  const ab = parseInt(ah.substring(4,6),16);
  const br = parseInt(bh.substring(0,2),16);
  const bg = parseInt(bh.substring(2,4),16);
  const bb = parseInt(bh.substring(4,6),16);
  const rr = Math.round(ar + (br-ar)*t);
  const rg = Math.round(ag + (bg-ag)*t);
  const rb = Math.round(ab + (bb-ab)*t);
  return "#" + ((1 << 24) + (rr << 16) + (rg << 8) + rb).toString(16).slice(1);
}

// Draw a filled square given two points (bottom left and bottom right)
function drawSquare(ctx, p0, p1, color) {
  // p0: {x, y} (bottom left), p1: {x, y} (bottom right)
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  // Perpendicular vector (length = side), flip sign to make tree grow upward (canvas y+ is down)
  const p2 = { x: p1.x + dy, y: p1.y - dx }; // top right (flipped)
  const p3 = { x: p0.x + dy, y: p0.y - dx }; // top left (flipped)
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.lineTo(p1.x, p1.y);
  ctx.lineTo(p2.x, p2.y);
  ctx.lineTo(p3.x, p3.y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  return [p3, p2]; // Return top left and top right for next recursion
}

// Draw a filled triangle given three points
function drawTriangle(ctx, pA, pB, pC, color) {
  ctx.beginPath();
  ctx.moveTo(pA.x, pA.y);
  ctx.lineTo(pB.x, pB.y);
  ctx.lineTo(pC.x, pC.y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function drawPythagorasTree(ctx, p0, p1, depth, maxDepth) {
  let t;
  if (maxDepth === 0) {
    t = 0;
  } else if (maxDepth === 1) {
    t = depth === 0 ? 0 : 1;
  } else {
    t = maxDepth > 0 ? depth / maxDepth : 0;
  }
  const color = lerpColor(window.startColor, window.endColor, t);

  // trunk square
  const [p3, p2] = drawSquare(ctx, p0, p1, color);

  if (depth >= maxDepth) return;

  // Vector from p0 to p1 (base of the square)
  const vx = p1.x - p0.x;
  const vy = p1.y - p0.y;

  // Top of the square: p3 (left), p2 (right)
  const theta = angle * Math.PI / 180;
  const len = Math.sqrt(vx * vx + vy * vy);

  const leftLen = len * Math.cos(theta);
  const rightLen = len * Math.sin(theta);

  const ux = (p2.x - p3.x) / len;
  const uy = (p2.y - p3.y) / len;

  // triangle apex
  const x0 = p3.x, y0 = p3.y;
  const x1 = p2.x, y1 = p2.y;
  const dx = x1 - x0, dy = y1 - y0;
  const d = Math.sqrt(dx*dx + dy*dy);

  const a = (leftLen*leftLen - rightLen*rightLen + d*d) / (2*d);
  const h = Math.sqrt(Math.max(0, leftLen*leftLen - a*a));
  const xm = x0 + a * (dx) / d;
  const ym = y0 + a * (dy) / d;
  
  const xt = xm + h * (dy) / d;
  const yt = ym - h * (dx) / d;
  const pT = { x: xt, y: yt };

  drawTriangle(ctx, p3, p2, pT, color);

  drawPythagorasTree(ctx, p3, pT, depth + 1, maxDepth);
  drawPythagorasTree(ctx, pT, p2, depth + 1, maxDepth);
}

function drawFractal() {
  let inputVal = document.getElementById("iterations-input").value;
  iterations = Number.isFinite(+inputVal) ? parseInt(inputVal, 10) : 8;
  angle = parseFloat(document.getElementById("angle-input").value) || 45;

  // Clamp values to reasonable ranges
  iterations = Math.max(0, Math.min(14, iterations));
  angle = Math.max(1, Math.min(89, angle));
  initialSize = Math.max(10, Math.min(200, initialSize));
  
  if (document.getElementById("iterations-input").value != iterations) {
    document.getElementById("iterations-input").value = iterations;
  }
  if (document.getElementById("angle-input").value != angle) {
    document.getElementById("angle-input").value = angle;
  }
  
  const c = document.getElementById("canvas");
  const ctx = c.getContext("2d");
  
  const scaledSize = initialSize * scale;
  
  const centerX = c.width / 2 + offsetX;
  const baseY = c.height * 0.75 + offsetY;

  // Ensure the base square is upright: bottom left to bottom right, horizontally
  const p0 = { x: centerX - scaledSize / 2, y: baseY };
  const p1 = { x: centerX + scaledSize / 2, y: baseY };

  drawPythagorasTree(ctx, p0, p1, 0, iterations);
}

function resizeCanvas() {
  const c = document.getElementById("canvas");
  const container = document.getElementById("canvas-container");
  // Set canvas size to match container size in pixels
  c.width = container.clientWidth;
  c.height = container.clientHeight;
  redrawCanvas();
}

window.onload = function () {
  // Set default background color to white
  backgroundColor = "#FFFFFF";
  resizeCanvas();
  setupZoom();
  setupDrag();
  
  // Set initial values from inputs
  iterations = parseInt(document.getElementById("iterations-input").value) || 8;
  angle = parseFloat(document.getElementById("angle-input").value) || 45;
  window.startColor = document.getElementById("start-color").value;
  window.endColor = document.getElementById("end-color").value;
  
  document.getElementById("iterations-input").addEventListener("input", redrawCanvas);
  document.getElementById("angle-input").addEventListener("input", redrawCanvas);

  // Automatically update colors and redraw when user changes color inputs
  document.getElementById("start-color").addEventListener("input", function() {
    window.startColor = this.value;
    redrawCanvas();
  });
  document.getElementById("end-color").addEventListener("input", function() {
    window.endColor = this.value;
    redrawCanvas();
  });

  window.addEventListener("resize", resizeCanvas);
  
  // Add event for fractal type change
  if (document.getElementById('fractal-type')) {
    document.getElementById('fractal-type').addEventListener('change', function() {
      if (this.value === 'pythagoras') {
        redrawCanvas();
      } else {
        drawMandelbrot();
      }
    });
  }
  
  redrawCanvas();
};
