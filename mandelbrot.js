// Mandelbrot set with arbitrary exponent (factorial) on main canvas

// Palettes
const mandelbrotPalettes = {
    winterForest: [
        "#0B0033","#1C1C5C","#2E2E7E","#3F3FA0","#5151C3","#6A74D4","#8397E6",
        "#A3B4F1","#C2D1FB","#E1E7FF","#D6EEDD","#A9D9B2","#7CC48B","#4D9F70","#2D7759","#14433B"
    ],
    cityNight: [
        "#0d1b2a","#1b263b","#415a77","#778da9","#e0e1dd","#22223b","#4a4e69","#9a8c98","#c9ada7"
    ],
    concreteWalls: [
        "#b0b0b0","#d6d6d6","#e0e0e0","#f5f5f5","#a3a3a3","#8c8c8c","#cccccc","#ededed"
    ],
    newDawn: [
        "#ffb347","#ffcc33","#ffe156","#f9f871","#b5ead7","#c7ceea","#a0c4ff","#bdb2ff","#ffc6ff"
    ],
    sunsetGlow: [
        "#ff5e5b","#ffb49a","#fcd581","#fff7ae","#a3de83","#2eb872","#206a5d","#1f4068"
    ],
    deepSea: [
        "#011f4b","#03396c","#005b96","#6497b1","#b3cde0","#00334e","#33658a","#86bbd8","#2f4858"
    ]
};

// Default palette key
let mandelbrotPaletteKey = "winterForest";

// Get palette from selector
function getCurrentMandelbrotPalette() {
    const sel = document.getElementById('mandelbrot-palette');
    if (sel && mandelbrotPalettes[sel.value]) {
        return mandelbrotPalettes[sel.value];
    }
    return mandelbrotPalettes[mandelbrotPaletteKey];
}

const mainCanvas = document.getElementById('canvas');
const mainCtx = mainCanvas.getContext('2d');

let mandelbrotCenterR = 0;
let mandelbrotCenterI = 0;
let mandelbrotScale = 1 / (mainCanvas.width / 4);

function resetMandelbrotView() {
    mandelbrotCenterR = 0;
    mandelbrotCenterI = 0;
    mandelbrotScale = 1 / (mainCanvas.width / 4);
    drawMandelbrot();
}

function mandelbrotCanvasToComplex(x, y) {
    const width = mainCanvas.width;
    const height = mainCanvas.height;
    let r = mandelbrotCenterR + (x - width/2) * mandelbrotScale;
    let i = mandelbrotCenterI + -(y - height/2) * mandelbrotScale;
    return [r, i];
}

function drawMandelbrot() {
    if (document.getElementById('fractal-type').value !== 'mandelbrot') return;
    const n = parseInt(document.getElementById('mandelbrot-power').value) || 2;
    const R = parseFloat(document.getElementById('mandelbrot-radius').value) || 2;
    const K = parseInt(document.getElementById('mandelbrot-kmax').value) || 100;
    const mandelbrotColors = getCurrentMandelbrotPalette();

    // Read z0 input
    const z0ReInput = document.getElementById('mandelbrot-z0-re');
    const z0ImInput = document.getElementById('mandelbrot-z0-im');
    const userZ0Re = z0ReInput ? parseFloat(z0ReInput.value) : 0;
    const userZ0Im = z0ImInput ? parseFloat(z0ImInput.value) : 0;

    const width = mainCanvas.width;
    const height = mainCanvas.height;

    mainCtx.clearRect(0, 0, width, height);

    // Use ImageData for faster pixel manipulation
    const imageData = mainCtx.createImageData(width, height);
    const data = imageData.data;

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            // Mandelbrot: c = mapped pixel, z0 = user input
            let cr = mandelbrotCenterR + (x - width/2) * mandelbrotScale;
            let ci = mandelbrotCenterI + -(y - height/2) * mandelbrotScale;
            let zr = userZ0Re, zi = userZ0Im;
            let k = 0;
            for (; k < K; k++) {
                let r = Math.sqrt(zr*zr + zi*zi);
                let theta = Math.atan2(zi, zr);
                let rn = Math.pow(r, n);
                let thetan = theta * n;
                let nextZr = rn * Math.cos(thetan) + cr;
                let nextZi = rn * Math.sin(thetan) + ci;
                zr = nextZr;
                zi = nextZi;
                if (zr*zr + zi*zi > R*R) break;
            }
            // ...existing color code...
            let color;
            if (k === K) {
                color = [0, 0, 0];
            } else {
                const hex = mandelbrotColors[k % mandelbrotColors.length];
                color = [
                    parseInt(hex.substr(1,2),16),
                    parseInt(hex.substr(3,2),16),
                    parseInt(hex.substr(5,2),16)
                ];
            }
            const idx = 4 * (y * width + x);
            data[idx] = color[0];
            data[idx+1] = color[1];
            data[idx+2] = color[2];
            data[idx+3] = 255;
        }
    }
    mainCtx.putImageData(imageData, 0, 0);
}

// Mouse zoom/drag for Mandelbrot
mainCanvas.addEventListener("mousedown", function (event) {
    if (document.getElementById('fractal-type').value !== 'mandelbrot') return;
    if (event.button === 0) { // left click zoom in
        const rect = mainCanvas.getBoundingClientRect();
        const mouseX = (event.clientX - rect.left);
        const mouseY = (event.clientY - rect.top);
        let [r, i] = mandelbrotCanvasToComplex(mouseX, mouseY);
        mandelbrotCenterR = r;
        mandelbrotCenterI = i;
        mandelbrotScale *= 0.5;
        drawMandelbrot();
    }
});

mainCanvas.addEventListener("contextmenu", function (event) {
    if (document.getElementById('fractal-type').value !== 'mandelbrot') return;
    event.preventDefault();
    const rect = mainCanvas.getBoundingClientRect();
    const mouseX = (event.clientX - rect.left);
    const mouseY = (event.clientY - rect.top);
    let [r, i] = mandelbrotCanvasToComplex(mouseX, mouseY);
    mandelbrotCenterR = r;
    mandelbrotCenterI = i;
    mandelbrotScale /= 0.5;
    drawMandelbrot();
});

// Add automatic redraw for Mandelbrot controls
document.getElementById('mandelbrot-power').addEventListener('input', drawMandelbrot);
document.getElementById('mandelbrot-radius').addEventListener('input', drawMandelbrot);
document.getElementById('mandelbrot-kmax').addEventListener('input', drawMandelbrot);
document.getElementById('mandelbrot-palette').addEventListener('input', drawMandelbrot);
// Add redraw for z0 inputs
document.getElementById('mandelbrot-z0-re').addEventListener('input', drawMandelbrot);
document.getElementById('mandelbrot-z0-im').addEventListener('input', drawMandelbrot);