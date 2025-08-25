// Simple 3D scatter plot for RGB points using Canvas
// No frameworks, just vanilla JS

const sampleImages = [
    "solid_magenta.png",
    "shades_red.png",
    "solid_red.png",
    "checkerboard_red_green.png",
    "shades_gray.png",
    "solid_white.png",
    "checkerboard_blue_yellow.png",
    "solid_blue.png",
    "solid_cyan.png",
    "gradient_black_to_white.png",
    "shades_green.png",
    "checkerboard_black_white.png",
    "solid_yellow.png",
    "solid_green.png",
    "gradient_red_to_blue.png",
    "solid_black.png",
    "gradient_red_to_green.png",
    "gradient_green_to_blue.png",
    "shades_blue.png"
];
const samplePath = "../rgb_images_unzipped/rgb_images/";

const imageSelect = document.getElementById('image-select');
const fileUpload = document.getElementById('file-upload');
const imgPreview = document.getElementById('img-preview');
const canvas3d = document.getElementById('canvas3d');
const ctx3d = canvas3d.getContext('2d');

// Populate dropdown
sampleImages.forEach(name => {
    const opt = document.createElement('option');
    opt.value = samplePath + name;
    opt.textContent = name;
    imageSelect.appendChild(opt);
});

function showPreview(src) {
    imgPreview.src = src;
    imgPreview.style.display = 'block';
}

function handleImage(fileOrUrl) {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = function() {
        showPreview(img.src);
        plotImageInRGB(img);
    };
    if (typeof fileOrUrl === 'string') {
        img.src = fileOrUrl;
    } else {
        img.src = URL.createObjectURL(fileOrUrl);
    }
}

imageSelect.addEventListener('change', function() {
    if (this.value) handleImage(this.value);
});
fileUpload.addEventListener('change', function() {
    if (this.files && this.files[0]) handleImage(this.files[0]);
});

function plotImageInRGB(img) {
    // Draw image to temp canvas to get pixel data
    const temp = document.createElement('canvas');
    temp.width = img.width;
    temp.height = img.height;
    const tctx = temp.getContext('2d');
    tctx.drawImage(img, 0, 0);
    const data = tctx.getImageData(0, 0, img.width, img.height).data;
    // Collect RGB points
    const points = [];
    for (let y = 0; y < img.height; y += Math.ceil(img.height/64)) {
        for (let x = 0; x < img.width; x += Math.ceil(img.width/64)) {
            const i = (y * img.width + x) * 4;
            const r = data[i], g = data[i+1], b = data[i+2];
            points.push({r, g, b});
        }
    }
    draw3DScatter(points);
}

// 3D scatter plot (simple, interactive)
let rotX = 0.7, rotY = 0.7, zoom = 1.5;
let dragging = false, lastX, lastY;
canvas3d.addEventListener('mousedown', e => {
    dragging = true; lastX = e.clientX; lastY = e.clientY;
});
window.addEventListener('mousemove', e => {
    if (!dragging) return;
    rotY += (e.clientX - lastX) * 0.01;
    rotX += (e.clientY - lastY) * 0.01;
    lastX = e.clientX; lastY = e.clientY;
    if (window._lastPoints) draw3DScatter(window._lastPoints);
});
window.addEventListener('mouseup', () => dragging = false);
canvas3d.addEventListener('wheel', e => {
    zoom *= (e.deltaY > 0) ? 0.9 : 1.1;
    if (window._lastPoints) draw3DScatter(window._lastPoints);
});

function draw3DScatter(points) {
    window._lastPoints = points;
    ctx3d.clearRect(0,0,canvas3d.width,canvas3d.height);
    // 3D to 2D projection
    const cx = canvas3d.width/2, cy = canvas3d.height/2, scale = 120*zoom;
    // Draw axes
    drawAxis([0,0,0],[255,0,0],'#f44'); // R
    drawAxis([0,0,0],[0,255,0],'#4f4'); // G
    drawAxis([0,0,0],[0,0,255],'#44f'); // B
    // Draw points
    for (const p of points) {
        const [x,y] = project3D(p.r, p.g, p.b, rotX, rotY, scale, cx, cy);
        ctx3d.beginPath();
        ctx3d.arc(x, y, 2, 0, 2*Math.PI);
        ctx3d.fillStyle = `rgb(${p.r},${p.g},${p.b})`;
        ctx3d.fill();
    }
}
function drawAxis(from, to, color) {
    const [x0,y0] = project3D(...from, rotX, rotY, 120*zoom, canvas3d.width/2, canvas3d.height/2);
    const [x1,y1] = project3D(...to, rotX, rotY, 120*zoom, canvas3d.width/2, canvas3d.height/2);
    ctx3d.beginPath();
    ctx3d.moveTo(x0,y0); ctx3d.lineTo(x1,y1);
    ctx3d.strokeStyle = color;
    ctx3d.lineWidth = 3;
    ctx3d.stroke();
}
function project3D(x, y, z, rx, ry, s, cx, cy) {
    // Rotate
    let X = x-128, Y = y-128, Z = z-128;
    // Yaw
    let X1 = X*Math.cos(ry) - Z*Math.sin(ry);
    let Z1 = X*Math.sin(ry) + Z*Math.cos(ry);
    // Pitch
    let Y1 = Y*Math.cos(rx) - Z1*Math.sin(rx);
    let Z2 = Y*Math.sin(rx) + Z1*Math.cos(rx);
    // Project
    return [cx + X1*s/128, cy - Y1*s/128];
}
// Show first image by default
imageSelect.selectedIndex = 1;
handleImage(samplePath + sampleImages[0]);
