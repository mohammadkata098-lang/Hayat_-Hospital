"use strict";

// =====================================
// مشفى الحياة - تخزين محلي
// =====================================

const STORAGE_KEY = "alhayat_hospital_data_v1";

const emptyData = {
  doctors: [],
  patients: [],
  appointments: [],
  clinics: [],
  equipment: [],
  finances: []
};

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return {
      ...emptyData,
      ...(saved && typeof saved === "object" ? saved : {})
    };
  } catch {
    return { ...emptyData };
  }
}

let data = loadData();
let role = "admin";
let editingDoctorId = null;
let editingPatientId = null;

const $ = id => document.getElementById(id);

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function safe(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function validPhoto(value) {
  if (!value) return "";
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function money(value) {
  return Number(value || 0).toLocaleString("en-US");
}

function notify(text, error = false) {
  $("notice").textContent = text;
  $("notice").style.color = error ? "#c94444" : "#168b88";
}

function isManager() {
  return role === "admin";
}

function canSeeFinance() {
  return role === "admin" || role === "accountant";
}

// =====================================
// التنقل بين الأقسام
// =====================================

document.querySelectorAll(".nav").forEach(button => {
  button.addEventListener("click", () => {
    const page = button.dataset.page;

    if (page === "accounting" && !canSeeFinance()) {
      notify("هذا القسم غير متاح في وضع المستخدم", true);
      return;
    }

    document.querySelectorAll(".page").forEach(section => {
      section.classList.add("hidden");
    });

    $(page).classList.remove("hidden");

    document.querySelectorAll(".nav").forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");
  });
});

// =====================================
// وضع العرض والصلاحيات الظاهرة
// =====================================

$("roleSelect").addEventListener("change", event => {
  role = event.target.value;

  document.querySelectorAll(".finance-only").forEach(element => {
    element.classList.toggle("hidden", !canSeeFinance());
  });

  document.querySelectorAll(".finance-nav").forEach(element => {
    element.classList.toggle("hidden", !canSeeFinance());
  });

  if (!canSeeFinance() && !$("accounting").classList.contains("hidden")) {
    $("home").classList.remove("hidden");
    $("accounting").classList.add("hidden");
    document.querySelectorAll(".nav").forEach(button => {
      button.classList.toggle("active", button.dataset.page === "home");
    });
  }

  renderAll();
  notify("تم تغيير وضع العرض");
});

// =====================================
// الأطباء
// =====================================

function renderDoctors() {
  $("doctorsTable").innerHTML = data.doctors.map(doctor => {
    const patientCount = data.patients.filter(
      patient => patient.doctorId === doctor.id
    ).length;

    const photo = validPhoto(doctor.photo);

    return `
      <tr>
        <td>${photo ? `<img src="${safe(photo)}" alt="الطبيب">` : "—"}</td>
        <td>${safe(doctor.name)}</td>
        <td>${safe(doctor.specialty)}</td>
        <td>${money(doctor.salary)} ل.س</td>
        <td>${money(doctor.fee)} ل.س</td>
        <td>${patientCount}</td>
        <td>
          ${isManager() ? `
            <button class="action edit" data-action="edit-doctor" data-id="${safe(doctor.id)}">تعديل</button>
            <button class="action delete" data-action="delete-doctor" data-id="${safe(doctor.id)}">حذف</button>
          ` : "عرض فقط"}
        </td>
      </tr>
    `;
  }).join("");
}

$("doctorForm").addEventListener("submit", event => {
  event.preventDefault();

  if (!isManager()) {
    notify("إضافة الأطباء متاحة للمدير فقط", true);
    return;
  }

  const doctor = {
    name: $("doctorName").value.trim(),
    specialty: $("doctorSpecialty").value.trim(),
    salary: Number($("doctorSalary").value),
    fee: Number($("doctorFee").value),
    photo: validPhoto($("doctorPhoto").value.trim())
  };

  if (!doctor.name || !doctor.specialty ||
      doctor.salary < 0 || doctor.fee < 0) {
    notify("يرجى التأكد من بيانات الطبيب", true);
    return;
  }

  if (editingDoctorId) {
    const index = data.doctors.findIndex(d => d.id === editingDoctorId);
    if (index !== -1) {
      data.doctors[index] = { ...data.doctors[index], ...doctor };
    }
    editingDoctorId = null;
    $("doctorSubmit").textContent = "إضافة طبيب";
  } else {
    data.doctors.push({ id: newId(), ...doctor });
  }

  saveData();
  event.target.reset();
  $("doctorCancel").classList.add("hidden");
  renderAll();
  notify("تم حفظ بيانات الطبيب");
});

$("doctorCancel").addEventListener("click", () => {
  editingDoctorId = null;
  $("doctorForm").reset();
  $("doctorSubmit").textContent = "إضافة طبيب";
  $("doctorCancel").classList.add("hidden");
});

// =====================================
// المرضى
// =====================================

function renderPatients() {
  $("patientsTable").innerHTML = data.patients.map(patient => {
    const doctor = data.doctors.find(d => d.id === patient.doctorId);
    const photo = validPhoto(patient.photo);

    return `
      <tr>
        <td>${photo ? `<img src="${safe(photo)}" alt="المريض">` : "—"}</td>
        <td>${safe(patient.name)}</td>
        <td>${safe(patient.age)}</td>
        <td>${safe(doctor ? doctor.name : "غير محدد")}</td>
        <td>${safe(patient.condition || "—")}</td>
        <td>
          ${isManager() ? `
            <button class="action edit" data-action="edit-patient" data-id="${safe(patient.id)}">تعديل</button>
            <button class="action delete" data-action="delete-patient" data-id="${safe(patient.id)}">حذف</button>
          ` : "عرض فقط"}
        </td>
      </tr>
    `;
  }).join("");
}

$("patientForm").addEventListener("submit", event => {
  event.preventDefault();

  const patient = {
    name: $("patientName").value.trim(),
    age: Number($("patientAge").value),
    doctorId: $("patientDoctor").value,
    condition: $("patientCondition").value.trim(),
    photo: validPhoto($("patientPhoto").value.trim())
  };

  if (!patient.name || patient.age < 0 || !patient.doctorId) {
    notify("يرجى إدخال بيانات المريض بشكل صحيح", true);
    return;
  }

  if (editingPatientId) {
    if (!isManager()) return;

    const index = data.patients.findIndex(p => p.id === editingPatientId);
    if (index !== -1) {
      data.patients[index] = { ...data.patients[index], ...patient };
    }

    editingPatientId = null;
    $("patientSubmit").textContent = "إضافة مريض";
  } else {
    data.patients.push({ id: newId(), ...patient });
  }

  saveData();
  event.target.reset();
  $("patientCancel").classList.add("hidden");
  renderAll();
  notify("تم حفظ بيانات المريض");
});

$("patientCancel").addEventListener("click", () => {
  editingPatientId = null;
  $("patientForm").reset();
  $("patientSubmit").textContent = "إضافة مريض";
  $("patientCancel").classList.add("hidden");
});

// =====================================
// تحديث قوائم الأطباء والمرضى
// =====================================

function renderSelects() {
  $("patientDoctor").innerHTML =
    '<option value="">اختر الطبيب</option>' +
    data.doctors.map(d =>
      `<option value="${safe(d.id)}">${safe(d.name)} - ${safe(d.specialty)}</option>`
    ).join("");

  $("appointmentDoctor").innerHTML =
    '<option value="">اختر الطبيب</option>' +
    data.doctors.map(d =>
      `<option value="${safe(d.id)}">${safe(d.name)}</option>`
    ).join("");

  $("appointmentPatient").innerHTML =
    '<option value="">اختر المريض</option>' +
    data.patients.map(p =>
      `<option value="${safe(p.id)}">${safe(p.name)}</option>`
    ).join("");
}

// =====================================
// المواعيد
// =====================================

function renderAppointments() {
  $("appointmentsTable").innerHTML = data.appointments.map(appointment => {
    const patient = data.patients.find(p => p.id === appointment.patientId);
    const doctor = data.doctors.find(d => d.id === appointment.doctorId);

    return `
      <tr>
        <td>${safe(patient?.name || "مريض محذوف")}</td>
        <td>${safe(doctor?.name || "طبيب محذوف")}</td>
        <td>${safe(appointment.date)}</td>
        <td>${safe(appointment.time)}</td>
        <td>
          ${isManager() ? `
            <button class="action delete" data-action="delete-appointment" data-id="${safe(appointment.id)}">حذف</button>
          ` : "—"}
        </td>
      </tr>
    `;
  }).join("");
}

$("appointmentForm").addEventListener("submit", event => {
  event.preventDefault();

  const appointment = {
    patientId: $("appointmentPatient").value,
    doctorId: $("appointmentDoctor").value,
    date: $("appointmentDate").value,
    time: $("appointmentTime").value
  };

  if (!appointment.patientId || !appointment.doctorId ||
      !appointment.date || !appointment.time) {
    notify("أكمل بيانات الموعد", true);
    return;
  }

  data.appointments.push({ id: newId(), ...appointment });
  saveData();
  event.target.reset();
  renderAll();
  notify("تم حجز الموعد بنجاح");
});

// =====================================
// العيادات
// =====================================

function renderClinics() {
  $("clinicsTable").innerHTML = data.clinics.map(clinic => `
    <tr>
      <td>${safe(clinic.name)}</td>
      <td>${safe(clinic.description || "—")}</td>
      <td>
        ${isManager() ? `
          <button class="action delete" data-action="delete-clinic" data-id="${safe(clinic.id)}">حذف</button>
        ` : "—"}
      </td>
    </tr>
  `).join("");
}

$("clinicForm").addEventListener("submit", event => {
  event.preventDefault();

  if (!isManager()) {
    notify("إدارة العيادات متاحة للمدير فقط", true);
    return;
  }

  data.clinics.push({
    id: newId(),
    name: $("clinicName").value.trim(),
    description: $("clinicDescription").value.trim()
  });

  saveData();
  event.target.reset();
  renderAll();
  notify("تمت إضافة العيادة");
});

// =====================================
// المعدات الطبية
// =====================================

function renderEquipment() {
  $("equipmentTable").innerHTML = data.equipment.map(item => `
    <tr>
      <td>${safe(item.name)}</td>
      <td>${safe(item.quantity)}</td>
      <td>${safe(item.description || "—")}</td>
      <td>
        ${isManager() ? `
          <button class="action delete" data-action="delete-equipment" data-id="${safe(item.id)}">حذف</button>
        ` : "—"}
      </td>
    </tr>
  `).join("");
}

$("equipmentForm").addEventListener("submit", event => {
  event.preventDefault();

  if (!isManager()) {
    notify("إدارة المعدات متاحة للمدير فقط", true);
    return;
  }

  const quantity = Number($("equipmentQuantity").value);

  if (quantity < 0) {
    notify("الكمية غير صحيحة", true);
    return;
  }

  data.equipment.push({
    id: newId(),
    name: $("equipmentName").value.trim(),
    quantity,
    description: $("equipmentDescription").value.trim()
  });

  saveData();
  event.target.reset();
  renderAll();
  notify("تمت إضافة الجهاز");
});

// =====================================
// المحاسبة
// =====================================

function renderFinances() {
  $("financeTable").innerHTML = data.finances.map(item => `
    <tr>
      <td>${item.type === "revenue" ? "إيراد" : "مصروف"}</td>
      <td>${safe(item.name)}</td>
      <td>${money(item.amount)} ل.س</td>
      <td>${safe(item.date)}</td>
      <td>
        ${isManager() ? `
          <button class="action delete" data-action="delete-finance" data-id="${safe(item.id)}">حذف</button>
        ` : "—"}
      </td>
    </tr>
  `).join("");
}

$("financeForm").addEventListener("submit", event => {
  event.preventDefault();

  if (!canSeeFinance()) {
    notify("لا تملك صلاحية المحاسبة", true);
    return;
  }

  const amount = Number($("financeAmount").value);

  if (!Number.isFinite(amount) || amount <= 0) {
    notify("أدخل مبلغاً صحيحاً", true);
    return;
  }

  data.finances.push({
    id: newId(),
    type: $("financeType").value,
    name: $("financeName").value.trim(),
    amount,
    date: $("financeDate").value
  });

  saveData();
  event.target.reset();
  renderAll();
  notify("تم تسجيل الحركة المالية");
});

// =====================================
// تعديل وحذف السجلات
// =====================================

document.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const id = button.dataset.id;
  const action = button.dataset.action;

  if (action === "edit-doctor") {
    if (!isManager()) return;

    const doctor = data.doctors.find(d => d.id === id);
    if (!doctor) return;

    editingDoctorId = id;
    $("doctorName").value = doctor.name;
    $("doctorSpecialty").value = doctor.specialty;
    $("doctorSalary").value = doctor.salary;
    $("doctorFee").value = doctor.fee;
    $("doctorPhoto").value = doctor.photo || "";
    $("doctorSubmit").textContent = "حفظ التعديل";
    $("doctorCancel").classList.remove("hidden");
    $("doctors").scrollIntoView({ behavior: "smooth" });
    return;
  }

  if (action === "edit-patient") {
    if (!isManager()) return;

    const patient = data.patients.find(p => p.id === id);
    if (!patient) return;

    editingPatientId = id;
    $("patientName").value = patient.name;
    $("patientAge").value = patient.age;
    $("patientDoctor").value = patient.doctorId;
    $("patientCondition").value = patient.condition || "";
    $("patientPhoto").value = patient.photo || "";
    $("patientSubmit").textContent = "حفظ التعديل";
    $("patientCancel").classList.remove("hidden");
    $("patients").scrollIntoView({ behavior: "smooth" });
    return;
  }

  const deleteMap = {
    "delete-doctor": "doctors",
    "delete-patient": "patients",
    "delete-appointment": "appointments",
    "delete-clinic": "clinics",
    "delete-equipment": "equipment",
    "delete-finance": "finances"
  };

  const listName = deleteMap[action];
  if (!listName) return;

  if (action === "delete-finance" && !isManager()) {
    notify("حذف الحركات المالية متاح للمدير فقط", true);
    return;
  }

  if (action !== "delete-finance" && !isManager()) {
    notify("الحذف متاح للمدير فقط", true);
    return;
  }

  if (!confirm("هل أنت متأكد من حذف هذا السجل؟")) return;

  data[listName] = data[listName].filter(item => item.id !== id);

  if (action === "delete-doctor") {
    data.patients.forEach(patient => {
      if (patient.doctorId === id) patient.doctorId = "";
    });
  }

  saveData();
  renderAll();
  notify("تم الحذف");
});

// =====================================
// الإحصائيات والعرض العام
// =====================================

function renderStatistics() {
  $("statDoctors").textContent = data.doctors.length;
  $("statPatients").textContent = data.patients.length;
  $("statAppointments").textContent = data.appointments.length;
  $("statClinics").textContent = data.clinics.length;

  const revenue = data.finances
    .filter(item => item.type === "revenue")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const expenses = data.finances
    .filter(item => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  $("statRevenue").textContent = money(revenue);
  $("statExpenses").textContent = money(expenses);
  $("statProfit").textContent = money(revenue - expenses);
}

function renderAll() {
  renderDoctors();
  renderPatients();
  renderAppointments();
  renderClinics();
  renderEquipment();
  renderFinances();
  renderSelects();
  renderStatistics();

  document.querySelectorAll(".finance-only").forEach(element => {
    element.classList.toggle("hidden", !canSeeFinance());
  });

  document.querySelectorAll(".finance-nav").forEach(element => {
    element.classList.toggle("hidden", !canSeeFinance());
  });
}

// =====================================
// تشغيل التطبيق
// =====================================

$("financeDate").value = new Date().toISOString().slice(0, 10);
renderAll();
