const form = document.querySelector("#time-form");
const dateInput = document.querySelector("#target-date");
const timeInput = document.querySelector("#target-time");
const daysOutput = document.querySelector("#days");
const hoursOutput = document.querySelector("#hours");
const minutesOutput = document.querySelector("#minutes");
const directionOutput = document.querySelector("#direction");
const messageOutput = document.querySelector("#message");
const currentTimeOutput = document.querySelector("#current-time");

const currentTimeFormatter = new Intl.DateTimeFormat("th-TH", {
  dateStyle: "medium",
  timeStyle: "medium",
});

function getTargetDate() {
  if (!dateInput.value || !timeInput.value) {
    return null;
  }

  const [year, month, day] = dateInput.value.split("-").map(Number);
  const [hour, minute] = timeInput.value.split(":").map(Number);
  const target = new Date(0);
  target.setFullYear(year, month - 1, day);
  target.setHours(hour, minute, 0, 0);

  if (
    target.getFullYear() !== year ||
    target.getMonth() !== month - 1 ||
    target.getDate() !== day ||
    target.getHours() !== hour ||
    target.getMinutes() !== minute
  ) {
    return null;
  }

  return target;
}

function setEmptyResult() {
  daysOutput.textContent = "—";
  hoursOutput.textContent = "—";
  minutesOutput.textContent = "—";
  directionOutput.textContent = "รอข้อมูล";
  directionOutput.className = "direction";
  messageOutput.textContent = "กรอกวันที่และเวลาเพื่อเริ่มนับ";
}

function update() {
  const now = new Date();
  currentTimeOutput.dateTime = now.toISOString();
  currentTimeOutput.textContent = currentTimeFormatter.format(now);

  const target = getTargetDate();
  if (!target) {
    setEmptyResult();
    return;
  }

  const difference = target.getTime() - now.getTime();
  const totalMinutes = Math.floor(Math.abs(difference) / 60_000);
  const days = Math.floor(totalMinutes / (24 * 60));
  const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
  const minutes = totalMinutes % 60;

  daysOutput.textContent = String(days);
  hoursOutput.textContent = String(hours);
  minutesOutput.textContent = String(minutes);

  if (difference > 0) {
    directionOutput.textContent = "เวลาที่กำลังจะมาถึง";
    directionOutput.className = "direction future";
    messageOutput.textContent =
      totalMinutes === 0 ? "เหลือเวลาไม่ถึง 1 นาที" : "เหลืออีก";
  } else if (difference < 0) {
    directionOutput.textContent = "เวลาที่ผ่านมาแล้ว";
    directionOutput.className = "direction past";
    messageOutput.textContent =
      totalMinutes === 0 ? "ผ่านมาไม่ถึง 1 นาที" : "ผ่านมาแล้ว";
  } else {
    directionOutput.textContent = "เวลาปัจจุบัน";
    directionOutput.className = "direction";
    messageOutput.textContent = "ตรงกับเวลาปัจจุบันพอดี";
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!form.reportValidity()) {
    return;
  }

  update();
});

dateInput.addEventListener("input", update);
timeInput.addEventListener("input", update);

update();
window.setInterval(update, 1_000);
