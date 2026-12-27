(() => {
  const form = document.getElementById('time-form');
  const startDateInput = document.getElementById('start-date');
  const startTimeInput = document.getElementById('start-time');
  const endDateInput = document.getElementById('end-date');
  const endTimeInput = document.getElementById('end-time');

  const timezoneDisplay = document.getElementById('timezone-display');
  const swapBtn = document.getElementById('swap-btn');
  const nowButtons = document.querySelectorAll('.btn-now');

  const directionEl = document.getElementById('direction');
  const messageEl = document.getElementById('message');
  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const totalSummaryEl = document.getElementById('total-summary');

  const MS_PER_MINUTE = 60 * 1000;
  const MS_PER_HOUR = 60 * MS_PER_MINUTE;
  const MS_PER_DAY = 24 * MS_PER_HOUR;

  // แสดงเขตเวลาจริงของอุปกรณ์ผู้ใช้
  function renderTimezone() {
    const tzName = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local';
    const offsetMin = -new Date().getTimezoneOffset();
    const sign = offsetMin >= 0 ? '+' : '-';
    const absMin = Math.abs(offsetMin);
    const offsetH = String(Math.floor(absMin / 60)).padStart(2, '0');
    const offsetM = String(absMin % 60).padStart(2, '0');
    timezoneDisplay.textContent = `${tzName} (UTC${sign}${offsetH}:${offsetM})`;
  }

  // เติมวันที่และเวลาปัจจุบันลงในชุดอินพุต (start หรือ end)
  function fillCurrentDateTime(target) {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const hh = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');

    if (target === 'start') {
      startDateInput.value = `${yyyy}-${mm}-${dd}`;
      startTimeInput.value = `${hh}:${min}`;
    } else {
      endDateInput.value = `${yyyy}-${mm}-${dd}`;
      endTimeInput.value = `${hh}:${min}`;
    }
  }

  // แปลงค่าจาก <input type="date"> และ <input type="time"> เป็น Local Date อย่างปลอดภัย
  function parseLocalDateTime(dateStr, timeStr) {
    if (!dateStr || !timeStr) return null;
    const [year, month, day] = dateStr.split('-').map(Number);
    const [hour, minute] = timeStr.split(':').map(Number);
    const date = new Date(year, month - 1, day, hour, minute, 0, 0);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  // จัดรูปแบบวันที่แสดงผลภาษาไทย
  function formatThaiDateTime(date) {
    return date.toLocaleString('th-TH', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }

  // รีเซ็ตการแสดงผลกลับสู่ค่าเริ่มต้น
  function resetResult() {
    directionEl.textContent = 'รอข้อมูล';
    directionEl.removeAttribute('data-state');
    messageEl.textContent = 'กรอกวันที่และเวลาเพื่อเริ่มนับ';
    daysEl.textContent = '—';
    hoursEl.textContent = '—';
    minutesEl.textContent = '—';
    totalSummaryEl.textContent = 'รวมทั้งหมด: — ชั่วโมง (— นาที)';
  }

  // ตรรกะคำนวณระยะเวลาหลัก
  function calculateDuration() {
    const start = parseLocalDateTime(startDateInput.value, startTimeInput.value);
    const end = parseLocalDateTime(endDateInput.value, endTimeInput.value);

    if (!start || !end) {
      resetResult();
      return;
    }

    const deltaMs = end.getTime() - start.getTime();
    const absMs = Math.abs(deltaMs);

    const days = Math.floor(absMs / MS_PER_DAY);
    const hours = Math.floor((absMs % MS_PER_DAY) / MS_PER_HOUR);
    const minutes = Math.floor((absMs % MS_PER_HOUR) / MS_PER_MINUTE);

    const totalMinutes = Math.floor(absMs / MS_PER_MINUTE);
    const totalHours = (absMs / MS_PER_HOUR).toLocaleString('th-TH', {
      maximumFractionDigits: 2,
    });

    if (deltaMs > 0) {
      directionEl.textContent = 'เดินหน้า (อนาคต)';
      directionEl.dataset.state = 'future';
      messageEl.textContent = `ตั้งแต่ ${formatThaiDateTime(start)} ถึง ${formatThaiDateTime(end)}`;
    } else if (deltaMs < 0) {
      directionEl.textContent = 'ย้อนหลัง (อดีต)';
      directionEl.dataset.state = 'past';
      messageEl.textContent = `เวลาสิ้นสุด (${formatThaiDateTime(end)}) อยู่ก่อนเวลาเริ่มต้น (${formatThaiDateTime(start)})`;
    } else {
      directionEl.textContent = 'เวลาเดียวกัน';
      directionEl.dataset.state = 'same';
      messageEl.textContent = `ทั้งสองช่วงตรงกับ ${formatThaiDateTime(start)} พอดี`;
    }

    daysEl.textContent = days.toLocaleString('th-TH');
    hoursEl.textContent = hours.toLocaleString('th-TH');
    minutesEl.textContent = minutes.toLocaleString('th-TH');
    totalSummaryEl.textContent = `รวมทั้งหมด: ${totalHours} ชั่วโมง (${totalMinutes.toLocaleString('th-TH')} นาที)`;
  }

  // Event: กดปุ่มคำนวณ
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    calculateDuration();
  });

  // Event: คำนวณอัตโนมัติเมื่อกรอกครบทั้ง 4 ช่อง
  [startDateInput, startTimeInput, endDateInput, endTimeInput].forEach((input) => {
    input.addEventListener('input', () => {
      if (startDateInput.value && startTimeInput.value && endDateInput.value && endTimeInput.value) {
        calculateDuration();
      }
    });
  });

  // Event: ปุ่ม "ใช้เวลาปัจจุบัน"
  nowButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      fillCurrentDateTime(btn.dataset.target);
      calculateDuration();
    });
  });

  // Event: ปุ่มสลับเวลาเริ่มต้นและสิ้นสุด
  swapBtn.addEventListener('click', () => {
    const tempDate = startDateInput.value;
    const tempTime = startTimeInput.value;
    startDateInput.value = endDateInput.value;
    startTimeInput.value = endTimeInput.value;
    endDateInput.value = tempDate;
    endTimeInput.value = tempTime;
    calculateDuration();
  });

  // Event: ปุ่มล้างค่า
  form.addEventListener('reset', () => {
    setTimeout(resetResult, 0);
  });

  // เริ่มต้นระบบ: แสดงเขตเวลา และตั้งค่าเวลาเริ่มต้นเป็นเวลาปัจจุบันให้อัตโนมัติ
  renderTimezone();
  fillCurrentDateTime('start');
})();
