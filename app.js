"use strict";

/* =========================================
   مشفى الحياة - نظام الإدارة
========================================= */

const STORAGE_KEY = "alhayat_hospital_data_v1";
const SESSION_KEY = "alhayat_hospital_session";

const ACCOUNTS = {
  admin: {
    username: "admin",
    password: "admin123",
    role: "admin",
    title: "مدير النظام"
  },
  accountant: {
    username: "accountant",
    password: "account123",
    role: "accountant",
    title: "المحاسب"
  },
  user: {
    username: "user",
    password: "user123",
    role: "user",
    title: "مستخدم"
  }
};

/* صور الاختصاصات */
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

/* دليل الأجهزة الطبية */
const EQUIPMENT_CATALOG = [
  {
    name: "جهاز تخطيط القلب ECG",
    image: "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=900",
    description: "جهاز طبي يسجل النشاط الكهربائي للقلب ويعرضه على شكل مخطط.",
    use: "يساعد الطبيب على تقييم انتظام ضربات القلب واكتشاف بعض اضطرابات النظم."
  },
  {
    name: "جهاز الإيكو",
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=900",
    description: "جهاز تصوير بالموجات فوق الصوتية يستخدم لفحص القلب.",
    use: "يساعد على مشاهدة حجرات القلب وصماماته وتقييم وظيفة ضخ الدم."
  },
  {
    name: "جهاز الأشعة",
    image: "https://images.unsplash.com/photo-1511174511562-5f7f18b874f8?w=900",
    description: "جهاز تصوير طبي يستخدم الأشعة السينية لإظهار أجزاء من الجسم.",
    use: "يستخدمه الطبيب للمساعدة في تقييم العظام والصدر وبعض الحالات الطبية."
  },
  {
    name: "جهاز التصوير بالرنين المغناطيسي",
    image: "https://images.unsplash.com/photo-1530497610245-94d3c16cda28?w=900",
    description: "جهاز تصوير طبي يعتمد على المجال المغناطيسي وموجات الراديو.",
    use: "يساعد على الحصول على صور تفصيلية للدماغ والعمود الفقري والمفاصل والأنسجة."
  },
  {
    name: "جهاز التصوير الطبقي CT",
    image: "https://images.unsplash.com/photo-1584982751601-97dcc096659c?w=900",
    description: "جهاز تصوير ينتج صوراً مقطعية لأجزاء الجسم.",
    use: "يساعد الأطباء على تقييم الأعضاء والعظام وبعض الحالات الطارئة."
  },
  {
    name: "جهاز قياس الضغط",
    image: "https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=900",
    description: "جهاز يستخدم لقياس ضغط الدم.",
    use: "يساعد على متابعة ضغط الدم وتسجيل القراءات."
  },
  {
    name: "جهاز قياس الأكسجة",
    image: "https://images.unsplash.com/photo-1615486511484-92e172cc4fe0?w=900",
    description: "جهاز صغير يقيس تشبع الأكسجين في الدم ومعدل النبض.",
    use: "يستخدم لمراقبة مستوى الأكسجين والنبض."
  },
  {
    name: "جهاز التنفس الاصطناعي",
    image: "https://images.unsplash.com/photo-1583912267550-d4b5a4a0f6a3?w=900",
    description: "جهاز طبي يساعد المريض على التنفس عند الحاجة الطبية.",
    use: "يستخدم في أقسام العناية المركزة وتحت إشراف الفريق الطبي المختص."
  },
  {
    name: "جهاز الموجات فوق الصوتية",
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=900",
    description: "جهاز يستخدم الموجات الصوتية لتكوين صور للأعضاء الداخلية.",
    use: "يستخدم في فحوص البطن والحوض والعديد من الفحوص الطبية."
  },
  {
    name: "جهاز التعقيم",
    image: "https://images.unsplash.com/photo-1584982751601-97dcc096659c?w=900",
    description: "معدات مخصصة لتعقيم الأدوات الطبية وفق إجراءات محددة.",
    use: "تساعد على تقليل خطر انتقال العدوى من خلال معالجة الأدوات الطبية."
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
let editingProfileDoctor = null;

/* =========================================
   أدوات عامة
========================================= */

function $(id) {
  return document.getElementById(id);
}

function makeId() {
  return Date.now().toString(36) +
    Math.random().toString(36).slice(2, 9);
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
    .toISOString()
    .slice(0, 10);
}

function showNotice(message) {
  const notice = $("notice");

  if (notice) {
    notice.textContent = message;
    notice.classList.remove("hidden");

    clearTimeout(showNotice.timer);

    showNotice.timer = setTimeout(() => {
      notice.textContent = "";
    }, 3500);
  } else {
    console.info(message);
  }
}

function loadData() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY)
    );

    if (!saved || typeof saved !== "object") {
      return structuredClone(DEFAULT_DATA);
    }

    return {
      ...structuredClone(DEFAULT_DATA),
      ...saved,
      doctors: saved.doctors || [],
      patients: saved.patients || [],
      appointments: saved.appointments || [],
      clinics: saved.clinics || [],
      equipment: saved.equipment || [],
      finance: saved.finance || []
    };
  } catch (error) {
    console.error("خطأ في تحميل البيانات:", error);
    return structuredClone(DEFAULT_DATA);
  }
}

function saveData() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(data)
    );

    return true;
  } catch (error) {
    console.error(error);

    alert(
      "تعذر حفظ البيانات. قد تكون مساحة التخزين ممتلئة بسبب الصور. حاول استخدام صور أصغر."
    );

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
      reject(new Error("الملف المختار ليس صورة."));
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      reject(new Error("حجم الصورة يجب ألا يتجاوز 2 ميغابايت."));
      return;
    }

    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(
      new Error("تعذرت قراءة الصورة.")
    );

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

/* =========================================
   تسجيل الدخول
========================================= */

function login(event) {
  event.preventDefault();

  const username = $("loginUsername")?.value.trim();
  const password = $("loginPassword")?.value;
  const role = $("loginRole")?.value;

  const account = ACCOUNTS[role];

  if (
    !account ||
    account.username !== username ||
    account.password !== password
  ) {
    if ($("loginError")) {
      $("loginError").textContent =
        "اسم المستخدم أو كلمة المرور غير صحيحة.";
    }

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

  if ($("loginError")) {
    $("loginError").textContent = "";
  }

  showApplication();
}

function showApplication() {
  $("loginScreen")?.classList.add("hidden");
  $("appShell")?.classList.remove("hidden");

  if ($("currentRole")) {
    $("currentRole").textContent = currentUser.title;
  }

  applyPermissions();
  renderAll();
  openPage("home");
}

function logout() {
  sessionStorage.removeItem(SESSION_KEY);
  currentUser = null;

  $("appShell")?.classList.add("hidden");
  $("loginScreen")?.classList.remove("hidden");

  $("loginForm")?.reset();

  if ($("loginError")) {
    $("loginError").textContent = "";
  }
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

/* =========================================
   الصلاحيات
========================================= */

function canManage() {
  return currentUser?.role === "admin";
}

function canUseFinance() {
  return ["admin", "accountant"].includes(
    currentUser?.role
  );
}

function applyPermissions() {
  if (!currentUser) return;

  const role = currentUser.role;

  document.querySelectorAll(
    ".finance-nav, .finance-only"
  ).forEach(element => {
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

    if (role === "user" && page === "accounting") {
      button.classList.add("hidden");
    }
  });

  const adminForms = [
    "doctorForm",
    "clinicForm",
    "equipmentForm"
  ];

  adminForms.forEach(id => {
    $(id)?.classList.toggle(
      "hidden",
      role !== "admin"
    );
  });

  $("financeForm")?.classList.toggle(
    "hidden",
    !["admin", "accountant"].includes(role)
  );

  $("doctorProfileForm")?.classList.toggle(
    "hidden",
    role !== "admin"
  );

  $("aiPage")?.classList.toggle(
    "hidden",
    false
  );
}

/* =========================================
   التنقل
========================================= */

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

/* =========================================
   تحديث النظام
========================================= */

function renderAll() {
  renderDoctors();
  renderPatients();
  renderAppointments();
  renderClinics();
  renderEquipment();
  renderFinance();
  renderDoctorProfiles();
  renderEquipmentCatalog();
  renderStats();
  updateSelects();
}

function renderStats() {
  const revenue = data.finance
    .filter(item => item.type === "revenue")
    .reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0
    );

  const expenses = data.finance
    .filter(item => item.type === "expense")
    .reduce(
      (sum, item) => sum + Number(item.amount || 0),
      0
    );

  if ($("statDoctors")) {
    $("statDoctors").textContent = data.doctors.length;
  }

  if ($("statPatients")) {
    $("statPatients").textContent = data.patients.length;
  }

  if ($("statAppointments")) {
    $("statAppointments").textContent =
      data.appointments.length;
  }

  if ($("statClinics")) {
    $("statClinics").textContent = data.clinics.length;
  }

  if ($("statRevenue")) {
    $("statRevenue").textContent = money(revenue);
  }

  if ($("statExpenses")) {
    $("statExpenses").textContent = money(expenses);
  }

  if ($("statProfit")) {
    $("statProfit").textContent = money(
      revenue - expenses
    );
  }

  if (currentUser?.role === "user") {
    document.querySelectorAll(
      ".finance-only, .finance-nav"
    ).forEach(element => {
      element.classList.add("hidden");
    });
  }
}

function updateSelects() {
  const doctorOptions = data.doctors.map(doctor => `
    <option value="${escapeHTML(doctor.id)}">
      ${escapeHTML(doctor.name)} - ${escapeHTML(doctor.specialty)}
    </option>
  `).join("");

  const patientOptions = data.patients.map(patient => `
    <option value="${escapeHTML(patient.id)}">
      ${escapeHTML(patient.name)}
    </option>
  `).join("");

  if ($("patientDoctor")) {
    $("patientDoctor").innerHTML =
      '<option value="">اختر الطبيب</option>' +
      doctorOptions;
  }

  if ($("appointmentDoctor")) {
    $("appointmentDoctor").innerHTML =
      '<option value="">اختر الطبيب</option>' +
      doctorOptions;
  }

  if ($("appointmentPatient")) {
    $("appointmentPatient").innerHTML =
      '<option value="">اختر المريض</option>' +
      patientOptions;
  }
}

/* =========================================
   الأطباء
========================================= */

async function saveDoctor(event) {
  event.preventDefault();

  if (!canManage()) return;

  try {
    const oldDoctor = editingDoctor
      ? data.doctors.find(item => item.id === editingDoctor)
      : null;

    const photoFile = $("doctorPhoto")?.files[0];

    const photo = photoFile
      ? await readImage(photoFile)
      : oldDoctor?.photo || "";

    const doctor = {
      id: editingDoctor || makeId(),
      name: $("doctorName").value.trim(),
      specialty: $("doctorSpecialty").value.trim(),
      salary: Number($("doctorSalary").value || 0),
      fee: Number($("doctorFee").value || 0),
      joiningDate:
        $("doctorJoiningDate")?.value ||
        oldDoctor?.joiningDate ||
        "",
      photo
    };

    if (!doctor.name || !doctor.specialty) {
      alert("يرجى إدخال اسم الطبيب واختصاصه.");
      return;
    }

    if (editingDoctor) {
      const index = data.doctors.findIndex(
        item => item.id === editingDoctor
      );

      if (index !== -1) {
        data.doctors[index] = doctor;
      }
    } else {
      data.doctors.push(doctor);
    }

    if (!saveData()) return;

    resetDoctorForm();
    renderAll();

    showNotice("تم حفظ بيانات الطبيب بنجاح.");
  } catch (error) {
    alert(error.message);
  }
}

function renderDoctors() {
  if (!$("doctorsTable")) return;

  $("doctorsTable").innerHTML = data.doctors.map(doctor => {
    const count = data.patients.filter(
      patient => patient.doctorId === doctor.id
    ).length;

    return `
      <tr>
        <td>
          ${
            doctor.photo
              ? `<img src="${doctor.photo}" alt="صورة الطبيب">`
              : "بدون صورة"
          }
        </td>
        <td>${escapeHTML(doctor.name)}</td>
        <td>${escapeHTML(doctor.specialty)}</td>
        <td>${money(doctor.salary)} ل.س</td>
        <td>${money(doctor.fee)} ل.س</td>
        <td>${count}</td>
        <td>
          ${
            canManage()
              ? `
                <button class="action edit"
                  data-action="edit-doctor"
                  data-id="${escapeHTML(doctor.id)}">تعديل</button>

                <button class="action delete"
                  data-action="delete-doctor"
                  data-id="${escapeHTML(doctor.id)}">حذف</button>
              `
              : "عرض فقط"
          }
        </td>
      </tr>
    `;
  }).join("");
}

function editDoctor(id) {
  if (!canManage()) return;

  const doctor = data.doctors.find(
    item => item.id === id
  );

  if (!doctor) return;

  editingDoctor = id;

  $("doctorName").value = doctor.name;
  $("doctorSpecialty").value = doctor.specialty;
  $("doctorSalary").value = doctor.salary;
  $("doctorFee").value = doctor.fee;

  if ($("doctorJoiningDate")) {
    $("doctorJoiningDate").value =
      doctor.joiningDate || "";
  }

  if ($("doctorSubmit")) {
    $("doctorSubmit").textContent = "حفظ التعديل";
  }

  $("doctorCancel")?.classList.remove("hidden");

  openPage("doctors");
}

function resetDoctorForm() {
  $("doctorForm")?.reset();

  editingDoctor = null;

  if ($("doctorSubmit")) {
    $("doctorSubmit").textContent = "إضافة طبيب";
  }

  $("doctorCancel")?.classList.add("hidden");
}

function deleteDoctor(id) {
  if (!canManage()) return;

  if (!confirm("هل تريد حذف هذا الطبيب؟")) return;

  data.doctors = data.doctors.filter(
    item => item.id !== id
  );

  saveData();
  renderAll();

  showNotice("تم حذف الطبيب.");
}

/* =========================================
   المرضى
========================================= */

async function savePatient(event) {
  event.preventDefault();

  if (
    !currentUser ||
    currentUser.role === "accountant"
  ) return;

  try {
    const oldPatient = editingPatient
      ? data.patients.find(item => item.id === editingPatient)
      : null;

    const photoFile = $("patientPhoto")?.files[0];

    const photo = photoFile
      ? await readImage(photoFile)
      : oldPatient?.photo || "";

    const patient = {
      id: editingPatient || makeId(),
      name: $("patientName").value.trim(),
      age: Number($("patientAge").value || 0),
      doctorId: $("patientDoctor").value,
      condition: $("patientCondition").value.trim(),
      photo
    };

    if (!patient.name || !patient.doctorId) {
      alert("يرجى إدخال اسم المريض واختيار الطبيب.");
      return;
    }

    if (editingPatient) {
      const index = data.patients.findIndex(
        item => item.id === editingPatient
      );

      if (index !== -1) {
        data.patients[index] = patient;
      }
    } else {
      data.patients.push(patient);
    }

    if (!saveData()) return;

    resetPatientForm();
    renderAll();

    showNotice("تم حفظ بيانات المريض.");
  } catch (error) {
    alert(error.message);
  }
}

function renderPatients() {
  if (!$("patientsTable")) return;

  $("patientsTable").innerHTML =
    data.patients.map(patient => `
      <tr>
        <td>
          ${
            patient.photo
              ? `<img src="${patient.photo}" alt="صورة المريض">`
              : "بدون صورة"
          }
        </td>
        <td>${escapeHTML(patient.name)}</td>
        <td>${money(patient.age)}</td>
        <td>${escapeHTML(doctorName(patient.doctorId))}</td>
        <td>${escapeHTML(patient.condition)}</td>
        <td>
          ${
            currentUser?.role !== "accountant"
              ? `
                <button class="action edit"
                  data-action="edit-patient"
                  data-id="${escapeHTML(patient.id)}">تعديل</button>

                <button class="action delete"
                  data-action="delete-patient"
                  data-id="${escapeHTML(patient.id)}">حذف</button>
              `
              : "عرض فقط"
          }
        </td>
      </tr>
    `).join("");
}

function editPatient(id) {
  if (
    !currentUser ||
    currentUser.role === "accountant"
  ) return;

  const patient = data.patients.find(
    item => item.id === id
  );

  if (!patient) return;

  editingPatient = id;

  $("patientName").value = patient.name;
  $("patientAge").value = patient.age;
  $("patientDoctor").value = patient.doctorId;
  $("patientCondition").value = patient.condition;

  if ($("patientSubmit")) {
    $("patientSubmit").textContent = "حفظ التعديل";
  }

  $("patientCancel")?.classList.remove("hidden");

  openPage("patients");
}

function resetPatientForm() {
  $("patientForm")?.reset();

  editingPatient = null;

  if ($("patientSubmit")) {
    $("patientSubmit").textContent = "إضافة مريض";
  }

  $("patientCancel")?.classList.add("hidden");
}

function deletePatient(id) {
  if (
    !currentUser ||
    currentUser.role === "accountant"
  ) return;

  if (!confirm("هل تريد حذف هذا المريض؟")) return;

  data.patients = data.patients.filter(
    item => item.id !== id
  );

  data.appointments = data.appointments.filter(
    item => item.patientId !== id
  );

  saveData();
  renderAll();

  showNotice("تم حذف المريض ومواعيده.");
}

/* =========================================
   المواعيد
========================================= */

function saveAppointment(event) {
  event.preventDefault();

  if (
    !currentUser ||
    currentUser.role === "accountant"
  ) return;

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
  ) {
    alert("يرجى إكمال بيانات الموعد.");
    return;
  }

  data.appointments.push(appointment);

  if (!saveData()) return;

  $("appointmentForm").reset();

  if ($("appointmentDate")) {
    $("appointmentDate").value = today();
  }

  renderAll();
  showNotice("تم حجز الموعد بنجاح.");
}

function renderAppointments() {
  if (!$("appointmentsTable")) return;

  $("appointmentsTable").innerHTML =
    data.appointments.map(item => `
      <tr>
        <td>${escapeHTML(patientName(item.patientId))}</td>
        <td>${escapeHTML(doctorName(item.doctorId))}</td>
        <td>${escapeHTML(item.date)}</td>
        <td>${escapeHTML(item.time)}</td>
        <td>
          ${
            currentUser?.role !== "accountant"
              ? `
                <button class="action delete"
                  data-action="delete-appointment"
                  data-id="${escapeHTML(item.id)}">إلغاء</button>
              `
              : "عرض فقط"
          }
        </td>
      </tr>
    `).join("");
}

function deleteAppointment(id) {
  if (
    !currentUser ||
    currentUser.role === "accountant"
  ) return;

  if (!confirm("هل تريد إلغاء الموعد؟")) return;

  data.appointments = data.appointments.filter(
    item => item.id !== id
  );

  saveData();
  renderAll();

  showNotice("تم إلغاء الموعد.");
}

/* =========================================
   العيادات والاختصاصات
========================================= */

function specialtyImage(name) {
  const specialty = String(name || "").trim();

  const match = Object.keys(SPECIALTY_IMAGES).find(
    key => specialty.includes(key)
  );

  return match ? SPECIALTY_IMAGES[match] : "";
}

function updateSpecialtyPreview() {
  if (!$("clinicName")) return;

  const url = specialtyImage($("clinicName").value);

  if (url) {
    $("specialtyImage").src = url;
    $("specialtyImagePreview")?.classList.remove("hidden");
  } else {
    $("specialtyImage")?.removeAttribute("src");
    $("specialtyImagePreview")?.classList.add("hidden");
  }
}

function saveClinic(event) {
  event.preventDefault();

  if (!canManage()) return;

  const name = $("clinicName").value.trim();
  const description = $("clinicDescription").value.trim();

  if (!name) {
    alert("يرجى إدخال اسم العيادة.");
    return;
  }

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
  showNotice("تمت إضافة العيادة.");
}

function renderClinics() {
  if (!$("clinicsTable")) return;

  $("clinicsTable").innerHTML =
    data.clinics.map(clinic => `
      <tr>
        <td>
          ${
            clinic.image
              ? `<img src="${clinic.image}" alt="صورة العيادة">`
              : ""
          }
          ${escapeHTML(clinic.name)}
        </td>
        <td>${escapeHTML(clinic.description)}</td>
        <td>
          ${
            canManage()
              ? `
                <button class="action delete"
                  data-action="delete-clinic"
                  data-id="${escapeHTML(clinic.id)}">حذف</button>
              `
              : "عرض فقط"
          }
        </td>
      </tr>
    `).join("");
}

function deleteClinic(id) {
  if (!canManage()) return;

  if (!confirm("هل تريد حذف العيادة؟")) return;

  data.clinics = data.clinics.filter(
    item => item.id !== id
  );

  saveData();
  renderAll();

  showNotice("تم حذف العيادة.");
}

/* =========================================
   الأجهزة والمعدات
========================================= */

function saveEquipment(event) {
  event.preventDefault();

  if (!canManage()) return;

  const item = {
    id: makeId(),
    name: $("equipmentName").value.trim(),
    quantity: Number($("equipmentQuantity").value || 0),
    description: $("equipmentDescription").value.trim()
  };

  if (!item.name) {
    alert("يرجى إدخال اسم الجهاز.");
    return;
  }

  data.equipment.push(item);

  if (!saveData()) return;

  $("equipmentForm").reset();

  renderAll();
  showNotice("تمت إضافة الجهاز.");
}

function renderEquipment() {
  if (!$("equipmentTable")) return;

  $("equipmentTable").innerHTML =
    data.equipment.map(item => `
      <tr>
        <td>${escapeHTML(item.name)}</td>
        <td>${money(item.quantity)}</td>
        <td>${escapeHTML(item.description)}</td>
        <td>
          ${
            canManage()
              ? `
                <button class="action delete"
                  data-action="delete-equipment"
                  data-id="${escapeHTML(item.id)}">حذف</button>
              `
              : "عرض فقط"
          }
        </td>
      </tr>
    `).join("");
}

function deleteEquipment(id) {
  if (!canManage()) return;

  if (!confirm("هل تريد حذف الجهاز؟")) return;

  data.equipment = data.equipment.filter(
    item => item.id !== id
  );

  saveData();
  renderAll();

  showNotice("تم حذف الجهاز.");
}

/* كتالوج الأجهزة الطبيّة */

function renderEquipmentCatalog() {
  const container = $("medicalEquipmentCatalog");

  if (!container) return;

  container.innerHTML = EQUIPMENT_CATALOG.map(
    (item, index) => `
      <article class="equipment-card">
        <img
          src="${item.image}"
          alt="${escapeHTML(item.name)}"
          loading="lazy"
        >

        <div class="equipment-card-content">
          <h3>${escapeHTML(item.name)}</h3>

          <p>${escapeHTML(item.description)}</p>

          <button
            type="button"
            class="action edit"
            data-action="equipment-details"
            data-index="${index}">
            التفاصيل والاستخدام
          </button>
        </div>
      </article>
    `
  ).join("");
}

function showEquipmentDetails(index) {
  const item = EQUIPMENT_CATALOG[index];

  if (!item) return;

  if (
    !$("equipmentModal") ||
    !$("equipmentModalTitle")
  ) {
    alert(
      item.name + "\n\n" +
      item.description + "\n\n" +
      "الاستخدام: " + item.use
    );
    return;
  }

  $("equipmentModalTitle").textContent = item.name;
  $("equipmentModalDescription").textContent =
    item.description;

  $("equipmentModalUse").textContent = item.use;

  if ($("equipmentModalImage")) {
    $("equipmentModalImage").src = item.image;
    $("equipmentModalImage").alt = item.name;
  }

  $("equipmentModal").classList.remove("hidden");
}

function closeEquipmentDetails() {
  $("equipmentModal")?.classList.add("hidden");
}

/* =========================================
   المحاسبة
========================================= */

function saveFinance(event) {
  event.preventDefault();

  if (!canUseFinance()) return;

  const item = {
    id: makeId(),
    type: $("financeType").value,
    name: $("financeName").value.trim(),
    amount: Number($("financeAmount").value || 0),
    date: $("financeDate").value
  };

  if (
    !item.name ||
    item.amount <= 0 ||
    !item.date
  ) {
    alert("يرجى التأكد من البيانات والمبلغ والتاريخ.");
    return;
  }

  data.finance.push(item);

  if (!saveData()) return;

  $("financeForm").reset();

  if ($("financeDate")) {
    $("financeDate").value = today();
  }

  renderAll();
  showNotice("تم تسجيل الحركة المالية.");
}

function renderFinance() {
  if (!$("financeTable")) return;

  $("financeTable").innerHTML =
    data.finance.map(item => `
      <tr>
        <td>
          ${item.type === "revenue" ? "إيراد" : "مصروف"}
        </td>

        <td>${escapeHTML(item.name)}</td>

        <td>${money(item.amount)} ل.س</td>

        <td>${escapeHTML(item.date)}</td>

        <td>
          ${
            canManage()
              ? `
                <button class="action delete"
                  data-action="delete-finance"
                  data-id="${escapeHTML(item.id)}">حذف</button>
              `
              : "عرض فقط"
          }
        </td>
      </tr>
    `).join("");
}

function deleteFinance(id) {
  if (!canManage()) return;

  if (!confirm("هل تريد حذف الحركة المالية؟")) return;

  data.finance = data.finance.filter(
    item => item.id !== id
  );

  saveData();
  renderAll();

  showNotice("تم حذف الحركة المالية.");
}

/* =========================================
   ملفات الأطباء ضمن المحاسبة
========================================= */

async function saveDoctorProfile(event) {
  event.preventDefault();

  if (!canManage()) return;

  try {
    const oldDoctor = editingProfileDoctor
      ? data.doctors.find(
          item => item.id === editingProfileDoctor
        )
      : null;

    const photoFile = $("profileDoctorPhoto")?.files[0];

    const photo = photoFile
      ? await readImage(photoFile)
      : oldDoctor?.photo || "";

    const doctor = {
      id: editingProfileDoctor || makeId(),
      name: $("profileDoctorName").value.trim(),
      specialty: $("profileDoctorSpecialty").value.trim(),
      salary: Number(
        $("profileDoctorSalary").value || 0
      ),
      fee: oldDoctor?.fee || 0,
      joiningDate:
        $("profileDoctorJoiningDate").value,
      photo
    };

    if (!doctor.name || !doctor.specialty) {
      alert("يرجى إدخال اسم الطبيب واختصاصه.");
      return;
    }

    if (editingProfileDoctor) {
      const index = data.doctors.findIndex(
        item => item.id === editingProfileDoctor
      );

      if (index !== -1) {
        data.doctors[index] = doctor;
      }
    } else {
      data.doctors.push(doctor);
    }

    if (!saveData()) return;

    resetDoctorProfileForm();
    renderAll();

    showNotice("تم حفظ ملف الطبيب.");
  } catch (error) {
    alert(error.message);
  }
}

function renderDoctorProfiles() {
  const container = $("doctorProfiles");

  if (!container) return;

  if (data.doctors.length === 0) {
    container.innerHTML =
      "<p>لا توجد ملفات أطباء حتى الآن.</p>";
    return;
  }

  container.innerHTML = data.doctors.map(doctor => `
    <article class="doctor-profile-card">

      ${
        doctor.photo
          ? `
            <img
              src="${doctor.photo}"
              alt="${escapeHTML(doctor.name)}"
            >
          `
          : `
            <div class="doctor-profile-placeholder">
              ✚
            </div>
          `
      }

      <div class="doctor-profile-info">

        <h3>${escapeHTML(doctor.name)}</h3>

        <p>
          الاختصاص:
          ${escapeHTML(doctor.specialty)}
        </p>

        <p>
          الراتب:
          ${money(doctor.salary)} ل.س
        </p>

        <p>
          تاريخ الانتساب:
          ${escapeHTML(doctor.joiningDate || "غير محدد")}
        </p>

        ${
          canManage()
            ? `
              <button
                class="action edit"
                data-action="edit-doctor-profile"
                data-id="${escapeHTML(doctor.id)}">
                تعديل الملف
              </button>
            `
            : ""
        }

      </div>
    </article>
  `).join("");
}

function editDoctorProfile(id) {
  if (!canManage()) return;

  const doctor = data.doctors.find(
    item => item.id === id
  );

  if (!doctor) return;

  editingProfileDoctor = id;

  $("profileDoctorName").value = doctor.name;
  $("profileDoctorSpecialty").value =
    doctor.specialty;

  $("profileDoctorSalary").value =
    doctor.salary || 0;

  $("profileDoctorJoiningDate").value =
    doctor.joiningDate || "";

  if ($("doctorProfileSubmit")) {
    $("doctorProfileSubmit").textContent =
      "حفظ التعديلات";
  }

  $("doctorProfileCancel")?.classList.remove("hidden");
}

function resetDoctorProfileForm() {
  $("doctorProfileForm")?.reset();

  editingProfileDoctor = null;

  if ($("doctorProfileSubmit")) {
    $("doctorProfileSubmit").textContent =
      "إضافة ملف الطبيب";
  }

  $("doctorProfileCancel")?.classList.add("hidden");
}

/* =========================================
   المساعد الذكي
========================================= */

/*
  ملاحظة مهمة:
  هذا الجزء يرسل الرسالة إلى /api/chat.
  لن يعمل الاتصال بالذكاء الاصطناعي قبل إنشاء
  خادم وسيط آمن وربطه بمفتاح Gemini السري.
  لا تضع مفتاح API هنا أو داخل GitHub.
*/

function addAIMessage(message, type) {
  const container = $("aiChatMessages");

  if (!container) return;

  const bubble = document.createElement("div");

  bubble.className =
    "ai-message " +
    (type === "user" ? "user-message" : "assistant-message");

  bubble.textContent = message;

  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
}

async function sendAIMessage(event) {
  event.preventDefault();

  const input = $("aiMessage");

  if (!input) return;

  const message = input.value.trim();

  if (!message) return;

  addAIMessage(message, "user");
  input.value = "";

  addAIMessage(
    "لم يتم ربط خدمة الذكاء الاصطناعي بعد. نحتاج أولاً إلى إعداد خادم آمن لحماية مفتاح Gemini.",
    "assistant"
  );

  /*
    بعد إعداد الخادم الآمن سنستبدل الرسالة أعلاه
    بطلب فعلي إلى /api/chat.
  */
}

/* =========================================
   ربط الأزرار والنماذج
========================================= */

function bindEvents() {
  $("loginForm")?.addEventListener(
    "submit",
    login
  );

  $("logoutButton")?.addEventListener(
    "click",
    logout
  );

  document.querySelectorAll(".nav").forEach(button => {
    button.addEventListener("click", () => {
      openPage(button.dataset.page);
    });
  });

  $("doctorForm")?.addEventListener(
    "submit",
    saveDoctor
  );

  $("patientForm")?.addEventListener(
    "submit",
    savePatient
  );

  $("appointmentForm")?.addEventListener(
    "submit",
    saveAppointment
  );

  $("clinicForm")?.addEventListener(
    "submit",
    saveClinic
  );

  $("equipmentForm")?.addEventListener(
    "submit",
    saveEquipment
  );

  $("financeForm")?.addEventListener(
    "submit",
    saveFinance
  );

  $("doctorProfileForm")?.addEventListener(
    "submit",
    saveDoctorProfile
  );

  $("aiChatForm")?.addEventListener(
    "submit",
    sendAIMessage
  );

  $("doctorCancel")?.addEventListener(
    "click",
    resetDoctorForm
  );

  $("patientCancel")?.addEventListener(
    "click",
    resetPatientForm
  );

  $("doctorProfileCancel")?.addEventListener(
    "click",
    resetDoctorProfileForm
  );

  $("clinicName")?.addEventListener(
    "input",
    updateSpecialtyPreview
  );

  $("closeEquipmentModal")?.addEventListener(
    "click",
    closeEquipmentDetails
  );

  $("equipmentModal")?.addEventListener(
    "click",
    event => {
      if (event.target === $("equipmentModal")) {
        closeEquipmentDetails();
      }
    }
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
      "delete-finance": deleteFinance,
      "edit-doctor-profile": editDoctorProfile
    };

    if (actions[action]) {
      actions[action](id);
    }

    if (action === "equipment-details") {
      showEquipmentDetails(
        Number(button.dataset.index)
      );
    }
  });
}

/* =========================================
   تشغيل النظام
========================================= */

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
