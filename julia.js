// Julia set rendering for the main canvas

// Use the same palettes as Mandelbrot
const juliaPalettes = window.mandelbrotPalettes || {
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

function getCurrentJuliaPalette() {
    const sel = document.getElementById('julia-palette');
    if (sel && juliaPalettes[sel.value]) {
        return juliaPalettes[sel.value];
    }
    return juliaPalettes["winterForest"];
}

const juliaCanvas = document.getElementById('canvas');
const juliaCtx = juliaCanvas.getContext('2d');

let juliaCenterR = 0;
let juliaCenterI = 0;
let juliaScale = 1 / (juliaCanvas.width / 4);

function resetJuliaView() {
    juliaCenterR = 0;
    juliaCenterI = 0;
    juliaScale = 1 / (juliaCanvas.width / 4);
    drawJulia();
}

function drawJulia() {
    if (document.getElementById('fractal-type').value !== 'julia') return;
    const n = parseInt(document.getElementById('julia-power').value) || 2;
    const R = parseFloat(document.getElementById('julia-radius').value) || 2;
    const K = parseInt(document.getElementById('julia-kmax').value) || 100;
    const juliaColors = getCurrentJuliaPalette();

    // Read c from input
    const cRe = parseFloat(document.getElementById('julia-c-re').value) || 0;
    const cIm = parseFloat(document.getElementById('julia-c-im').value) || 0;

    const width = juliaCanvas.width;
    const height = juliaCanvas.height;

    juliaCtx.clearRect(0, 0, width, height);

    const imageData = juliaCtx.createImageData(width, height);
    const data = imageData.data;

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            // z0 = mapped pixel, c = fixed
            let zr = juliaCenterR + (x - width/2) * juliaScale;
            let zi = juliaCenterI + -(y - height/2) * juliaScale;
            let k = 0;
            for (; k < K; k++) {
                let r = Math.sqrt(zr*zr + zi*zi);
                let theta = Math.atan2(zi, zr);
                let rn = Math.pow(r, n);
                let thetan = theta * n;
                let nextZr = rn * Math.cos(thetan) + cRe;
                let nextZi = rn * Math.sin(thetan) + cIm;
                zr = nextZr;
                zi = nextZi;
                if (zr*zr + zi*zi > R*R) break;
            }
            let color;
            if (k === K) {
                color = [0, 0, 0];
            } else {
                const hex = juliaColors[k % juliaColors.length];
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
    juliaCtx.putImageData(imageData, 0, 0);
}

// Mouse zoom/drag for Julia
juliaCanvas.addEventListener("mousedown", function (event) {
    if (document.getElementById('fractal-type').value !== 'julia') return;
    if (event.button === 0) { // left click zoom in
        const rect = juliaCanvas.getBoundingClientRect();
        const mouseX = (event.clientX - rect.left);
        const mouseY = (event.clientY - rect.top);
        let r = juliaCenterR + (mouseX - juliaCanvas.width/2) * juliaScale;
        let i = juliaCenterI + -(mouseY - juliaCanvas.height/2) * juliaScale;
        juliaCenterR = r;
        juliaCenterI = i;
        juliaScale *= 0.5;
        drawJulia();
    }
});
juliaCanvas.addEventListener("contextmenu", function (event) {
    if (document.getElementById('fractal-type').value !== 'julia') return;
    event.preventDefault();
    const rect = juliaCanvas.getBoundingClientRect();
    const mouseX = (event.clientX - rect.left);
    const mouseY = (event.clientY - rect.top);
    let r = juliaCenterR + (mouseX - juliaCanvas.width/2) * juliaScale;
    let i = juliaCenterI + -(mouseY - juliaCanvas.height/2) * juliaScale;
    juliaCenterR = r;
    juliaCenterI = i;
    juliaScale /= 0.5;
    drawJulia();
});

// Redraw on parameter change
document.getElementById('julia-power').addEventListener('input', drawJulia);
document.getElementById('julia-radius').addEventListener('input', drawJulia);
document.getElementById('julia-kmax').addEventListener('input', drawJulia);
document.getElementById('julia-palette').addEventListener('input', drawJulia);
document.getElementById('julia-c-re').addEventListener('input', drawJulia);
document.getElementById('julia-c-im').addEventListener('input', drawJulia);
