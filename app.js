"use strict";

/* =====================================
   مشفى الحياة - نظام الإدارة
   تخزين محلي بدون Firebase
===================================== */

const STORAGE_KEY = "alhayat_hospital_data_v1";
const SESSION_KEY = "alhayat_hospital_session";

/* حسابات الدخول التجريبية */
const ACCOUNTS = {
  admin: {
    username: "admin",
    password: "admin123",
    role: "admin",
    title: "مدير"
  },
  accountant: {
    username: "accountant",
    password: "account123",
    role: "accountant",
    title: "محاسب"
  },
  user: {
    username: "user",
    password: "user123",
    role: "user",
    title: "مستخدم"
  }
};

/* صور حقيقية للاختصاصات */
const SPECIALTY_IMAGES = {
  "قلبية": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1000",
  "قلب": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1000",
  "عصبية": "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=1000",
  "أعصاب": "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=1000",
  "عظمية": "https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=1000",
  "عيون": "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1000",
  "أطفال": "https://images.unsplash.com/photo-1516627145497-ae6968895b74?w=1000",
  "جلدية": "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=1000",
  "أسنان": "https://images.unsplash.com/photo-1606811971618-4486d14f3f99?w=1000",
  "نسائية": "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=1000"
};

const DEFAULT_DATA = {
  doctors: [],
  patients: [],
  appointments: [],
  clinics: [],
  equipment: [],
  finance: []
};

let data = loadData();
let currentUser = null;
let editingDoctor = null;
let editingPatient = null;

/* =====================================
   أدوات مساعدة
===================================== */

function $(id) {
  return document.getElementById(id);
}

function makeId() {
  return Date.now().toString(36) +
    Math.random().toString(36).slice(2, 8);
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function money(value) {
  return Number(value || 0).toLocaleString("ar-SY");
}

function today() {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString().slice(0, 10);
}

function showNotice(message) {
  const notice = $("notice");
  if (!notice) return;

  notice.textContent = message;

  clearTimeout(showNotice.timer);
  showNotice.timer = setTimeout(() => {
    notice.textContent = "";
  }, 3500);
}

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (!saved || typeof saved !== "object") {
      return structuredClone(DEFAULT_DATA);
    }

    return {
      ...structuredClone(DEFAULT_DATA),
      ...saved
    };
  } catch (error) {
    console.error("خطأ في قراءة البيانات:", error);
    return structuredClone(DEFAULT_DATA);
  }
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error(error);
    alert("مساحة التخزين غير كافية. حاول استخدام صور أصغر.");
    return false;
  }
}

function readImage(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      resolve("");
      return;
    }

    if (!file.type.startsWith("image/")) {
      reject(new Error("الملف المختار ليس صورة"));
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      reject(new Error("حجم الصورة يجب ألا يتجاوز 2 ميغابايت"));
      return;
    }

    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("تعذر قراءة الصورة"));

    reader.readAsDataURL(file);
  });
}

function doctorName(id) {
  const doctor = data.doctors.find(item => item.id === id);
  return doctor ? doctor.name : "غير محدد";
}

function patientName(id) {
  const patient = data.patients.find(item => item.id === id);
  return patient ? patient.name : "غير محدد";
}

/* =====================================
   تسجيل الدخول والخروج
===================================== */

function login(event) {
  event.preventDefault();

  const username = $("loginUsername").value.trim();
  const password = $("loginPassword").value;
  const role = $("loginRole").value;

  const account = ACCOUNTS[role];

  if (
    !account ||
    account.username !== username ||
    account.password !== password
  ) {
    $("loginError").textContent =
      "اسم المستخدم أو كلمة المرور غير صحيحة";
    return;
  }

  currentUser = {
    username: account.username,
    role: account.role,
    title: account.title
  };

  sessionStorage.setItem(
    SESSION_KEY,
    JSON.stringify(currentUser)
  );

  $("loginError").textContent = "";
  showApplication();
}

function showApplication() {
  $("loginScreen").classList.add("hidden");
  $("appShell").classList.remove("hidden");

  $("currentRole").textContent = currentUser.title;

  applyPermissions();
  renderAll();
  openPage("home");
}

function logout() {
  sessionStorage.removeItem(SESSION_KEY);
  currentUser = null;

  $("appShell").classList.add("hidden");
  $("loginScreen").classList.remove("hidden");

  $("loginForm").reset();
  $("loginError").textContent = "";
}

function restoreSession() {
  try {
    const saved = JSON.parse(
      sessionStorage.getItem(SESSION_KEY)
    );

    if (
      saved &&
      ACCOUNTS[saved.role] &&
      saved.username === ACCOUNTS[saved.role].username
    ) {
      currentUser = saved;
      showApplication();
    }
  } catch (error) {
    sessionStorage.removeItem(SESSION_KEY);
  }
}

/* =====================================
   الصلاحيات
===================================== */

function applyPermissions() {
  const role = currentUser.role;

  document.querySelectorAll(".finance-nav, .finance-only")
    .forEach(element => {
      element.classList.toggle(
        "hidden",
        role === "user"
      );
    });

  document.querySelectorAll(".nav").forEach(button => {
    const page = button.dataset.page;

    if (role === "accountant") {
      button.classList.toggle(
        "hidden",
        !["home", "accounting"].includes(page)
      );
    }
  });

  if (role === "user") {
    document.querySelectorAll(
      "#doctorForm, #clinicForm, #equipmentForm, #financeForm"
    ).forEach(form => form.classList.add("hidden"));
  } else {
    document.querySelectorAll(
      "#doctorForm, #clinicForm, #equipmentForm, #financeForm"
    ).forEach(form => form.classList.remove("hidden"));
  }

  if (role === "accountant") {
    document.querySelectorAll(
      "#doctorForm, #clinicForm, #equipmentForm"
    ).forEach(form => form.classList.add("hidden"));
  }
}

function canManage() {
  return currentUser &&
    currentUser.role === "admin";
}

function canUseFinance() {
  return currentUser &&
    ["admin", "accountant"].includes(currentUser.role);
}

/* =====================================
   التنقل بين الصفحات
===================================== */

function openPage(pageId) {
  if (!currentUser) return;

  if (
    currentUser.role === "accountant" &&
    !["home", "accounting"].includes(pageId)
  ) {
    return;
  }

  if (
    currentUser.role === "user" &&
    pageId === "accounting"
  ) {
    return;
  }

  document.querySelectorAll(".page").forEach(page => {
    page.classList.toggle(
      "hidden",
      page.id !== pageId
    );
  });

  document.querySelectorAll(".nav").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === pageId
    );
  });
}

/* =====================================
   تحديث القوائم والإحصائيات
===================================== */

function renderAll() {
  renderDoctors();
  renderPatients();
  renderAppointments();
  renderClinics();
  renderEquipment();
  renderFinance();
  renderStats();
  updateSelects();
}

function renderStats() {
  $("statDoctors").textContent = data.doctors.length;
  $("statPatients").textContent = data.patients.length;
  $("statAppointments").textContent = data.appointments.length;
  $("statClinics").textContent = data.clinics.length;

  const revenue = data.finance
    .filter(item => item.type === "revenue")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  const expenses = data.finance
    .filter(item => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount), 0);

  $("statRevenue").textContent = money(revenue);
  $("statExpenses").textContent = money(expenses);
  $("statProfit").textContent = money(revenue - expenses);
}

function updateSelects() {
  const doctorOptions = data.doctors.map(doctor =>
    `<option value="${escapeHTML(doctor.id)}">${escapeHTML(doctor.name)} - ${escapeHTML(doctor.specialty)}</option>`
  ).join("");

  const patientOptions = data.patients.map(patient =>
    `<option value="${escapeHTML(patient.id)}">${escapeHTML(patient.name)}</option>`
  ).join("");

  $("patientDoctor").innerHTML =
    '<option value="">اختر الطبيب</option>' + doctorOptions;

  $("appointmentDoctor").innerHTML =
    '<option value="">اختر الطبيب</option>' + doctorOptions;

  $("appointmentPatient").innerHTML =
    '<option value="">اختر المريض</option>' + patientOptions;
}

/* =====================================
   الأطباء
===================================== */

async function saveDoctor(event) {
  event.preventDefault();

  if (!canManage()) return;

  try {
    const photoFile = $("doctorPhoto").files[0];

    const oldDoctor = editingDoctor
      ? data.doctors.find(item => item.id === editingDoctor)
      : null;

    const photo = photoFile
      ? await readImage(photoFile)
      : oldDoctor?.photo || "";

    const doctor = {
      id: editingDoctor || makeId(),
      name: $("doctorName").value.trim(),
      specialty: $("doctorSpecialty").value.trim(),
      salary: Number($("doctorSalary").value),
      fee: Number($("doctorFee").value),
      photo
    };

    if (!doctor.name || !doctor.specialty) return;

    if (editingDoctor) {
      const index = data.doctors.findIndex(
        item => item.id === editingDoctor
      );
      data.doctors[index] = doctor;
    } else {
      data.doctors.push(doctor);
    }

    if (!saveData()) return;

    resetDoctorForm();
    renderAll();
    showNotice("تم حفظ بيانات الطبيب بنجاح");
  } catch (error) {
    alert(error.message);
  }
}

function renderDoctors() {
  $("doctorsTable").innerHTML = data.doctors.map(doctor => {
    const count = data.patients.filter(
      patient => patient.doctorId === doctor.id
    ).length;

    return `
      <tr>
        <td>${doctor.photo
          ? `<img src="${doctor.photo}" alt="صورة الطبيب">`
          : "بدون صورة"}</td>
        <td>${escapeHTML(doctor.name)}</td>
        <td>${escapeHTML(doctor.specialty)}</td>
        <td>${money(doctor.salary)} ل.س</td>
        <td>${money(doctor.fee)} ل.س</td>
        <td>${count}</td>
        <td>${canManage() ? `
          <button class="action edit" data-action="edit-doctor" data-id="${escapeHTML(doctor.id)}">تعديل</button>
          <button class="action delete" data-action="delete-doctor" data-id="${escapeHTML(doctor.id)}">حذف</button>
        ` : "عرض فقط"}</td>
      </tr>
    `;
  }).join("");
}

function editDoctor(id) {
  if (!canManage()) return;

  const doctor = data.doctors.find(item => item.id === id);
  if (!doctor) return;

  editingDoctor = id;

  $("doctorName").value = doctor.name;
  $("doctorSpecialty").value = doctor.specialty;
  $("doctorSalary").value = doctor.salary;
  $("doctorFee").value = doctor.fee;

  $("doctorSubmit").textContent = "حفظ التعديل";
  $("doctorCancel").classList.remove("hidden");

  openPage("doctors");
}

function resetDoctorForm() {
  $("doctorForm").reset();
  editingDoctor = null;
  $("doctorSubmit").textContent = "إضافة طبيب";
  $("doctorCancel").classList.add("hidden");
}

function deleteDoctor(id) {
  if (!canManage()) return;

  if (!confirm("هل تريد حذف هذا الطبيب؟")) return;

  data.doctors = data.doctors.filter(item => item.id !== id);
  saveData();
  renderAll();
  showNotice("تم حذف الطبيب");
}

/* =====================================
   المرضى
===================================== */

async function savePatient(event) {
  event.preventDefault();

  if (currentUser.role === "accountant") return;

  try {
    const photoFile = $("patientPhoto").files[0];

    const oldPatient = editingPatient
      ? data.patients.find(item => item.id === editingPatient)
      : null;

    const photo = photoFile
      ? await readImage(photoFile)
      : oldPatient?.photo || "";

    const patient = {
      id: editingPatient || makeId(),
      name: $("patientName").value.trim(),
      age: Number($("patientAge").value),
      doctorId: $("patientDoctor").value,
      condition: $("patientCondition").value.trim(),
      photo
    };

    if (!patient.name || !patient.doctorId) {
      alert("يرجى إدخال اسم المريض واختيار الطبيب");
      return;
    }

    if (editingPatient) {
      const index = data.patients.findIndex(
        item => item.id === editingPatient
      );
      data.patients[index] = patient;
    } else {
      data.patients.push(patient);
    }

    if (!saveData()) return;

    resetPatientForm();
    renderAll();
    showNotice("تم حفظ بيانات المريض");
  } catch (error) {
    alert(error.message);
  }
}

function renderPatients() {
  $("patientsTable").innerHTML = data.patients.map(patient => `
    <tr>
      <td>${patient.photo
        ? `<img src="${patient.photo}" alt="صورة المريض">`
        : "بدون صورة"}</td>
      <td>${escapeHTML(patient.name)}</td>
      <td>${money(patient.age)}</td>
      <td>${escapeHTML(doctorName(patient.doctorId))}</td>
      <td>${escapeHTML(patient.condition)}</td>
      <td>${currentUser.role !== "accountant" ? `
        <button class="action edit" data-action="edit-patient" data-id="${escapeHTML(patient.id)}">تعديل</button>
        <button class="action delete" data-action="delete-patient" data-id="${escapeHTML(patient.id)}">حذف</button>
      ` : "عرض فقط"}</td>
    </tr>
  `).join("");
}

function editPatient(id) {
  if (currentUser.role === "accountant") return;

  const patient = data.patients.find(item => item.id === id);
  if (!patient) return;

  editingPatient = id;

  $("patientName").value = patient.name;
  $("patientAge").value = patient.age;
  $("patientDoctor").value = patient.doctorId;
  $("patientCondition").value = patient.condition;

  $("patientSubmit").textContent = "حفظ التعديل";
  $("patientCancel").classList.remove("hidden");

  openPage("patients");
}

function resetPatientForm() {
  $("patientForm").reset();
  editingPatient = null;
  $("patientSubmit").textContent = "إضافة مريض";
  $("patientCancel").classList.add("hidden");
}

function deletePatient(id) {
  if (currentUser.role === "accountant") return;

  if (!confirm("هل تريد حذف هذا المريض؟")) return;

  data.patients = data.patients.filter(item => item.id !== id);
  data.appointments = data.appointments.filter(
    item => item.patientId !== id
  );

  saveData();
  renderAll();
  showNotice("تم حذف المريض ومواعيده");
}

/* =====================================
   المواعيد
===================================== */

function saveAppointment(event) {
  event.preventDefault();

  if (currentUser.role === "accountant") return;

  const appointment = {
    id: makeId(),
    patientId: $("appointmentPatient").value,
    doctorId: $("appointmentDoctor").value,
    date: $("appointmentDate").value,
    time: $("appointmentTime").value
  };

  if (
    !appointment.patientId ||
    !appointment.doctorId ||
    !appointment.date ||
    !appointment.time
  ) return;

  data.appointments.push(appointment);

  if (!saveData()) return;

  $("appointmentForm").reset();
  renderAll();
  showNotice("تم حجز الموعد بنجاح");
}

function renderAppointments() {
  $("appointmentsTable").innerHTML =
    data.appointments.map(item => `
      <tr>
        <td>${escapeHTML(patientName(item.patientId))}</td>
        <td>${escapeHTML(doctorName(item.doctorId))}</td>
        <td>${escapeHTML(item.date)}</td>
        <td>${escapeHTML(item.time)}</td>
        <td>${currentUser.role !== "accountant" ? `
          <button class="action delete" data-action="delete-appointment" data-id="${escapeHTML(item.id)}">إلغاء</button>
        ` : "عرض فقط"}</td>
      </tr>
    `).join("");
}

function deleteAppointment(id) {
  if (currentUser.role === "accountant") return;

  if (!confirm("هل تريد إلغاء الموعد؟")) return;

  data.appointments = data.appointments.filter(
    item => item.id !== id
  );

  saveData();
  renderAll();
}

/* =====================================
   العيادات والاختصاصات
===================================== */

function specialtyImage(name) {
  const specialty = name.trim();

  const match = Object.keys(SPECIALTY_IMAGES).find(key =>
    specialty.includes(key)
  );

  return match ? SPECIALTY_IMAGES[match] : "";
}

function updateSpecialtyPreview() {
  const name = $("clinicName").value;
  const url = specialtyImage(name);

  if (url) {
    $("specialtyImage").src = url;
    $("specialtyImagePreview").classList.remove("hidden");
  } else {
    $("specialtyImage").removeAttribute("src");
    $("specialtyImagePreview").classList.add("hidden");
  }
}

function saveClinic(event) {
  event.preventDefault();

  if (!canManage()) return;

  const name = $("clinicName").value.trim();
  const description = $("clinicDescription").value.trim();

  if (!name) return;

  data.clinics.push({
    id: makeId(),
    name,
    description,
    image: specialtyImage(name)
  });

  if (!saveData()) return;

  $("clinicForm").reset();
  updateSpecialtyPreview();
  renderAll();
  showNotice("تمت إضافة العيادة");
}

function renderClinics() {
  $("clinicsTable").innerHTML = data.clinics.map(clinic => `
    <tr>
      <td>
        ${clinic.image
          ? `<img src="${clinic.image}" alt="صورة العيادة">`
          : "بدون صورة"}
        ${escapeHTML(clinic.name)}
      </td>
      <td>${escapeHTML(clinic.description)}</td>
      <td>${canManage() ? `
        <button class="action delete" data-action="delete-clinic" data-id="${escapeHTML(clinic.id)}">حذف</button>
      ` : "عرض فقط"}</td>
    </tr>
  `).join("");
}

function deleteClinic(id) {
  if (!canManage()) return;
  if (!confirm("هل تريد حذف العيادة؟")) return;

  data.clinics = data.clinics.filter(item => item.id !== id);
  saveData();
  renderAll();
}

/* =====================================
   الأجهزة والمعدات
===================================== */

function saveEquipment(event) {
  event.preventDefault();

  if (!canManage()) return;

  const item = {
    id: makeId(),
    name: $("equipmentName").value.trim(),
    quantity: Number($("equipmentQuantity").value),
    description: $("equipmentDescription").value.trim()
  };

  if (!item.name) return;

  data.equipment.push(item);

  if (!saveData()) return;

  $("equipmentForm").reset();
  renderAll();
  showNotice("تمت إضافة الجهاز");
}

function renderEquipment() {
  $("equipmentTable").innerHTML =
    data.equipment.map(item => `
      <tr>
        <td>${escapeHTML(item.name)}</td>
        <td>${money(item.quantity)}</td>
        <td>${escapeHTML(item.description)}</td>
        <td>${canManage() ? `
          <button class="action delete" data-action="delete-equipment" data-id="${escapeHTML(item.id)}">حذف</button>
        ` : "عرض فقط"}</td>
      </tr>
    `).join("");
}

function deleteEquipment(id) {
  if (!canManage()) return;
  if (!confirm("هل تريد حذف الجهاز؟")) return;

  data.equipment = data.equipment.filter(item => item.id !== id);
  saveData();
  renderAll();
}

/* =====================================
   المحاسبة
===================================== */

function saveFinance(event) {
  event.preventDefault();

  if (!canUseFinance()) return;

  const item = {
    id: makeId(),
    type: $("financeType").value,
    name: $("financeName").value.trim(),
    amount: Number($("financeAmount").value),
    date: $("financeDate").value
  };

  if (!item.name || item.amount <= 0 || !item.date) {
    alert("يرجى التأكد من البيانات والمبلغ");
    return;
  }

  data.finance.push(item);

  if (!saveData()) return;

  $("financeForm").reset();
  $("financeDate").value = today();

  renderAll();
  showNotice("تم تسجيل الحركة المالية");
}

function renderFinance() {
  $("financeTable").innerHTML = data.finance.map(item => `
    <tr>
      <td>${item.type === "revenue" ? "إيراد" : "مصروف"}</td>
      <td>${escapeHTML(item.name)}</td>
      <td>${money(item.amount)} ل.س</td>
      <td>${escapeHTML(item.date)}</td>
      <td>${canManage() ? `
        <button class="action delete" data-action="delete-finance" data-id="${escapeHTML(item.id)}">حذف</button>
      ` : "عرض فقط"}</td>
    </tr>
  `).join("");
}

function deleteFinance(id) {
  if (!canManage()) return;
  if (!confirm("هل تريد حذف الحركة المالية؟")) return;

  data.finance = data.finance.filter(item => item.id !== id);
  saveData();
  renderAll();
}

/* =====================================
   ربط الأزرار والنماذج
===================================== */

function bindEvents() {
  $("loginForm").addEventListener("submit", login);
  $("logoutButton").addEventListener("click", logout);

  document.querySelectorAll(".nav").forEach(button => {
    button.addEventListener("click", () => {
      openPage(button.dataset.page);
    });
  });

  $("doctorForm").addEventListener("submit", saveDoctor);
  $("patientForm").addEventListener("submit", savePatient);
  $("appointmentForm").addEventListener("submit", saveAppointment);
  $("clinicForm").addEventListener("submit", saveClinic);
  $("equipmentForm").addEventListener("submit", saveEquipment);
  $("financeForm").addEventListener("submit", saveFinance);

  $("doctorCancel").addEventListener("click", resetDoctorForm);
  $("patientCancel").addEventListener("click", resetPatientForm);

  $("clinicName").addEventListener(
    "input",
    updateSpecialtyPreview
  );

  document.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");
    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    const actions = {
      "edit-doctor": editDoctor,
      "delete-doctor": deleteDoctor,
      "edit-patient": editPatient,
      "delete-patient": deletePatient,
      "delete-appointment": deleteAppointment,
      "delete-clinic": deleteClinic,
      "delete-equipment": deleteEquipment,
      "delete-finance": deleteFinance
    };

    if (actions[action]) {
      actions[action](id);
    }
  });
}

/* =====================================
   تشغيل النظام
===================================== */

document.addEventListener("DOMContentLoaded", () => {
  bindEvents();

  if ($("financeDate")) {
    $("financeDate").value = today();
  }

  if ($("appointmentDate")) {
    $("appointmentDate").value = today();
  }

  restoreSession();
});
