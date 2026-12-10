
const canvas = document.getElementById("aquariumCanvas");
const ctx = canvas.getContext("2d");

const clearButton = document.getElementById("clearButton");
const resetButton = document.getElementById("resetButton");
const statusText = document.getElementById("status");

let arrows = [];
let drawing = false;
let startPoint = null;
let currentPoint = null;

function drawPump() {

    // Pump body
    ctx.fillStyle = "#075985";
    ctx.fillRect(35, 175, 90, 65);

    // Pump label
    ctx.fillStyle = "white";
    ctx.font = "bold 15px Arial";
    ctx.fillText("PUMP", 52, 214);

    // Pump outlet
    ctx.fillStyle = "#0369a1";
    ctx.fillRect(110, 190, 30, 25);

    // Pump circle
    ctx.beginPath();
    ctx.arc(80, 208, 17, 0, Math.PI * 2);
    ctx.fillStyle = "#38bdf8";
    ctx.fill();
}

function drawAquarium() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Water background
    const gradient = ctx.createLinearGradient(
        0, 0, 0, 450
    );

    gradient.addColorStop(0, "#7dd3fc");
    gradient.addColorStop(1, "#bae6fd");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 900, 450);

    // Water surface
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(0, 0, 900, 35);

    // Sand floor
    ctx.fillStyle = "#e6c58b";
    ctx.fillRect(0, 390, 900, 60);

    // Aquarium plants
    drawPlant(220, 390);
    drawPlant(650, 390);
    drawPlant(820, 390);

    // Aquarium rocks
    drawRock(350, 390);
    drawRock(500, 390);

    // Pump
    drawPump();

    // Draw existing arrows
    arrows.forEach(arrow => {
        drawArrow(
            arrow.start,
            arrow.end
        );
    });

    // Preview current arrow
    if (drawing && currentPoint) {
        drawArrow(startPoint, currentPoint);
    }

    // Aquarium border
    ctx.strokeStyle = "#075985";
    ctx.lineWidth = 5;
    ctx.strokeRect(2, 2, 896, 446);
}

function drawPlant(x, y) {

    ctx.strokeStyle = "#15803d";
    ctx.lineWidth = 7;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
        x - 25, y - 80,
        x - 10, y - 120
    );
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
        x + 25, y - 80,
        x + 15, y - 130
    );
    ctx.stroke();
}

function drawRock(x, y) {

    ctx.fillStyle = "#64748b";

    ctx.beginPath();
    ctx.ellipse(
        x, y - 15,
        40, 20,
        0, 0, Math.PI * 2
    );
    ctx.fill();
}

function drawArrow(start, end) {

    if (!start || !end) return;

    const headLength = 18;

    const dx = end.x - start.x;
    const dy = end.y - start.y;

    const angle = Math.atan2(dy, dx);

    ctx.strokeStyle = "#ef4444";
    ctx.fillStyle = "#ef4444";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";

    // Arrow line
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();

    // Arrow head
    ctx.beginPath();

    ctx.moveTo(end.x, end.y);

    ctx.lineTo(
        end.x - headLength * Math.cos(angle - Math.PI / 6),
        end.y - headLength * Math.sin(angle - Math.PI / 6)
    );

    ctx.lineTo(
        end.x - headLength * Math.cos(angle + Math.PI / 6),
        end.y - headLength * Math.sin(angle + Math.PI / 6)
    );

    ctx.closePath();
    ctx.fill();
}

function getPosition(event) {

    const rect = canvas.getBoundingClientRect();

    return {
        x: (event.clientX - rect.left) *
           canvas.width / rect.width,

        y: (event.clientY - rect.top) *
           canvas.height / rect.height
    };
}

canvas.addEventListener("pointerdown", event => {

    drawing = true;

    startPoint = getPosition(event);
    currentPoint = startPoint;

    canvas.setPointerCapture(event.pointerId);

    drawAquarium();

    statusText.textContent =
        "Drawing water-flow direction...";
});

canvas.addEventListener("pointermove", event => {

    if (!drawing) return;

    currentPoint = getPosition(event);

    drawAquarium();
});

function finishDrawing(event) {

    if (!drawing) return;

    const endPoint = getPosition(event);

    const distance = Math.hypot(
        endPoint.x - startPoint.x,
        endPoint.y - startPoint.y
    );

    if (distance > 15) {

        arrows.push({
            start: startPoint,
            end: endPoint
        });

        statusText.textContent =
            "Water-flow arrow added successfully!";

    } else {

        statusText.textContent =
            "Drag a little farther to create an arrow.";
    }

    drawing = false;
    startPoint = null;
    currentPoint = null;

    drawAquarium();
}

canvas.addEventListener("pointerup", finishDrawing);

canvas.addEventListener("pointercancel", () => {

    drawing = false;
    startPoint = null;
    currentPoint = null;

    drawAquarium();
});

clearButton.addEventListener("click", () => {

    arrows = [];

    drawAquarium();

    statusText.textContent =
        "All water-flow arrows cleared.";
});

resetButton.addEventListener("click", () => {

    arrows = [];
    drawing = false;
    startPoint = null;
    currentPoint = null;

    drawAquarium();

    statusText.textContent =
        "Aquarium restored successfully.";
});

// Initial aquarium drawing
drawAquarium();
