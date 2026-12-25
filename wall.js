const wall = document.getElementById("wall");
const rows = document.getElementById("rows");
const guide = document.getElementById("guide");
const markers = document.getElementById("markers");
const slider = document.getElementById("position");
const whole = 2520;
const fractions = new Set([0, whole]);

for (let parts = 1; parts <= 9; parts += 1) {
  const row = document.createElement("div");
  row.className = "wall-row";
  row.style.setProperty("--pieces", parts);
  for (let part = 0; part < parts; part += 1) {
    const brick = document.createElement("div");
    brick.className = "brick";
    if (parts === 1) {
      brick.textContent = "1";
    } else {
      const number = document.createElement("span");
      number.className = "fraction";
      const top = document.createElement("span");
      top.textContent = "1";
      const bottom = document.createElement("span");
      bottom.textContent = String(parts);
      number.append(top, bottom);
      brick.append(number);
    }
    row.append(brick);
    fractions.add(part * (whole / parts));
  }
  rows.append(row);
}

const stops = Array.from(fractions).sort((a, b) => a - b);
slider.max = String(stops.length - 1);

function showPosition(index) {
  slider.value = String(index);
  const position = stops[index];
  const left = position / whole * 100 + "%";
  guide.style.left = left;
  const aligned = [];
  const nextMarkers = [];

  for (let parts = 1; parts <= 9; parts += 1) {
    const brickNumber = position / (whole / parts);
    if (!Number.isInteger(brickNumber)) continue;
    const dot = document.createElement("span");
    dot.className = "seam";
    dot.style.left = left;
    dot.style.top = (parts - 0.5) / 9 * 100 + "%";
    nextMarkers.push(dot);
    if (parts > 1) aligned.push(parts + " 等份行的第 " + brickNumber + " 个刻度");
  }
  markers.replaceChildren(...nextMarkers);
  const description = position === 0 ? "0" : position === whole ? "1" : "对齐" + aligned.join("、");
  slider.setAttribute("aria-valuetext", description);
}

function moveRuler(clientX) {
  const bounds = wall.getBoundingClientRect();
  const position = (clientX - bounds.left) / bounds.width * whole;
  let closest = 0;
  for (let index = 1; index < stops.length; index += 1) {
    if (Math.abs(stops[index] - position) < Math.abs(stops[closest] - position)) closest = index;
  }
  if (slider.valueAsNumber !== closest) showPosition(closest);
}

let activePointer = null;
wall.addEventListener("pointerdown", (event) => {
  if (activePointer !== null || event.button !== 0) return;
  activePointer = event.pointerId;
  wall.setPointerCapture(activePointer);
  moveRuler(event.clientX);
});
wall.addEventListener("pointermove", (event) => {
  if (event.pointerId === activePointer) moveRuler(event.clientX);
});
wall.addEventListener("lostpointercapture", (event) => {
  if (event.pointerId === activePointer) activePointer = null;
});
slider.addEventListener("input", () => showPosition(slider.valueAsNumber));
showPosition(0);
