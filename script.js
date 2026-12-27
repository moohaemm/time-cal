const form = document.querySelector("#time-form");
const startDateInput = document.querySelector("#start-date");
const startTimeInput = document.querySelector("#start-time");
const endDateInput = document.querySelector("#end-date");
const endTimeInput = document.querySelector("#end-time");
const daysOutput = document.querySelector("#days");
const hoursOutput = document.querySelector("#hours");
const minutesOutput = document.querySelector("#minutes");
const directionOutput = document.querySelector("#direction");
const messageOutput = document.querySelector("#message");

function getDate(dateInput, timeInput) {
  if (!dateInput.value || !timeInput.value) {
    return null;
  }

  const [year, month, day] = dateInput.value.split("-").map(Number);
  const [hour, minute] = timeInput.value.split(":").map(Number);
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(hour, minute, 0, 0);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day ||
    date.getHours() !== hour ||
    date.getMinutes() !== minute
  ) {
    return null;
  }

  return date;
}

function setEmptyResult() {
  daysOutput.textContent = "—";
  hoursOutput.textContent = "—";
  minutesOutput.textContent = "—";
  directionOutput.textContent = "รอข้อมูล";
  directionOutput.className = "direction";
  messageOutput.textContent = "กรอกเวลาตั้งต้นและเวลาสิ้นสุดเพื่อเริ่มคำนวณ";
}

function update() {
  const start = getDate(startDateInput, startTimeInput);
  const end = getDate(endDateInput, endTimeInput);
  if (!start || !end) {
    setEmptyResult();
    return;
  }

  if (end.getTime() < start.getTime()) {
    daysOutput.textContent = "—";
    hoursOutput.textContent = "—";
    minutesOutput.textContent = "—";
    directionOutput.textContent = "ช่วงเวลาไม่ถูกต้อง";
    directionOutput.className = "direction";
    messageOutput.textContent = "เวลาสิ้นสุดต้องไม่อยู่ก่อนเวลาเริ่มต้น";
    endDateInput.setCustomValidity("เวลาสิ้นสุดต้องไม่อยู่ก่อนเวลาเริ่มต้น");
    endTimeInput.setCustomValidity("เวลาสิ้นสุดต้องไม่อยู่ก่อนเวลาเริ่มต้น");
    return;
  }

  endDateInput.setCustomValidity("");
  endTimeInput.setCustomValidity("");

  const difference = end.getTime() - start.getTime();
  const totalMinutes = Math.floor(difference / 60_000);
  const days = Math.floor(totalMinutes / (24 * 60));
  const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
  const minutes = totalMinutes % 60;

  daysOutput.textContent = String(days);
  hoursOutput.textContent = String(hours);
  minutesOutput.textContent = String(minutes);
  directionOutput.textContent = "คำนวณแล้ว";
  directionOutput.className = "direction future";
  messageOutput.textContent =
    totalMinutes === 0 ? "ระยะเวลาเท่ากับ 0 นาที" : "ระยะเวลาระหว่างสองช่วง";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!form.reportValidity()) {
    return;
  }

  update();
});

startDateInput.addEventListener("input", update);
startTimeInput.addEventListener("input", update);
endDateInput.addEventListener("input", update);
endTimeInput.addEventListener("input", update);

update();
