"use strict";

/* مشفى الحياة - نسخة مطورة مع الحفاظ على التخزين المحلي والصلاحيات الحالية */
const STORAGE_KEY = "alhayat_hospital_data_v1";
const SESSION_KEY = "alhayat_hospital_session";
const BRANDING_KEY = "alhayat_hospital_branding_v1";

// بعد نشر Worker ضع عنوانه الكامل هنا
const AI_API_URL = "";

const ACCOUNTS = {
  admin: { username: "admin", password: "admin123", role: "admin", title: "مدير" },
  accountant: { username: "accountant", password: "account123", role: "accountant", title: "محاسب" },
  user: { username: "user", password: "user123", role: "user", title: "مستخدم" }
};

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

const EQUIPMENT_CATALOG = [
  {
    id: "ecg",
    name: "جهاز تخطيط القلب",
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=900",
    description: "جهاز يسجل النشاط الكهربائي للقلب على شكل مخطط، ويساعد الفريق الطبي على تقييم انتظام النبض وبعض التغيرات القلبية.",
    use: "تسجيل الإشارات الكهربائية للقلب أثناء الفحص، ويقرأ النتائج الطبيب المختص."
  },
  {
    id: "ultrasound",
    name: "جهاز التصوير بالأمواج فوق الصوتية",
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=900",
    description: "يعرض صوراً للأعضاء والأنسجة باستخدام موجات صوتية عالية التردد، دون استخدام الأشعة المؤينة.",
    use: "فحص أعضاء الجسم والأنسجة ومتابعة بعض الحالات وفق طلب الطبيب."
  },
  {
    id: "xray",
    name: "جهاز الأشعة السينية",
    image: "https://images.unsplash.com/photo-1511174511562-5f7f18b874f8?w=900",
    description: "نظام تصوير طبي يستخدم الأشعة السينية لإنتاج صور داخلية، خصوصاً للعظام والصدر.",
    use: "يساعد الأطباء على تقييم الكسور وبعض التغيرات في الصدر والأسنان وغيرها."
  },
  {
    id: "monitor",
    name: "جهاز مراقبة العلامات الحيوية",
    image: "https://images.unsplash.com/photo-1584982751601-97dcc096659c?w=900",
    description: "شاشة متابعة تعرض مؤشرات حيوية مثل معدل النبض وتشبع الأكسجين وضغط الدم بحسب المجسات المتصلة.",
    use: "مراقبة حالة المريض بشكل مستمر، والتنبيه عند تجاوز حدود يحددها الفريق الطبي."
  },
  {
    id: "ventilator",
    name: "جهاز دعم التنفس",
    image: "https://images.unsplash.com/photo-1583912267550-d1f3d3c8e7c2?w=900",
    description: "جهاز طبي مخصص لمساندة تنفس المرضى عند الحاجة وتحت إشراف طبي مباشر.",
    use: "تقديم دعم تنفسي وفق إعدادات يحددها مختصون مدربون؛ لا يستخدم دون إشراف."
  },
  {
    id: "defib",
    name: "جهاز مزيل الرجفان",
    image: "https://images.unsplash.com/photo-1584982751601-97dcc096659c?w=900",
    description: "جهاز إسعافي متخصص يستخدمه الفريق المدرّب في حالات محددة من اضطرابات نظم القلب الخطيرة.",
    use: "جزء من تجهيزات الاستجابة الإسعافية ويستخدم حصراً من قبل أشخاص مدربين ووفق بروتوكول الطوارئ."
  },
  {
    id: "infusion",
    name: "مضخة المحاليل",
    image: "https://images.unsplash.com/photo-1585435557343-3b092031a831?w=900",
    description: "مضخة إلكترونية تتحكم بمعدل إعطاء السوائل أو الأدوية الوريدية حسب الوصفة والإعدادات الطبية.",
    use: "تنظيم معدل التسريب بدقة تحت إشراف الكادر الصحي."
  },
  {
    id: "sterilizer",
    name: "جهاز التعقيم بالبخار",
    image: "https://images.unsplash.com/photo-1581093458791-9d42e3c6f3f1?w=900",
    description: "جهاز يستخدم البخار ودرجات حرارة وضغطاً مضبوطاً لتعقيم أدوات طبية متوافقة معه.",
    use: "معالجة الأدوات القابلة لإعادة الاستخدام وفق تعليمات الشركة وسياسة مكافحة العدوى."
  }
];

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

const $ = id => document.getElementById(id);
const makeId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function money(value) {
  return Number(value || 0).toLocaleString("ar-SY");
}

function today() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

function showNotice(message) {
  const n = $("notice");
  if (!n) return;

  n.textContent = message;
  clearTimeout(showNotice.timer);
  showNotice.timer = setTimeout(() => n.textContent = "", 3500);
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
  } catch (e) {
    console.error("تعذر قراءة البيانات", e);
    return structuredClone(DEFAULT_DATA);
  }
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error(e);
    alert("مساحة التخزين غير كافية. جرّب صورة أصغر أو أقل حجماً.");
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
  return data.doctors.find(x => x.id === id)?.name || "غير محدد";
}

function patientName(id) {
  return data.patients.find(x => x.id === id)?.name || "غير محدد";
}

/* تسجيل الدخول التجريبي */
function login(event) {
  event.preventDefault();

  const username = $("loginUsername").value.trim();
  const password = $("loginPassword").value;
  const role = $("loginRole").value;
  const account = ACCOUNTS[role];

  if (!account || account.username !== username || account.password !== password) {
    $("loginError").textContent = "اسم المستخدم أو كلمة المرور غير صحيحة";
    return;
  }

  currentUser = {
    username: account.username,
    role: account.role,
    title: account.title
  };

  sessionStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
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
    const saved = JSON.parse(sessionStorage.getItem(SESSION_KEY));

    if (
      saved &&
      ACCOUNTS[saved.role] &&
      saved.username === ACCOUNTS[saved.role].username
    ) {
      currentUser = saved;
      showApplication();
    }
  } catch (e) {
    sessionStorage.removeItem(SESSION_KEY);
  }
}

/* الصلاحيات */
function applyPermissions() {
  const role = currentUser.role;

  document.querySelectorAll(".finance-nav,.finance-only").forEach(el => {
    el.classList.toggle("hidden", role === "user");
  });

  document.querySelectorAll(".admin-only").forEach(el => {
    el.classList.toggle("hidden", role !== "admin");
  });

  document.querySelectorAll(".nav").forEach(btn => {
    const page = btn.dataset.page;

    if (role === "accountant") {
      btn.classList.toggle(
        "hidden",
        !["home", "accounting", "ai"].includes(page)
      );
    }
  });

  if (role === "user") {
    ["doctorForm", "clinicForm", "equipmentForm", "financeForm"].forEach(id => {
      $(id)?.classList.add("hidden");
    });
  } else {
    ["doctorForm", "clinicForm", "equipmentForm", "financeForm"].forEach(id => {
      $(id)?.classList.remove("hidden");
    });
  }

  if (role === "accountant") {
    ["doctorForm", "clinicForm", "equipmentForm"].forEach(id => {
      $(id)?.classList.add("hidden");
    });
  }
}

function canManage() {
  return currentUser && currentUser.role === "admin";
}

function canUseFinance() {
  return currentUser && ["admin", "accountant"].includes(currentUser.role);
}

function openPage(pageId) {
  if (!currentUser) return;
  if (pageId === "settings" && !canManage()) return;

  if (
    currentUser.role === "accountant" &&
    !["home", "accounting", "ai"].includes(pageId)
  ) return;

  if (currentUser.role === "user" && pageId === "accounting") return;

  document.querySelectorAll(".page").forEach(p => {
    p.classList.toggle("hidden", p.id !== pageId);
  });

  document.querySelectorAll(".nav").forEach(b => {
    b.classList.toggle("active", b.dataset.page === pageId);
  });
}

/* العرض العام */
function renderAll() {
  renderDoctors();
  renderPatients();
  renderAppointments();
  renderClinics();
  renderEquipment();
  renderFinance();
  renderStats();
  renderDoctorFinanceProfiles();
  updateSelects();
}

function renderStats() {
  $("statDoctors").textContent = data.doctors.length;
  $("statPatients").textContent = data.patients.length;
  $("statAppointments").textContent = data.appointments.length;
  $("statClinics").textContent = data.clinics.length;

  const rev = data.finance
    .filter(x => x.type === "revenue")
    .reduce((s, x) => s + Number(x.amount), 0);

  const exp = data.finance
    .filter(x => x.type === "expense")
    .reduce((s, x) => s + Number(x.amount), 0);

  $("statRevenue").textContent = money(rev);
  $("statExpenses").textContent = money(exp);
  $("statProfit").textContent = money(rev - exp);
}

function updateSelects() {
  const doctors = data.doctors
    .map(d => `<option value="${escapeHTML(d.id)}">${escapeHTML(d.name)} - ${escapeHTML(d.specialty)}</option>`)
    .join("");

  const patients = data.patients
    .map(p => `<option value="${escapeHTML(p.id)}">${escapeHTML(p.name)}</option>`)
    .join("");

  $("patientDoctor").innerHTML = '<option value="">اختر الطبيب</option>' + doctors;
  $("appointmentDoctor").innerHTML = '<option value="">اختر الطبيب</option>' + doctors;
  $("appointmentPatient").innerHTML = '<option value="">اختر المريض</option>' + patients;
}

/* الأطباء */
async function saveDoctor(event) {
  event.preventDefault();
  if (!canManage()) return;

  try {
    const file = $("doctorPhoto").files[0];
    const old = editingDoctor
      ? data.doctors.find(x => x.id === editingDoctor)
      : null;

    const photo = file ? await readImage(file) : (old?.photo || "");

    const doctor = {
      id: editingDoctor || makeId(),
      name: $("doctorName").value.trim(),
      specialty: $("doctorSpecialty").value.trim(),
      salary: Number($("doctorSalary").value),
      fee: Number($("doctorFee").value),
      joinDate: $("doctorJoinDate").value,
      photo
    };

    if (!doctor.name || !doctor.specialty || !doctor.joinDate) {
      alert("يرجى إدخال الاسم والاختصاص وتاريخ الانتساب");
      return;
    }

    if (editingDoctor) {
      const i = data.doctors.findIndex(x => x.id === editingDoctor);
      if (i >= 0) data.doctors[i] = doctor;
    } else {
      data.doctors.push(doctor);
    }

    if (!saveData()) return;

    resetDoctorForm();
    renderAll();
    showNotice("تم حفظ بيانات الطبيب بنجاح");
  } catch (e) {
    alert(e.message);
  }
}

function renderDoctors() {
  $("doctorsTable").innerHTML = data.doctors.map(d => {
    const count = data.patients.filter(p => p.doctorId === d.id).length;

    return `
      <tr>
        <td>${d.photo ? `<img src="${d.photo}" alt="صورة الطبيب">` : "بدون صورة"}</td>
        <td>${escapeHTML(d.name)}</td>
        <td>${escapeHTML(d.specialty)}</td>
        <td>${money(d.salary)} ل.س</td>
        <td>${money(d.fee)} ل.س</td>
        <td>${escapeHTML(d.joinDate || "غير محدد")}</td>
        <td>${count}</td>
        <td>
          ${canManage()
            ? `<button class="action edit" data-action="edit-doctor" data-id="${escapeHTML(d.id)}">تعديل</button>
               <button class="action delete" data-action="delete-doctor" data-id="${escapeHTML(d.id)}">حذف</button>`
            : "عرض فقط"}
        </td>
      </tr>
    `;
  }).join("");
}

function editDoctor(id) {
  if (!canManage()) return;

  const d = data.doctors.find(x => x.id === id);
  if (!d) return;

  editingDoctor = id;
  $("doctorName").value = d.name;
  $("doctorSpecialty").value = d.specialty;
  $("doctorSalary").value = d.salary;
  $("doctorFee").value = d.fee;
  $("doctorJoinDate").value = d.joinDate || "";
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
  if (!canManage() || !confirm("هل تريد حذف هذا الطبيب؟")) return;

  data.doctors = data.doctors.filter(x => x.id !== id);
  saveData();
  renderAll();
  showNotice("تم حذف الطبيب");
}

function renderDoctorFinanceProfiles() {
  $("doctorFinanceProfiles").innerHTML = data.doctors.length
    ? data.doctors.map(d => `
        <article class="doctor-profile">
          ${d.photo
            ? `<img src="${d.photo}" alt="صورة ${escapeHTML(d.name)}">`
            : `<img src="assets/logo.png" alt="شعار المشفى">`}
          <div>
            <strong>${escapeHTML(d.name)}</strong>
            <small>${escapeHTML(d.specialty)}</small>
            <small>الراتب: ${money(d.salary)} ل.س</small>
            <small>الانتساب: ${escapeHTML(d.joinDate || "غير محدد")}</small>
          </div>
        </article>
      `).join("")
    : '<p class="section-intro">لا توجد بيانات أطباء بعد.</p>';
}

/* المرضى */
async function savePatient(event) {
  event.preventDefault();
  if (currentUser.role === "accountant") return;

  try {
    const file = $("patientPhoto").files[0];
    const old = editingPatient
      ? data.patients.find(x => x.id === editingPatient)
      : null;

    const photo = file ? await readImage(file) : (old?.photo || "");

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
      const i = data.patients.findIndex(x => x.id === editingPatient);
      if (i >= 0) data.patients[i] = patient;
    } else {
      data.patients.push(patient);
    }

    if (!saveData()) return;

    resetPatientForm();
    renderAll();
    showNotice("تم حفظ بيانات المريض");
  } catch (e) {
    alert(e.message);
  }
}

function renderPatients() {
  $("patientsTable").innerHTML = data.patients.map(p => `
    <tr>
      <td>${p.photo ? `<img src="${p.photo}" alt="صورة المريض">` : "بدون صورة"}</td>
      <td>${escapeHTML(p.name)}</td>
      <td>${money(p.age)}</td>
      <td>${escapeHTML(doctorName(p.doctorId))}</td>
      <td>${escapeHTML(p.condition)}</td>
      <td>
        ${currentUser.role !== "accountant"
          ? `<button class="action edit" data-action="edit-patient" data-id="${escapeHTML(p.id)}">تعديل</button>
             <button class="action delete" data-action="delete-patient" data-id="${escapeHTML(p.id)}">حذف</button>`
          : "عرض فقط"}
      </td>
    </tr>
  `).join("");
}

function editPatient(id) {
  if (currentUser.role === "accountant") return;

  const p = data.patients.find(x => x.id === id);
  if (!p) return;

  editingPatient = id;
  $("patientName").value = p.name;
  $("patientAge").value = p.age;
  $("patientDoctor").value = p.doctorId;
  $("patientCondition").value = p.condition;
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
  if (
    currentUser.role === "accountant" ||
    !confirm("هل تريد حذف هذا المريض؟")
  ) return;

  data.patients = data.patients.filter(x => x.id !== id);
  data.appointments = data.appointments.filter(x => x.patientId !== id);

  saveData();
  renderAll();
  showNotice("تم حذف المريض ومواعيده");
}

/* المواعيد */
function saveAppointment(event) {
  event.preventDefault();
  if (currentUser.role === "accountant") return;

  const item = {
    id: makeId(),
    patientId: $("appointmentPatient").value,
    doctorId: $("appointmentDoctor").value,
    date: $("appointmentDate").value,
    time: $("appointmentTime").value
  };

  if (!item.patientId || !item.doctorId || !item.date || !item.time) return;

  data.appointments.push(item);

  if (!saveData()) return;

  $("appointmentForm").reset();
  $("appointmentDate").value = today();
  renderAll();
  showNotice("تم حجز الموعد بنجاح");
}

function renderAppointments() {
  $("appointmentsTable").innerHTML = data.appointments.map(a => `
    <tr>
      <td>${escapeHTML(patientName(a.patientId))}</td>
      <td>${escapeHTML(doctorName(a.doctorId))}</td>
      <td>${escapeHTML(a.date)}</td>
      <td>${escapeHTML(a.time)}</td>
      <td>
        ${currentUser.role !== "accountant"
          ? `<button class="action delete" data-action="delete-appointment" data-id="${escapeHTML(a.id)}">إلغاء</button>`
          : "عرض فقط"}
      </td>
    </tr>
  `).join("");
}

function deleteAppointment(id) {
  if (
    currentUser.role === "accountant" ||
    !confirm("هل تريد إلغاء الموعد؟")
  ) return;

  data.appointments = data.appointments.filter(x => x.id !== id);
  saveData();
  renderAll();
}

/* العيادات */
function specialtyImage(name) {
  const key = Object.keys(SPECIALTY_IMAGES).find(k => name.trim().includes(k));
  return key ? SPECIALTY_IMAGES[key] : "";
}

function updateSpecialtyPreview() {
  const url = specialtyImage($("clinicName").value);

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
  $("clinicsTable").innerHTML = data.clinics.map(c => `
    <tr>
      <td>
        ${c.image ? `<img src="${c.image}" alt="صورة العيادة">` : "بدون صورة"}
        ${escapeHTML(c.name)}
      </td>
      <td>${escapeHTML(c.description)}</td>
      <td>
        ${canManage()
          ? `<button class="action delete" data-action="delete-clinic" data-id="${escapeHTML(c.id)}">حذف</button>`
          : "عرض فقط"}
      </td>
    </tr>
  `).join("");
}

function deleteClinic(id) {
  if (!canManage() || !confirm("هل تريد حذف العيادة؟")) return;

  data.clinics = data.clinics.filter(x => x.id !== id);
  saveData();
  renderAll();
}

/* دليل المعدات */
function renderEquipmentCatalog() {
  $("equipmentCatalog").innerHTML = EQUIPMENT_CATALOG.map(e => `
    <button
      type="button"
      class="equipment-card"
      data-equipment="${e.id}"
    >
      <img src="${e.image}" alt="${escapeHTML(e.name)}" loading="lazy">
      <span>${escapeHTML(e.name)}</span>
    </button>
  `).join("");
}

function showEquipmentDetails(id) {
  const e = EQUIPMENT_CATALOG.find(x => x.id === id);
  if (!e) return;

  $("equipmentModalImage").src = e.image;
  $("equipmentModalTitle").textContent = e.name;
  $("equipmentModalDescription").textContent = e.description;
  $("equipmentModalUse").textContent = e.use;
  $("equipmentModal").classList.remove("hidden");
}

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
  showNotice("تمت إضافة الجهاز للمخزون");
}

function renderEquipment() {
  $("equipmentTable").innerHTML = data.equipment.map(e => `
    <tr>
      <td>${escapeHTML(e.name)}</td>
      <td>${money(e.quantity)}</td>
      <td>${escapeHTML(e.description)}</td>
      <td>
        ${canManage()
          ? `<button class="action delete" data-action="delete-equipment" data-id="${escapeHTML(e.id)}">حذف</button>`
          : "عرض فقط"}
      </td>
    </tr>
  `).join("");
}

function deleteEquipment(id) {
  if (!canManage() || !confirm("هل تريد حذف الجهاز؟")) return;

  data.equipment = data.equipment.filter(x => x.id !== id);
  saveData();
  renderAll();
}

/* المحاسبة */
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
  $("financeTable").innerHTML = data.finance.map(f => `
    <tr>
      <td>${f.type === "revenue" ? "إيراد" : "مصروف"}</td>
      <td>${escapeHTML(f.name)}</td>
      <td>${money(f.amount)} ل.س</td>
      <td>${escapeHTML(f.date)}</td>
      <td>
        ${canManage()
          ? `<button class="action delete" data-action="delete-finance" data-id="${escapeHTML(f.id)}">حذف</button>`
          : "عرض فقط"}
      </td>
    </tr>
  `).join("");
}

function deleteFinance(id) {
  if (!canManage() || !confirm("هل تريد حذف الحركة المالية؟")) return;

  data.finance = data.finance.filter(x => x.id !== id);
  saveData();
  renderAll();
}

/* المساعد الذكي */
function addAIMessage(text, role) {
  const box = $("aiMessages");
  const msg = document.createElement("div");

  msg.className = `ai-message ${role}`;
  msg.textContent = text;

  box.appendChild(msg);
  box.scrollTop = box.scrollHeight;
}

async function sendAIMessage(event) {
  event.preventDefault();

  const prompt = $("aiPrompt").value.trim();
  if (!prompt) return;

  addAIMessage(prompt, "user");
  $("aiPrompt").value = "";
  $("aiSend").disabled = true;
  $("aiStatus").textContent = "جارٍ الاتصال بالمساعد...";

  try {
    if (!AI_API_URL) {
      throw new Error(
        "المساعد غير مربوط بعد. بعد نشر Worker ضع رابطه في المتغير AI_API_URL داخل app.js."
      );
    }

    const response = await fetch(AI_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: prompt })
    });

    if (!response.ok) {
      throw new Error(
        response.status === 404
          ? "الخادم غير مربوط بعد. يلزم نشر Worker وضبط مسار /api/assistant."
          : "تعذر إكمال الطلب إلى المساعد."
      );
    }

    const result = await response.json();

    addAIMessage(result.reply || "لم يصل رد نصي.", "assistant");
    $("aiStatus").textContent = "تم استلام الرد.";
  } catch (error) {
    addAIMessage(error.message, "assistant");
    $("aiStatus").textContent = "المساعد غير متصل حالياً.";
  } finally {
    $("aiSend").disabled = false;
  }
}

/* إعدادات الشعار والخلفيات */
const DEFAULT_BRANDING = {
  logo: "assets/logo.png",
  loginBg: "assets/login-bg.jpg",
  homeBg: "assets/home-bg.jpg"
};

let pendingBranding = {};

function readBranding() {
  try {
    const saved = JSON.parse(localStorage.getItem(BRANDING_KEY) || "{}");

    return {
      ...DEFAULT_BRANDING,
      ...(saved && typeof saved === "object" ? saved : {})
    };
  } catch (error) {
    console.warn("تعذر قراءة إعدادات المظهر", error);
    return { ...DEFAULT_BRANDING };
  }
}

function applyBranding() {
  const branding = readBranding();

  document.querySelectorAll(
    ".login-emblem,.brand-logo,.hero-logo"
  ).forEach(img => {
    img.src = branding.logo;
  });

  const login = $("loginScreen");
  const layout = document.querySelector(".layout");
  const hero = document.querySelector(".hero");

  if (login) {
    login.style.backgroundImage = `url("${branding.loginBg}")`;
  }

  if (layout) {
    layout.style.backgroundImage = `url("${branding.homeBg}")`;
  }

  if (hero) {
    hero.style.backgroundImage = `url("${branding.homeBg}")`;
  }

  const logoPreview = $("logoPreview");
  const loginPreview = $("loginBgPreview");
  const homePreview = $("homeBgPreview");

  if (logoPreview) logoPreview.src = branding.logo;
  if (loginPreview) loginPreview.src = branding.loginBg;
  if (homePreview) homePreview.src = branding.homeBg;
}

function compressBrandingImage(file, kind) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("يرجى اختيار ملف صورة صالح."));
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      reject(new Error("حجم الصورة الأصلية كبير. اختر صورة لا تتجاوز 8 ميغابايت."));
      return;
    }

    const reader = new FileReader();

    reader.onerror = () => reject(new Error("تعذرت قراءة الصورة."));

    reader.onload = () => {
      const img = new Image();

      img.onerror = () => reject(new Error("تعذر فتح الصورة المختارة."));

      img.onload = () => {
        const maxSide = kind === "logo" ? 650 : 1600;
        const scale = Math.min(
          1,
          maxSide / Math.max(img.width, img.height)
        );

        const canvas = document.createElement("canvas");

        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));

        const ctx = canvas.getContext("2d");

        if (!ctx) {
          reject(new Error("المتصفح لم يتمكن من معالجة الصورة."));
          return;
        }

        if (kind === "logo") {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const result = canvas.toDataURL(
          "image/jpeg",
          kind === "logo" ? 0.86 : 0.78
        );

        if (result.length > 900000) {
          reject(new Error("الصورة ما زالت كبيرة بعد ضغطها. جرّب صورة أصغر."));
          return;
        }

        resolve(result);
      };

      img.src = reader.result;
    };

    reader.readAsDataURL(file);
  });
}

async function previewBrandingFile(kind, inputId, previewId) {
  const input = $(inputId);
  const file = input?.files?.[0];

  if (!file) return;

  try {
    const image = await compressBrandingImage(file, kind);

    pendingBranding[kind] = image;
    $(previewId).src = image;

    showNotice("تم تجهيز الصورة للمعاينة. اضغط حفظ التغييرات لتطبيقها.");
  } catch (error) {
    input.value = "";
    alert(error.message);
  }
}

function saveBrandingSettings() {
  if (!canManage()) return;

  const current = readBranding();
  const updated = {
    ...current,
    ...pendingBranding
  };

  try {
    localStorage.setItem(BRANDING_KEY, JSON.stringify(updated));

    pendingBranding = {};

    ["logoUpload", "loginBgUpload", "homeBgUpload"].forEach(id => {
      if ($(id)) $(id).value = "";
    });

    applyBranding();
    showNotice("تم حفظ مظهر المشفى على هذا الجهاز.");
  } catch (error) {
    alert(
      "تعذر حفظ الصور بسبب امتلاء مساحة التخزين في المتصفح. اختر صوراً أصغر ثم حاول مجدداً."
    );
  }
}

function resetBrandingSettings() {
  if (
    !canManage() ||
    !confirm("هل تريد استعادة الشعار والخلفيات الافتراضية؟")
  ) return;

  try {
    localStorage.removeItem(BRANDING_KEY);
    pendingBranding = {};

    ["logoUpload", "loginBgUpload", "homeBgUpload"].forEach(id => {
      if ($(id)) $(id).value = "";
    });

    applyBranding();
    showNotice("تمت استعادة الصور الافتراضية.");
  } catch (error) {
    alert("تعذرت استعادة الإعدادات.");
  }
}

/* ربط الأحداث */
function bindEvents() {
  $("logoUpload").addEventListener("change", () => {
    previewBrandingFile("logo", "logoUpload", "logoPreview");
  });

  $("loginBgUpload").addEventListener("change", () => {
    previewBrandingFile("loginBg", "loginBgUpload", "loginBgPreview");
  });

  $("homeBgUpload").addEventListener("change", () => {
    previewBrandingFile("homeBg", "homeBgUpload", "homeBgPreview");
  });

  $("saveBrandingButton").addEventListener("click", saveBrandingSettings);
  $("resetBrandingButton").addEventListener("click", resetBrandingSettings);

  $("loginForm").addEventListener("submit", login);
  $("logoutButton").addEventListener("click", logout);

  document.querySelectorAll(".nav").forEach(b => {
    b.addEventListener("click", () => openPage(b.dataset.page));
  });

  $("doctorForm").addEventListener("submit", saveDoctor);
  $("patientForm").addEventListener("submit", savePatient);
  $("appointmentForm").addEventListener("submit", saveAppointment);
  $("clinicForm").addEventListener("submit", saveClinic);
  $("equipmentForm").addEventListener("submit", saveEquipment);
  $("financeForm").addEventListener("submit", saveFinance);

  $("doctorCancel").addEventListener("click", resetDoctorForm);
  $("patientCancel").addEventListener("click", resetPatientForm);

  $("clinicName").addEventListener("input", updateSpecialtyPreview);
  $("aiForm").addEventListener("submit", sendAIMessage);

  $("equipmentModalClose").addEventListener("click", () => {
    $("equipmentModal").classList.add("hidden");
  });

  $("equipmentModal").addEventListener("click", e => {
    if (e.target.id === "equipmentModal") {
      $("equipmentModal").classList.add("hidden");
    }
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      $("equipmentModal").classList.add("hidden");
    }
  });

  document.addEventListener("click", event => {
    const eq = event.target.closest("[data-equipment]");

    if (eq) {
      showEquipmentDetails(eq.dataset.equipment);
      return;
    }

    const btn = event.target.closest("[data-action]");
    if (!btn) return;

    const id = btn.dataset.id;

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

    actions[btn.dataset.action]?.(id);
  });
}

/* تشغيل النظام */
document.addEventListener("DOMContentLoaded", () => {
  bindEvents();
  applyBranding();
  renderEquipmentCatalog();

  $("financeDate").value = today();
  $("appointmentDate").value = today();

  restoreSession();
});
