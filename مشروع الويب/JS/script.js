// --- التنقل بين الصفحات ---
const navButtons = document.querySelectorAll('nav button');
const allSections = document.querySelectorAll('section');

navButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.target;
    allSections.forEach(sec => sec.classList.remove('active'));
    document.getElementById(target).classList.add('active');
    navButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    if(target === 'registerSection') renderStudentsTable();
    if(target === 'attendanceSection') renderStudentOptions();
    if(target === 'dashboardSection') updateDashboard();
  });
});

// --- بيانات الطلاب والحضور ---
let students = JSON.parse(localStorage.getItem('students') || '[]');
let attendance = JSON.parse(localStorage.getItem('attendance') || '[]');

// --- متغير مؤقت لبصمة الطالب ---
let currentFingerprint = '';

// --- محاكاة التقاط البصمة ---
document.getElementById('captureFingerprint').addEventListener('click', () => {
  currentFingerprint = 'FP-' + Math.random().toString(36).substring(2, 15);
  document.getElementById('fingerprintResult').textContent = `تم التقاط بصمة: ${currentFingerprint}`;
});

// --- تسجيل طالب ---
document.getElementById('registerForm').addEventListener('submit', e => {
  e.preventDefault();
  if(!currentFingerprint) {
    alert('يرجى التقاط بصمة الطالب أولاً!');
    return;
  }
  const name = document.getElementById('stuName').value.trim();
  const uniId = document.getElementById('stuId').value.trim();
  const major = document.getElementById('stuMajor').value.trim();
  const nationality = document.getElementById('stuNationality').value;
  const level = document.getElementById('stuLevel').value;
  const photoInput = document.getElementById('stuPhoto');

  if(!(name && uniId && major && nationality && level && photoInput.files.length)) {
    alert('يرجى ملء جميع الحقول!');
    return;
  }

  const reader = new FileReader();
  reader.onload = function(evt) {
    const photoData = evt.target.result;

    students.push({
      name, uniId, major, nationality, level, photoData, fingerprint: currentFingerprint
    });
    localStorage.setItem('students', JSON.stringify(students));

    alert('تم إضافة الطالب بنجاح!');
    document.getElementById('registerForm').reset();
    currentFingerprint = '';
    document.getElementById('fingerprintResult').textContent = '';
    renderStudentsTable();
  };
  reader.readAsDataURL(photoInput.files[0]);
});

// --- عرض الطلاب في الجدول ---
function renderStudentsTable() {
  const tbody = document.querySelector('#studentsTable tbody');
  tbody.innerHTML = '';
  students.forEach((stu, i) => {
    tbody.innerHTML += `
      <tr>
        <td>${i+1}</td>
        <td><img src="${stu.photoData}" class="student-photo" alt="صورة ${stu.name}"></td>
        <td>${stu.name}</td>
        <td>${stu.uniId}</td>
        <td>${stu.major}</td>
        <td>${stu.nationality}</td>
        <td>${stu.level}</td>
        <td>${stu.fingerprint}</td>
      </tr>
    `;
  });
}

// --- القائمة لاختيار الطالب في تسجيل الحضور ---
function renderStudentOptions() {
  const select = document.getElementById('selectStudent');
  select.innerHTML = '<option value="">-- اختر طالبًا --</option>';
  students.forEach(stu => {
    select.innerHTML += `<option value="${stu.fingerprint}">${stu.name} - ${stu.uniId}</option>`;
  });
  document.getElementById('markAttendanceBtn').disabled = true;
  document.getElementById('attendanceDetails').innerHTML = '';
}

// تفعيل زر تسجيل الحضور وإظهار بيانات الطالب المختار
document.getElementById('selectStudent').addEventListener('change', function() {
  if(this.value) {
    document.getElementById('markAttendanceBtn').disabled = false;
    let stu = students.find(s => s.fingerprint === this.value);
    if(stu) {
      document.getElementById('attendanceDetails').innerHTML = `
        <p><strong>الاسم: </strong>${stu.name}</p>
        <p><strong>الرقم الجامعي: </strong>${stu.uniId}</p>
        <p><strong>التخصص: </strong>${stu.major}</p>
        <p><strong>الجنسية: </strong>${stu.nationality}</p>
        <p><strong>المستوى: </strong>${stu.level}</p>
        <img src="${stu.photoData}" alt="صورة ${stu.name}" class="student-photo"/>
      `;
    }
  } else {
    document.getElementById('markAttendanceBtn').disabled = true;
    document.getElementById('attendanceDetails').innerHTML = '';
  }
});

// --- تسجيل الحضور ---
document.getElementById('markAttendanceBtn').addEventListener('click', () => {
  const fp = document.getElementById('selectStudent').value;
  if(!fp) {
    alert('اختر طالباً صحيحاً!');
    return;
  }
  let student = students.find(s => s.fingerprint === fp);
  if(!student) {
    alert('لم يتم العثور على الطالب!');
    return;
  }

  let now = new Date();
  let existEntryIdx = attendance.findIndex(att => att.uniId === student.uniId && new Date(att.date).toDateString() === now.toDateString());

  if(existEntryIdx === -1) {
    // تسجيل الدخول
    attendance.push({
      uniId: student.uniId,
      name: student.name,
      major: student.major,
      nationality: student.nationality,
      level: student.level,
      photoData: student.photoData,
      fingerprint: student.fingerprint,
      enterTime: now.toLocaleTimeString(),
      exitTime: '',
      date: now.toISOString()
    });
    alert('تم تسجيل دخول الطالب.');
  } else {
    // تسجيل الخروج
    if(attendance[existEntryIdx].exitTime === '') {
      attendance[existEntryIdx].exitTime = now.toLocaleTimeString();
      alert('تم تسجيل خروج الطالب.');
    } else {
      alert('تم تسجيل حضور وخروج الطالب لهذا اليوم بالفعل.');
    }
  }
  localStorage.setItem('attendance', JSON.stringify(attendance));
  renderAttendanceTable();
});

// --- عرض الحضور اليومي ---
function renderAttendanceTable() {
  const tbody = document.querySelector('#attendanceTable tbody');
  tbody.innerHTML = '';
  let today = new Date().toDateString();
  attendance.forEach(att => {
    if(new Date(att.date).toDateString() === today) {
      tbody.innerHTML += `<tr>
        <td>${att.name}</td>
        <td>${att.uniId}</td>
        <td>${att.major}</td>
        <td>${att.nationality}</td>
        <td>${att.level}</td>
        <td>${att.enterTime}</td>
        <td>${att.exitTime || '---'}</td>
      </tr>`;
    }
  });
}

// --- تحديث لوحة التحكم ---
function updateDashboard() {
  if(students.length === 0) {
    setProgress('dailyProgressBar', 0);
    setProgress('weeklyProgressBar', 0);
    return;
  }
  let today = new Date();
  let startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  let startOfWeek = new Date(today.getFullYear(), today.getMonth(), today.getDate() - today.getDay());

  let dailyAttendance = attendance.filter(att => new Date(att.date) >= startOfDay);
  let dailyPerc = ((dailyAttendance.length / students.length) * 100).toFixed(2);
  setProgress('dailyProgressBar', dailyPerc);

  let weeklyAttendance = attendance.filter(att => new Date(att.date) >= startOfWeek);
  let uniqueIds = [...new Set(weeklyAttendance.map(att => att.uniId))];
  let weeklyPerc = ((uniqueIds.length / students.length) * 100).toFixed(2);
  setProgress('weeklyProgressBar', weeklyPerc);
}

function setProgress(id, val) {
  let elem = document.getElementById(id);
  elem.style.width = val + '%';
  elem.textContent = val + '%';
}

// --- تصدير Excel ---
function exportExcel(data, filename) {
  let wb = XLSX.utils.book_new();
  let ws = XLSX.utils.json_to_sheet(data);
  XLSX.utils.book_append_sheet(wb, ws, "تقرير");
  XLSX.writeFile(wb, filename);
}

document.getElementById('exportDailyExcel').addEventListener('click', () => {
  let today = new Date().toDateString();
  let dailyData = attendance.filter(a => new Date(a.date).toDateString() === today)
    .map(a => {
      return {
        "الاسم": a.name,
        "الرقم الجامعي": a.uniId,
        "التخصص": a.major,
        "الجنسية": a.nationality,
        "المستوى": a.level,
        "وقت الدخول": a.enterTime,
        "وقت الخروج": a.exitTime || '-'
      };
    });
  if(dailyData.length === 0) alert('لا توجد بيانات حضور لليوم.');
  else exportExcel(dailyData, `تقرير_اليوم_${today}.xlsx`);
});

document.getElementById('exportWeeklyExcel').addEventListener('click', () => {
  let today = new Date();
  let startOfWeek = new Date(today.getFullYear(), today.getMonth(), today.getDate() - today.getDay());
  let weeklyData = attendance.filter(a => new Date(a.date) >= startOfWeek)
    .map(a => {
      return {
        "الاسم": a.name,
        "الرقم الجامعي": a.uniId,
        "التخصص": a.major,
        "الجنسية": a.nationality,
        "المستوى": a.level,
        "وقت الدخول": a.enterTime,
        "وقت الخروج": a.exitTime || '-'
      };
    });
  if(weeklyData.length === 0) alert('لا توجد بيانات حضور للأسبوع.');
  else exportExcel(weeklyData, `تقرير_الأسبوع_${today.toDateString()}.xlsx`);
});

document.getElementById('exportStudentsExcel').addEventListener('click', () => {
  let stuData = students.map(s => ({
    "الاسم": s.name,
    "الرقم الجامعي": s.uniId,
    "التخصص": s.major,
    "الجنسية": s.nationality,
    "المستوى": s.level
  }));
  if(stuData.length === 0) alert('لا توجد طلاب مسجلين.');
  else exportExcel(stuData, 'قائمة_الطلاب.xlsx');
});

// --- تصدير PDF للحضور اليومي ---
document.getElementById('exportAttendancePDF').addEventListener('click', () => {
  const { jsPDF } = window.jspdf;
  let doc = new jsPDF();

  doc.setFontSize(14);
  doc.text("تقرير حضور الطلاب", 105, 20, null, null, "center");

  let today = new Date().toDateString();
  let dailyData = attendance.filter(a => new Date(a.date).toDateString() === today);

  if(dailyData.length === 0) {
    alert('لا توجد بيانات حضور لليوم.');
    return;
  }

  const col = ["الاسم", "الرقم الجامعي", "التخصص", "الجنسية", "المستوى", "وقت الدخول", "وقت الخروج"];
  const rows = dailyData.map(item => [item.name, item.uniId, item.major, item.nationality, item.level, item.enterTime, item.exitTime || "-"]);

  doc.autoTable({
    head: [col],
    body: rows,
    startY: 30,
    styles: { font: "helvetica", fontSize: 9 },
    headStyles: { fillColor: [26, 115, 232] },
    margin: { left: 10, right: 10 }
  });

  doc.save(`تقرير_اليوم_${today}.pdf`);
});

// استدعاء العرض المبدئي للطلاب
renderStudentsTable();
