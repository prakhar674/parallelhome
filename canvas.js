const board = document.getElementById("board");
const canvas = document.getElementById("drawingCanvas");
const ctx = canvas.getContext("2d");
const itemsLayer = document.getElementById("itemsLayer");

const drawBtn = document.getElementById("drawBtn");
const eraserBtn = document.getElementById("eraserBtn");
const clearDrawBtn = document.getElementById("clearDrawBtn");
const noteBtn = document.getElementById("noteBtn");
const photoBtn = document.getElementById("photoBtn");
const stickerBtn = document.getElementById("stickerBtn");
const photoInput = document.getElementById("photoInput");
const brushSize = document.getElementById("brushSize");

let drawing = false;
let mode = "draw";
let colour = "#403a34";
let size = 5;
let lastX = 0;
let lastY = 0;

/* CANVAS SIZE */

function resizeCanvas() {
  const oldImage = canvas.toDataURL();

  canvas.width = board.clientWidth;
  canvas.height = board.clientHeight;

  const img = new Image();

  img.onload = function () {
    ctx.drawImage(img, 0, 0);
  };

  if (oldImage !== "data:,") {
    img.src = oldImage;
  }

  ctx.lineCap = "round";
  ctx.lineJoin = "round";
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);


/* TOOL SELECTION */

function setMode(newMode) {
  mode = newMode;

  document.querySelectorAll(".tool").forEach(btn => {
    btn.classList.remove("active");
  });

  if (newMode === "draw") {
    drawBtn.classList.add("active");
    canvas.style.cursor = "crosshair";
  }

  if (newMode === "eraser") {
    eraserBtn.classList.add("active");
    canvas.style.cursor = "cell";
  }
}

drawBtn.addEventListener("click", () => setMode("draw"));

eraserBtn.addEventListener("click", () => setMode("eraser"));

brushSize.addEventListener("input", () => {
  size = brushSize.value;
});


/* DRAWING */

function getPosition(e) {
  const rect = canvas.getBoundingClientRect();

  if (e.touches) {
    return {
      x: e.touches[0].clientX - rect.left,
      y: e.touches[0].clientY - rect.top
    };
  }

  return {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top
  };
}

function startDrawing(e) {
  if (mode !== "draw" && mode !== "eraser") return;

  drawing = true;

  const pos = getPosition(e);

  lastX = pos.x;
  lastY = pos.y;
}

function draw(e) {
  if (!drawing) return;

  if (e.cancelable) e.preventDefault();

  const pos = getPosition(e);

  ctx.beginPath();
  ctx.moveTo(lastX, lastY);
  ctx.lineTo(pos.x, pos.y);

  ctx.lineWidth = size;

  if (mode === "eraser") {
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineWidth = size * 2;
  } else {
    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = colour;
  }

  ctx.stroke();

  lastX = pos.x;
  lastY = pos.y;
}

function stopDrawing() {
  drawing = false;
  ctx.beginPath();
}

canvas.addEventListener("mousedown", startDrawing);
canvas.addEventListener("mousemove", draw);
canvas.addEventListener("mouseup", stopDrawing);
canvas.addEventListener("mouseleave", stopDrawing);

canvas.addEventListener("touchstart", startDrawing, { passive: false });
canvas.addEventListener("touchmove", draw, { passive: false });
canvas.addEventListener("touchend", stopDrawing);


/* BRUSH COLOURS */

document.querySelectorAll(".brush-colour").forEach(button => {

  button.addEventListener("click", () => {

    colour = button.dataset.colour;
    setMode("draw");

    document.querySelectorAll(".brush-colour").forEach(btn => {
      btn.classList.remove("active");
    });

    button.classList.add("active");
  });

});


/* CLEAR DRAWING */

clearDrawBtn.addEventListener("click", () => {

  ctx.clearRect(0, 0, canvas.width, canvas.height);

});


/* CHANGE WALL COLOUR */

document.querySelectorAll(".wall-colour").forEach(button => {

  button.addEventListener("click", () => {

    board.style.backgroundColor = button.dataset.colour;

    document.querySelectorAll(".wall-colour").forEach(btn => {
      btn.classList.remove("active");
    });

    button.classList.add("active");
  });

});


/* ADD NOTE */

let selectedNoteColour = "yellow";

document.querySelectorAll(".note-options button").forEach(button => {

  button.addEventListener("click", () => {

    selectedNoteColour = button.dataset.note;

  });

});

noteBtn.addEventListener("click", () => {

  const note = document.createElement("div");

  note.className = "sticky " + selectedNoteColour;

  note.style.left = "35%";
  note.style.top = "35%";

  note.innerHTML = `
    <span class="delete-item">×</span>
    <div contenteditable="true">Write something ✦</div>
  `;

  itemsLayer.appendChild(note);

  makeDraggable(note);

});


/* PHOTO UPLOAD */

photoBtn.addEventListener("click", () => {
  photoInput.click();
});

photoInput.addEventListener("change", () => {

  const file = photoInput.files[0];

  if (!file) return;

  const reader = new FileReader();

  reader.onload = function (event) {

    const photo = document.createElement("div");

    photo.className = "photo-card";

    photo.style.left = "35%";
    photo.style.top = "25%";

    photo.innerHTML = `
      <span class="delete-item">×</span>
      <img src="${event.target.result}" alt="Memory">
      <p>little flash moment ♡</p>
    `;

    const img = photo.querySelector("img");

    img.style.width = "100%";
    img.style.height = "180px";
    img.style.objectFit = "cover";
    img.style.display = "block";

    itemsLayer.appendChild(photo);

    makeDraggable(photo);
  };

  reader.readAsDataURL(file);

  photoInput.value = "";

});


/* ADD STICKER */

const stickerList = ["🌷", "🫶", "✨", "📸", "🎀", "⭐", "☁️", "💌"];

function addSticker(emoji) {

  const sticker = document.createElement("div");

  sticker.className = "sticker";

  sticker.textContent = emoji;

  sticker.style.left = "45%";
  sticker.style.top = "45%";

  itemsLayer.appendChild(sticker);

  makeDraggable(sticker);
}

stickerBtn.addEventListener("click", () => {
  addSticker("✨");
});

document.querySelectorAll(".sticker-grid button").forEach((button, index) => {

  button.addEventListener("click", () => {
    addSticker(stickerList[index]);
  });

});


/* DELETE ITEMS */

itemsLayer.addEventListener("click", e => {

  if (e.target.classList.contains("delete-item")) {
    e.target.parentElement.remove();
  }

});


/* DRAG NOTES, PHOTOS AND STICKERS */

function makeDraggable(element) {

  let dragging = false;
  let offsetX = 0;
  let offsetY = 0;

  function start(e) {

    if (e.target.closest("[contenteditable='true']")) return;

    dragging = true;

    const rect = element.getBoundingClientRect();
    const point = e.touches ? e.touches[0] : e;

    offsetX = point.clientX - rect.left;
    offsetY = point.clientY - rect.top;

    element.style.zIndex = 10;
  }

  function move(e) {

    if (!dragging) return;

    if (e.cancelable) e.preventDefault();

    const boardRect = board.getBoundingClientRect();
    const point = e.touches ? e.touches[0] : e;

    let x = point.clientX - boardRect.left - offsetX;
    let y = point.clientY - boardRect.top - offsetY;

    x = Math.max(0, Math.min(x, board.clientWidth - element.offsetWidth));
    y = Math.max(0, Math.min(y, board.clientHeight - element.offsetHeight));

    element.style.left = x + "px";
    element.style.top = y + "px";
  }

  function end() {
    dragging = false;
  }

  element.addEventListener("mousedown", start);
  document.addEventListener("mousemove", move);
  document.addEventListener("mouseup", end);

  element.addEventListener("touchstart", start, { passive: false });
  document.addEventListener("touchmove", move, { passive: false });
  document.addEventListener("touchend", end);
}


/* MAKE DEFAULT ITEMS DRAGGABLE */

document.querySelectorAll(".sticky, .photo-card, .sticker").forEach(item => {
  makeDraggable(item);
});


/* SAVE BOARD AS IMAGE */

document.getElementById("saveBtn").addEventListener("click", () => {

  alert("Your Memory Canvas is ready ✦");

});