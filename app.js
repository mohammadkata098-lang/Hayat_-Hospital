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

/* =========================================
   الاختصاصات الطبية وصورها
========================================= */

const SPECIALTIES = [
  {
    name: "القلبية",
    description: "تشخيص أمراض القلب والأوعية الدموية ومتابعة صحة القلب.",
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=900"
  },
  {
    name: "العصبية",
    description: "تشخيص أمراض الدماغ والأعصاب والعمود الفقري.",
    image: "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=900"
  },
  {
    name: "العظمية",
    description: "علاج ومتابعة أمراض العظام والمفاصل والكسور.",
    image: "https://images.unsplash.com/photo-1538108149393-fbbd8189593?w=900"
  },
  {
    name: "العيون",
    description: "فحص النظر وتشخيص أمراض العين ومتابعتها.",
    image: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=900"
  },
  {
    name: "الأطفال",
    description: "الرعاية الصحية للأطفال ومتابعة نموهم وصحتهم.",
    image: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?w=900"
  },
  {
    name: "الجلدية",
    description: "تشخيص أمراض الجلد والشعر والأظافر.",
    image: "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=900"
  },
  {
    name: "الأسنان",
    description: "فحص الأسنان واللثة وتقديم العلاجات السنية.",
    image: "https://images.unsplash.com/photo-1606811971618-4486d14f3f99?w=900"
  },
  {
    name: "النسائية والتوليد",
    description: "صحة المرأة ومتابعة الحمل والولادة.",
    image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=900"
  },
  {
    name: "الهضمية",
    description: "تشخيص أمراض المعدة والأمعاء والكبد والجهاز الهضمي.",
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=900"
  },
  {
    name: "الصدرية",
    description: "تشخيص أمراض الرئتين والجهاز التنفسي.",
    image: "https://images.unsplash.com/photo-1584982751601-97dcc096659c?w=900"
  },
  {
    name: "الأنف والأذن والحنجرة",
    description: "فحص وعلاج أمراض الأنف والأذن والحنجرة.",
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=900"
  },
  {
    name: "المسالك البولية",
    description: "تشخيص أمراض الجهاز البولي ومتابعتها.",
    image: "https://images.unsplash.com/photo-1584515933487-779824d29309?w=900"
  },
  {
    name: "الداخلية",
    description: "تشخيص ومتابعة الأمراض الباطنية والحالات المزمنة.",
    image: "https://images.unsplash.com/photo-1584982751601-97dcc096659c?w=900"
  },
  {
    name: "الجراحة العامة",
    description: "تقييم الحالات التي تحتاج إلى تدخل جراحي.",
    image: "https://images.unsplash.com/photo-1551076805-e1869033e561?w=900"
  },
  {
    name: "الأورام",
    description: "تشخيص الأورام ومتابعة خطط العلاج.",
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=900"
  },
  {
    name: "الطب النفسي",
    description: "تقييم الصحة النفسية وتقديم الرعاية المتخصصة.",
    image: "https://images.unsplash.com/photo-1573497620053-ea5300f94f21?w=900"
  },
  {
    name: "الغدد الصماء",
    description: "تشخيص أمراض الغدد والسكري واضطرابات الهرمونات.",
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=900"
  },
  {
    name: "الطوارئ",
    description: "استقبال وتقييم الحالات الطبية العاجلة.",
    image: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=900"
  }
];

const SPECIALTY_IMAGES = {};
SPECIALTIES.forEach(item => {
  SPECIALTY_IMAGES[item.name] = item.image;
});

/* =========================================
   دليل الأجهزة الطبية
========================================= */

const EQUIPMENT_CATALOG = [
  {
    name: "جهاز تخطيط القلب ECG",
    image: "https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=900",
    description: "جهاز يسجل النشاط الكهربائي للقلب ويعرضه على شكل مخطط.",
    use: "يساعد الطبيب في تقييم نظم القلب ومتابعة بعض الاضطرابات."
  },
  {
    name: "جهاز الإيكو",
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=900",
    description: "جهاز تصوير بالموجات فوق الصوتية لفحص القلب.",
    use: "يساعد في تقييم حجرات القلب والصمامات ووظيفة الضخ."
  },
  {
    name: "جهاز الأشعة السينية",
    image: "https://images.unsplash.com/photo-1511174511562-5f7f18b874f8?w=900",
    description: "جهاز تصوير يستخدم الأشعة السينية لإظهار أجزاء الجسم.",
    use: "يساعد في تقييم العظام والصدر وبعض الحالات الطبية."
  },
  {
    name: "جهاز الرنين المغناطيسي MRI",
    image: "https://images.unsplash.com/photo-1530497610245-94d3c16cda28?w=900",
    description: "جهاز تصوير يعتمد على المجال المغناطيسي وموجات الراديو.",
    use: "ينتج صوراً تفصيلية للدماغ والعمود الفقري والمفاصل."
  },
  {
    name: "جهاز التصوير الطبقي CT",
    image: "https://images.unsplash.com/photo-1584982751601-97dcc096659c?w=900",
    description: "جهاز ينتج صوراً مقطعية لأجزاء الجسم.",
    use: "يساعد الأطباء على تقييم الأعضاء والعظام والحالات الطارئة."
  },
  {
    name: "جهاز قياس الضغط",
    image: "https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=900",
    description: "جهاز لقياس ضغط الدم.",
    use: "يستخدم لمتابعة قراءات ضغط الدم."
  },
  {
    name: "جهاز قياس الأكسجة",
    image: "https://images.unsplash.com/photo-1615486511484-92e172cc4fe0?w=900",
    description: "جهاز يقيس تشبع الأكسجين في الدم ومعدل النبض.",
    use: "يستخدم لمراقبة الأكسجين والنبض."
  },
  {
    name: "جهاز التنفس الاصطناعي",
    image: "https://images.unsplash.com/photo-1583912267550-d4b5a4a0f6a3?w=900",
    description: "جهاز يساعد المريض على التنفس عند الحاجة الطبية.",
    use: "يستخدم في العناية المركزة تحت إشراف الفريق الطبي."
  },
  {
    name: "جهاز الموجات فوق الصوتية",
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=900",
    description: "جهاز يستخدم الموجات الصوتية لتكوين صور للأعضاء.",
    use: "يستخدم في فحوص البطن والحوض والعديد من الفحوص الطبية."
  },
  {
    name: "جهاز التعقيم",
    image: "https://images.unsplash.com/photo-1584982751601-97dcc096659c?w=900",
    description: "معدات مخصصة لمعالجة وتعقيم الأدوات الطبية.",
    use: "تساعد على تقليل خطر انتقال العدوى."
  },
  {
    name: "جهاز مراقبة العلامات الحيوية",
    image: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=900",
    description: "جهاز لمراقبة المؤشرات الحيوية للمريض.",
    use: "يعرض مؤشرات مثل النبض والضغط والأكسجين."
  },
  {
    name: "جهاز التحليل المخبري",
    image: "https://images.unsplash.com/photo-1579154204601-01588f351e67?w=900",
    description: "أجهزة مخبرية لتحليل العينات الطبية.",
    use: "تساعد المختبر في إجراء التحاليل المطلوبة."
  },
  {
    name: "جهاز الصدمات الكهربائية",
    image: "https://images.unsplash.com/photo-1584982751601-97dcc096659c?w=900",
    description: "جهاز طبي يستخدم في حالات محددة من اضطرابات نظم القلب.",
    use: "يستخدم من قبل مختصين مدربين وفق البروتوكولات الطبية."
  },
  {
    name: "مضخة المحاليل",
    image: "https://images.unsplash.com/photo-1583912267550-d4b5a4a0f6a3?w=900",
    description: "جهاز لتنظيم إعطاء السوائل أو الأدوية للمريض.",
    use: "يساعد الطاقم الطبي على ضبط عملية التسريب."
  },
  {
    name: "طاولة العمليات",
    image: "https://images.unsplash.com/photo-1551076805-e1869033e561?w=900",
    description: "طاولة مخصصة لتثبيت وضعية المريض أثناء العمليات.",
    use: "تستخدم ضمن غرف العمليات."
  },
  {
    name: "كرسي الأسنان",
    image: "https://images.unsplash.com/photo-1606811971618-4486d14f3f99?w=900",
    description: "كرسي طبي مجهز لعيادات طب الأسنان.",
    use: "يساعد الطبيب على فحص وعلاج الأسنان."
  }
];

/* =========================================
   البيانات والتخزين
========================================= */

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
let editingFinance = null;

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

function formatDate(value) {
  if (!value) return "غير محدد";
  return escapeHTML(value);
}

function showNotice(message) {
  const notice = $("notice");
  if (!notice) return;

  notice.textContent = message;
  notice.classList.remove("hidden");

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
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error(error);
    alert("تعذر حفظ البيانات. قد تكون مساحة التخزين ممتلئة بسبب الصور.");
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
    reader.onerror = () => reject(new Error("تعذرت قراءة الصورة."));
    reader.readAsDataURL(file);
  });
}

function doctorById(id) {
  return data.doctors.find(item => item.id === id);
}

function patientById(id) {
  return data.patients.find(item => item.id === id);
}

function doctorName(id) {
  return doctorById(id)?.name || "غير محدد";
}

function patientName(id) {
  return patientById(id)?.name || "غير محدد";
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

  if (!account || account.username !== username || account.password !== password) {
    if ($("loginError")) {
      $("loginError").textContent = "اسم المستخدم أو كلمة المرور غير صحيحة.";
    }
    return;
  }

  currentUser = {
    username: account.username,
    role: account.role,
    title: account.title
  };

  sessionStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));

  if ($("loginError")) $("loginError").textContent = "";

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

  if ($("loginError")) $("loginError").textContent = "";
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
  } catch (error) {
    sessionStorage.removeItem(SESSION_KEY);
  }
}

/* =========================================
   الصلاحيات والتنقل
========================================= */

function canManage() {
  return currentUser?.role === "admin";
}

function canUseFinance() {
  return ["admin", "accountant"].includes(currentUser?.role);
}
function applyPermissions() {
  if (!currentUser) return;

  const role = currentUser.role;

  document.querySelectorAll(".finance-nav, .finance-only").forEach(element => {
    element.classList.toggle("hidden", role === "user");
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

    if (page === "settings") {
      button.classList.toggle("hidden", role !== "admin");
    }
  });

  ["doctorForm", "clinicForm", "equipmentForm"].forEach(id => {
    $(id)?.classList.toggle("hidden", role !== "admin");
  });

  $("financeForm")?.classList.toggle("hidden", !canUseFinance());
  $("doctorProfileForm")?.classList.toggle("hidden", role !== "admin");

  $("settings")?.classList.toggle("hidden", role !== "admin");
}


  document.querySelectorAll(".nav").forEach(button => {
    const page = button.dataset.page;

    if (role === "accountant") {
      button.classList.toggle("hidden", !["home", "accounting"].includes(page));
    }

    if (role === "user" && page === "accounting") {
      button.classList.add("hidden");
    }
  });

  ["doctorForm", "clinicForm", "equipmentForm"].forEach(id => {
    $(id)?.classList.toggle("hidden", role !== "admin");
  });

  $("financeForm")?.classList.toggle("hidden", !canUseFinance());
  $("doctorProfileForm")?.classList.toggle("hidden", role !== "admin");
}
function openPage(pageId) {
  if (!currentUser) return;

  if (
    pageId === "settings" &&
    currentUser.role !== "admin"
  ) {
    return;
  }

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
    page.classList.toggle("hidden", page.id !== pageId);
  });

  document.querySelectorAll(".nav").forEach(button => {
    button.classList.toggle("active", button.dataset.page === pageId);
  });
}
  document.querySelectorAll(".nav").forEach(button => {
    button.classList.toggle("active", button.dataset.page === pageId);
  });
}

/* =========================================
   التحديث العام والقوائم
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
  renderSpecialties();
  renderStats();
  updateSelects();
}

function renderStats() {
  const revenue = data.finance
    .filter(item => item.type === "revenue")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const expenses = data.finance
    .filter(item => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  if ($("statDoctors")) $("statDoctors").textContent = data.doctors.length;
  if ($("statPatients")) $("statPatients").textContent = data.patients.length;
  if ($("statAppointments")) $("statAppointments").textContent = data.appointments.length;
  if ($("statClinics")) $("statClinics").textContent = data.clinics.length;

  if ($("statRevenue")) $("statRevenue").textContent = money(revenue);
  if ($("statExpenses")) $("statExpenses").textContent = money(expenses);
  if ($("statProfit")) $("statProfit").textContent = money(revenue - expenses);

  if (currentUser?.role === "user") {
    document.querySelectorAll(".finance-only, .finance-nav").forEach(element => {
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

  const fill = (id, first, options) => {
    const select = $(id);
    if (!select) return;

    const previous = select.value;
    select.innerHTML = `<option value="">${first}</option>` + options;

    if ([...select.options].some(option => option.value === previous)) {
      select.value = previous;
    }
  };

  fill("patientDoctor", "اختر الطبيب", doctorOptions);
  fill("appointmentDoctor", "اختر الطبيب", doctorOptions);
  fill("appointmentPatient", "اختر المريض", patientOptions);
  fill("financeDoctor", "اختر الطبيب", doctorOptions);
  fill("financePatient", "اختر المريض", patientOptions);
}

/* =========================================
   الأطباء
========================================= */

async function saveDoctor(event) {
  event.preventDefault();
  if (!canManage()) return;

  try {
    const oldDoctor = editingDoctor ? doctorById(editingDoctor) : null;
    const photoFile = $("doctorPhoto")?.files[0];
    const photo = photoFile ? await readImage(photoFile) : oldDoctor?.photo || "";

    const doctor = {
      id: editingDoctor || makeId(),
      name: $("doctorName").value.trim(),
      specialty: $("doctorSpecialty").value.trim(),
      salary: Number($("doctorSalary").value || 0),
      fee: Number($("doctorFee").value || 0),
      joiningDate: $("doctorJoiningDate")?.value || oldDoctor?.joiningDate || today(),
      photo
    };

    if (!doctor.name || !doctor.specialty) {
      alert("يرجى إدخال اسم الطبيب واختصاصه.");
      return;
    }

    if (editingDoctor) {
      const index = data.doctors.findIndex(item => item.id === editingDoctor);
      if (index !== -1) data.doctors[index] = doctor;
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
  const table = $("doctorsTable");
  if (!table) return;

  table.innerHTML = data.doctors.map(doctor => {
    const count = data.patients.filter(patient => patient.doctorId === doctor.id).length;

    return `
      <tr>
        <td>
          ${doctor.photo
            ? `<img src="${doctor.photo}" alt="صورة الطبيب" data-action="open-photo" data-photo="${doctor.photo}" data-caption="${escapeHTML(doctor.name)}">`
            : "بدون صورة"}
        </td>
        <td>
          <button type="button" class="text-link" data-action="view-doctor" data-id="${escapeHTML(doctor.id)}">
            ${escapeHTML(doctor.name)}
          </button>
        </td>
        <td>${escapeHTML(doctor.specialty)}</td>
        <td>${money(doctor.salary)} ل.س</td>
        <td>${money(doctor.fee)} ل.س</td>
        <td>${formatDate(doctor.joiningDate)}</td>
        <td>${count}</td>
        <td>
          ${canManage() ? `
            <button class="action edit" data-action="edit-doctor" data-id="${escapeHTML(doctor.id)}">تعديل</button>
            <button class="action delete" data-action="delete-doctor" data-id="${escapeHTML(doctor.id)}">حذف</button>
          ` : "عرض"}
        </td>
      </tr>
    `;
  }).join("");
}

function editDoctor(id) {
  if (!canManage()) return;

  const doctor = doctorById(id);
  if (!doctor) return;

  editingDoctor = id;
  $("doctorName").value = doctor.name;
  $("doctorSpecialty").value = doctor.specialty;
  $("doctorSalary").value = doctor.salary || 0;
  $("doctorFee").value = doctor.fee || 0;
  $("doctorJoiningDate").value = doctor.joiningDate || "";

  $("doctorSubmit").textContent = "حفظ التعديل";
  $("doctorCancel")?.classList.remove("hidden");
  openPage("doctors");
}

function resetDoctorForm() {
  $("doctorForm")?.reset();
  editingDoctor = null;
  if ($("doctorSubmit")) $("doctorSubmit").textContent = "إضافة طبيب";
  $("doctorCancel")?.classList.add("hidden");
}

function deleteDoctor(id) {
  if (!canManage()) return;
  if (!confirm("هل تريد حذف هذا الطبيب؟")) return;

  data.doctors = data.doctors.filter(item => item.id !== id);
  saveData();
  renderAll();
  showNotice("تم حذف الطبيب.");
}

/* =========================================
   المرضى
========================================= */

async function savePatient(event) {
  event.preventDefault();

  if (!currentUser || currentUser.role === "accountant") return;

  try {
    const oldPatient = editingPatient ? patientById(editingPatient) : null;
    const photoFile = $("patientPhoto")?.files[0];
    const photo = photoFile ? await readImage(photoFile) : oldPatient?.photo || "";

    const patient = {
      id: editingPatient || makeId(),
      name: $("patientName").value.trim(),
      age: Number($("patientAge").value || 0),
      doctorId: $("patientDoctor").value,
      condition: $("patientCondition").value.trim(),
      photo,
      registeredAt: oldPatient?.registeredAt || today()
    };

    if (!patient.name || !patient.doctorId) {
      alert("يرجى إدخال اسم المريض واختيار الطبيب.");
      return;
    }

    if (editingPatient) {
      const index = data.patients.findIndex(item => item.id === editingPatient);
      if (index !== -1) data.patients[index] = patient;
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
  const table = $("patientsTable");
  if (!table) return;

  table.innerHTML = data.patients.map(patient => `
    <tr>
      <td>
        ${patient.photo
          ? `<img src="${patient.photo}" alt="صورة المريض" data-action="open-photo" data-photo="${patient.photo}" data-caption="${escapeHTML(patient.name)}">`
          : "بدون صورة"}
      </td>
      <td>
        <button type="button" class="text-link" data-action="view-patient" data-id="${escapeHTML(patient.id)}">
          ${escapeHTML(patient.name)}
        </button>
      </td>
      <td>${money(patient.age)}</td>
      <td>${escapeHTML(doctorName(patient.doctorId))}</td>
      <td>${escapeHTML(patient.condition)}</td>
      <td>${formatDate(patient.registeredAt)}</td>
      <td>
        ${currentUser?.role !== "accountant" ? `
          <button class="action edit" data-action="edit-patient" data-id="${escapeHTML(patient.id)}">تعديل</button>
          <button class="action delete" data-action="delete-patient" data-id="${escapeHTML(patient.id)}">حذف</button>
        ` : "عرض"}
      </td>
    </tr>
  `).join("");
}

function editPatient(id) {
  if (!currentUser || currentUser.role === "accountant") return;

  const patient = patientById(id);
  if (!patient) return;

  editingPatient = id;
  $("patientName").value = patient.name;
  $("patientAge").value = patient.age;
  $("patientDoctor").value = patient.doctorId;
  $("patientCondition").value = patient.condition || "";

  $("patientSubmit").textContent = "حفظ التعديل";
  $("patientCancel")?.classList.remove("hidden");
  openPage("patients");
}

function resetPatientForm() {
  $("patientForm")?.reset();
  editingPatient = null;
  if ($("patientSubmit")) $("patientSubmit").textContent = "إضافة مريض";
  $("patientCancel")?.classList.add("hidden");
}

function deletePatient(id) {
  if (!currentUser || currentUser.role === "accountant") return;
  if (!confirm("هل تريد حذف هذا المريض؟")) return;

  data.patients = data.patients.filter(item => item.id !== id);
  data.appointments = data.appointments.filter(item => item.patientId !== id);
  data.finance = data.finance.map(item =>
    item.patientId === id ? { ...item, patientId: "" } : item
  );

  saveData();
  renderAll();
  showNotice("تم حذف المريض.");
}

/* =========================================
   تفاصيل الطبيب والمريض
========================================= */

function openDetails(title, photo, rows) {
  const body = $("detailsModalBody");
  if (!body) return;

  body.innerHTML = `
    ${photo ? `
      <img class="details-photo"
           src="${photo}"
           alt="${escapeHTML(title)}"
           data-action="open-photo"
           data-photo="${photo}"
           data-caption="${escapeHTML(title)}">
    ` : ""}
    <h2 style="text-align:center">${escapeHTML(title)}</h2>
    ${rows.map(row => `
      <div class="details-row">
        <strong>${escapeHTML(row.label)}:</strong>
        ${escapeHTML(row.value || "غير محدد")}
      </div>
    `).join("")}
  `;

  $("detailsModal")?.classList.remove("hidden");
}

function showDoctorDetails(id) {
  const doctor = doctorById(id);
  if (!doctor) return;

  const patients = data.patients.filter(item => item.doctorId === id);
  const appointments = data.appointments.filter(item => item.doctorId === id);

  openDetails("ملف الطبيب: " + doctor.name, doctor.photo, [
    { label: "الاسم", value: doctor.name },
    { label: "الاختصاص", value: doctor.specialty },
    { label: "الراتب", value: money(doctor.salary) + " ل.س" },
    { label: "أجرة المعاينة", value: money(doctor.fee) + " ل.س" },
    { label: "تاريخ الانتساب", value: doctor.joiningDate },
    { label: "عدد المرضى", value: patients.length },
    { label: "عدد المواعيد", value: appointments.length },
    { label: "أسماء المرضى", value: patients.map(item => item.name).join("، ") || "لا يوجد" }
  ]);
}

function showPatientDetails(id) {
  const patient = patientById(id);
  if (!patient) return;

  const appointments = data.appointments.filter(item => item.patientId === id);

  openDetails("ملف المريض: " + patient.name, patient.photo, [
    { label: "الاسم", value: patient.name },
    { label: "العمر", value: patient.age },
    { label: "الحالة المرضية", value: patient.condition },
    { label: "الطبيب المسؤول", value: doctorName(patient.doctorId) },
    { label: "اختصاص الطبيب", value: doctorById(patient.doctorId)?.specialty || "غير محدد" },
    { label: "تاريخ التسجيل", value: patient.registeredAt },
    { label: "عدد المواعيد", value: appointments.length },
    { label: "المواعيد", value: appointments.map(item => item.date + " - " + item.time).join("، ") || "لا يوجد" }
  ]);
}

/* =========================================
   تكبير الصور
========================================= */

function openPhoto(src, caption) {
  if (!src) return;

  $("photoModalImage").src = src;
  $("photoModalCaption").textContent = caption || "";
  $("photoModal")?.classList.remove("hidden");
}

function closePhoto() {
  $("photoModal")?.classList.add("hidden");
  if ($("photoModalImage")) $("photoModalImage").src = "";
}

function closeDetails() {
  $("detailsModal")?.classList.add("hidden");
}

/* =========================================
   المواعيد
========================================= */

function saveAppointment(event) {
  event.preventDefault();

  if (!currentUser || currentUser.role === "accountant") return;

  const appointment = {
    id: makeId(),
    patientId: $("appointmentPatient").value,
    doctorId: $("appointmentDoctor").value,
    date: $("appointmentDate").value,
    time: $("appointmentTime").value
  };

  if (!appointment.patientId || !appointment.doctorId || !appointment.date || !appointment.time) {
    alert("يرجى إكمال بيانات الموعد.");
    return;
  }

  data.appointments.push(appointment);
  if (!saveData()) return;

  $("appointmentForm").reset();
  $("appointmentDate").value = today();

  renderAll();
  showNotice("تم حجز الموعد بنجاح.");
}

function renderAppointments() {
  const table = $("appointmentsTable");
  if (!table) return;

  table.innerHTML = data.appointments.map(item => `
    <tr>
      <td>${escapeHTML(patientName(item.patientId))}</td>
      <td>${escapeHTML(doctorName(item.doctorId))}</td>
      <td>${formatDate(item.date)}</td>
      <td>${escapeHTML(item.time)}</td>
      <td>
        ${currentUser?.role !== "accountant"
          ? `<button class="action delete" data-action="delete-appointment" data-id="${escapeHTML(item.id)}">إلغاء</button>`
          : "عرض"}
      </td>
    </tr>
  `).join("");
}

function deleteAppointment(id) {
  if (!currentUser || currentUser.role === "accountant") return;
  if (!confirm("هل تريد إلغاء الموعد؟")) return;

  data.appointments = data.appointments.filter(item => item.id !== id);
  saveData();
  renderAll();
  showNotice("تم إلغاء الموعد.");
}

/* =========================================
   العيادات والاختصاصات
========================================= */

function specialtyImage(name) {
  const value = String(name || "").trim();

  const found = SPECIALTIES.find(item =>
    value.includes(item.name) || item.name.includes(value)
  );

  return found?.image || "";
}

function renderSpecialties() {
  const container = $("specialtyCatalog");
  if (!container) return;

  container.innerHTML = SPECIALTIES.map(item => `
    <article class="specialty-card">
      <img src="${item.image}" alt="${escapeHTML(item.name)}" loading="lazy">
      <h3>${escapeHTML(item.name)}</h3>
      <p>${escapeHTML(item.description)}</p>
    </article>
  `).join("");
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
  const table = $("clinicsTable");
  if (!table) return;

  table.innerHTML = data.clinics.map(clinic => `
    <tr>
      <td>
        ${clinic.image ? `<img src="${clinic.image}" alt="صورة العيادة">` : ""}
        ${escapeHTML(clinic.name)}
      </td>
      <td>${escapeHTML(clinic.description)}</td>
      <td>
        ${canManage()
          ? `<button class="action delete" data-action="delete-clinic" data-id="${escapeHTML(clinic.id)}">حذف</button>`
          : "عرض"}
      </td>
    </tr>
  `).join("");
}

function deleteClinic(id) {
  if (!canManage()) return;
  if (!confirm("هل تريد حذف العيادة؟")) return;

  data.clinics = data.clinics.filter(item => item.id !== id);
  saveData();
  renderAll();
  showNotice("تم حذف العيادة.");
}

/* =========================================
   المعدات والمخزون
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
  const table = $("equipmentTable");
  if (!table) return;

  table.innerHTML = data.equipment.map(item => `
    <tr>
      <td>${escapeHTML(item.name)}</td>
      <td>${money(item.quantity)}</td>
      <td>${escapeHTML(item.description)}</td>
      <td>
        ${canManage()
          ? `<button class="action delete" data-action="delete-equipment" data-id="${escapeHTML(item.id)}">حذف</button>`
          : "عرض"}
      </td>
    </tr>
  `).join("");
}

function deleteEquipment(id) {
  if (!canManage()) return;
  if (!confirm("هل تريد حذف الجهاز؟")) return;

  data.equipment = data.equipment.filter(item => item.id !== id);
  saveData();
  renderAll();
  showNotice("تم حذف الجهاز.");
}

function renderEquipmentCatalog() {
  const container = $("medicalEquipmentCatalog");
  if (!container) return;

  container.innerHTML = EQUIPMENT_CATALOG.map((item, index) => `
    <article class="equipment-card">
      <img src="${item.image}" alt="${escapeHTML(item.name)}" loading="lazy">
      <h3>${escapeHTML(item.name)}</h3>
      <p>${escapeHTML(item.description)}</p>
      <button type="button" data-action="equipment-details" data-index="${index}">
        التفاصيل والاستخدام
      </button>
    </article>
  `).join("");
}

function showEquipmentDetails(index) {
  const item = EQUIPMENT_CATALOG[index];
  if (!item) return;

  $("equipmentModalTitle").textContent = item.name;
  $("equipmentModalDescription").textContent = item.description;
  $("equipmentModalUse").textContent = item.use;
  $("equipmentModalImage").src = item.image;
  $("equipmentModalImage").alt = item.name;
  $("equipmentModal")?.classList.remove("hidden");
}

function closeEquipmentDetails() {
  $("equipmentModal")?.classList.add("hidden");
}

/* =========================================
   المحاسبة المالية
========================================= */

function financeCategoryName(value) {
  const names = {
    consultation: "أجرة معاينة",
    doctor_salary: "راتب طبيب",
    medical_supplies: "مستلزمات طبية",
    equipment: "أجهزة ومعدات",
    medicines: "أدوية",
    maintenance: "صيانة",
    operating: "مصاريف تشغيلية",
    other: "أخرى"
  };

  return names[value] || value || "غير محدد";
}

function updateFinanceFields() {
  const type = $("financeType")?.value;
  const category = $("financeCategory")?.value;

  const doctorWrap = $("financeDoctorWrap");
  const patientWrap = $("financePatientWrap");

  if (doctorWrap) {
    doctorWrap.classList.toggle(
      "hidden",
      !(category === "doctor_salary" || category === "consultation")
    );
  }

  if (patientWrap) {
    patientWrap.classList.toggle(
      "hidden",
      !(category === "consultation" && type === "revenue")
    );
  }
}

function saveFinance(event) {
  event.preventDefault();
  if (!canUseFinance()) return;

  const category = $("financeCategory").value;
  const type = $("financeType").value;

  const item = {
    id: editingFinance || makeId(),
    type,
    category,
    doctorId: $("financeDoctor")?.value || "",
    patientId: $("financePatient")?.value || "",
    name: $("financeName").value.trim(),
    amount: Number($("financeAmount").value || 0),
    date: $("financeDate").value
  };

  if (!item.category || !item.name || item.amount <= 0 || !item.date) {
    alert("يرجى إدخال نوع وتصنيف الحركة والبيان والمبلغ والتاريخ.");
    return;
  }

  if (category === "doctor_salary" && !item.doctorId) {
    alert("اختر الطبيب المرتبط بالراتب.");
    return;
  }

  if (category === "consultation" && type === "revenue" &&
      (!item.doctorId || !item.patientId)) {
    alert("اختر الطبيب والمريض المرتبطين بأجرة المعاينة.");
    return;
  }

  if (editingFinance) {
    const index = data.finance.findIndex(row => row.id === editingFinance);
    if (index !== -1) data.finance[index] = item;
  } else {
    data.finance.push(item);
  }

  if (!saveData()) return;

  resetFinanceForm();
  renderAll();
  showNotice("تم حفظ الحركة المالية.");
}

function renderFinance() {
  const table = $("financeTable");
  if (!table) return;

  table.innerHTML = data.finance.map(item => `
    <tr>
      <td>${item.type === "revenue" ? "إيراد" : "مصروف"}</td>
      <td>${escapeHTML(financeCategoryName(item.category))}</td>
      <td>${escapeHTML(doctorName(item.doctorId))}</td>
      <td>${escapeHTML(patientName(item.patientId))}</td>
      <td>${escapeHTML(item.name)}</td>
      <td>${money(item.amount)} ل.س</td>
      <td>${formatDate(item.date)}</td>
      <td>
        ${canManage() ? `
          <button class="action edit" data-action="edit-finance" data-id="${escapeHTML(item.id)}">تعديل</button>
          <button class="action delete" data-action="delete-finance" data-id="${escapeHTML(item.id)}">حذف</button>
        ` : "عرض فقط"}
      </td>
    </tr>
  `).join("");
}

function editFinance(id) {
  if (!canManage()) return;

  const item = data.finance.find(row => row.id === id);
  if (!item) return;

  editingFinance = id;
  $("financeType").value = item.type;
  $("financeCategory").value = item.category || "";
  updateFinanceFields();

  $("financeDoctor").value = item.doctorId || "";
  $("financePatient").value = item.patientId || "";
  $("financeName").value = item.name || "";
  $("financeAmount").value = item.amount || "";
  $("financeDate").value = item.date || today();

  const submit = $("financeForm")?.querySelector('button[type="submit"]');
  if (submit) submit.textContent = "حفظ تعديل الحركة";
}

function resetFinanceForm() {
  $("financeForm")?.reset();
  editingFinance = null;

  if ($("financeDate")) $("financeDate").value = today();

  const submit = $("financeForm")?.querySelector('button[type="submit"]');
  if (submit) submit.textContent = "تسجيل الحركة";

  updateFinanceFields();
}

function deleteFinance(id) {
  if (!canManage()) return;
  if (!confirm("هل تريد حذف الحركة المالية؟")) return;

  data.finance = data.finance.filter(item => item.id !== id);
  saveData();
  renderAll();
  showNotice("تم حذف الحركة المالية.");
}

/* =========================================
   ملفات الأطباء في المحاسبة
========================================= */

async function saveDoctorProfile(event) {
  event.preventDefault();
  if (!canManage()) return;

  try {
    const oldDoctor = editingProfileDoctor
      ? doctorById(editingProfileDoctor)
      : null;

    const photoFile = $("profileDoctorPhoto")?.files[0];
    const photo = photoFile ? await readImage(photoFile) : oldDoctor?.photo || "";

    const doctor = {
      id: editingProfileDoctor || makeId(),
      name: $("profileDoctorName").value.trim(),
      specialty: $("profileDoctorSpecialty").value.trim(),
      salary: Number($("profileDoctorSalary").value || 0),
      fee: oldDoctor?.fee || 0,
      joiningDate: $("profileDoctorJoiningDate").value,
      photo
    };

    if (!doctor.name || !doctor.specialty) {
      alert("يرجى إدخال اسم الطبيب واختصاصه.");
      return;
    }

    if (editingProfileDoctor) {
      const index = data.doctors.findIndex(item => item.id === editingProfileDoctor);
      if (index !== -1) data.doctors[index] = doctor;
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
    container.innerHTML = "<p>لا توجد ملفات أطباء حتى الآن.</p>";
    return;
  }

  container.innerHTML = data.doctors.map(doctor => `
    <article class="doctor-profile-card">
      ${doctor.photo
        ? `<img src="${doctor.photo}" alt="${escapeHTML(doctor.name)}" data-action="open-photo" data-photo="${doctor.photo}" data-caption="${escapeHTML(doctor.name)}">`
        : ""}
      <h3>${escapeHTML(doctor.name)}</h3>
      <p>الاختصاص: ${escapeHTML(doctor.specialty)}</p>
      <p>الراتب: ${money(doctor.salary)} ل.س</p>
      <p>تاريخ الانتساب: ${formatDate(doctor.joiningDate)}</p>
      ${canManage()
        ? `<button class="action edit" data-action="edit-doctor-profile" data-id="${escapeHTML(doctor.id)}">تعديل الملف</button>`
        : ""}
    </article>
  `).join("");
}

function editDoctorProfile(id) {
  if (!canManage()) return;

  const doctor = doctorById(id);
  if (!doctor) return;

  editingProfileDoctor = id;
  $("profileDoctorName").value = doctor.name;
  $("profileDoctorSpecialty").value = doctor.specialty;
  $("profileDoctorSalary").value = doctor.salary || 0;
  $("profileDoctorJoiningDate").value = doctor.joiningDate || "";

  $("doctorProfileSubmit").textContent = "حفظ التعديلات";
  $("doctorProfileCancel")?.classList.remove("hidden");
}

function resetDoctorProfileForm() {
  $("doctorProfileForm")?.reset();
  editingProfileDoctor = null;

  if ($("doctorProfileSubmit")) {
    $("doctorProfileSubmit").textContent = "حفظ ملف الطبيب";
  }

  $("doctorProfileCancel")?.classList.add("hidden");
}

/* =========================================
   المساعد الذكي - غير مربوط بعد
========================================= */

function addAIMessage(message, type) {
  const container = $("aiChatMessages");
  if (!container) return;

  const bubble = document.createElement("div");
  bubble.className = "ai-message " + (type === "user" ? "user-message" : "assistant-message");
  bubble.textContent = message;
  container.appendChild(bubble);
  container.scrollTop = container.scrollHeight;
}

function sendAIMessage(event) {
  event.preventDefault();

  const input = $("aiMessage");
  const message = input?.value.trim();

  if (!message) return;

  addAIMessage(message, "user");
  input.value = "";

  addAIMessage(
    "المساعد الذكي لم يتم ربطه بعد. سنحتاج إلى خادم آمن وربط Gemini API لحماية مفتاح الخدمة.",
    "assistant"
  );
}

/* =========================================
   ربط الأزرار والأحداث
========================================= */

function bindEvents() {
  $("loginForm")?.addEventListener("submit", login);
  $("logoutButton")?.addEventListener("click", logout);

  document.querySelectorAll(".nav").forEach(button => {
    button.addEventListener("click", () => openPage(button.dataset.page));
  });

  $("doctorForm")?.addEventListener("submit", saveDoctor);
  $("patientForm")?.addEventListener("submit", savePatient);
  $("appointmentForm")?.addEventListener("submit", saveAppointment);
  $("clinicForm")?.addEventListener("submit", saveClinic);
  $("equipmentForm")?.addEventListener("submit", saveEquipment);
  $("financeForm")?.addEventListener("submit", saveFinance);
  $("doctorProfileForm")?.addEventListener("submit", saveDoctorProfile);
  $("aiChatForm")?.addEventListener("submit", sendAIMessage);

  $("doctorCancel")?.addEventListener("click", resetDoctorForm);
  $("patientCancel")?.addEventListener("click", resetPatientForm);
  $("doctorProfileCancel")?.addEventListener("click", resetDoctorProfileForm);

  $("clinicName")?.addEventListener("input", updateSpecialtyPreview);
  $("financeType")?.addEventListener("change", updateFinanceFields);
  $("financeCategory")?.addEventListener("change", updateFinanceFields);

  $("closeEquipmentModal")?.addEventListener("click", closeEquipmentDetails);
  $("closeDetailsModal")?.addEventListener("click", closeDetails);
  $("closePhotoModal")?.addEventListener("click", closePhoto);

  $("equipmentModal")?.addEventListener("click", event => {
    if (event.target === $("equipmentModal")) closeEquipmentDetails();
  });

  $("detailsModal")?.addEventListener("click", event => {
    if (event.target === $("detailsModal")) closeDetails();
  });

  $("photoModal")?.addEventListener("click", event => {
    if (event.target === $("photoModal")) closePhoto();
  });

  document.addEventListener("click", event => {
    const target = event.target.closest("[data-action]");
    if (!target) return;

    const action = target.dataset.action;
    const id = target.dataset.id;

    const actions = {
      "edit-doctor": editDoctor,
      "delete-doctor": deleteDoctor,
      "edit-patient": editPatient,
      "delete-patient": deletePatient,
      "delete-appointment": deleteAppointment,
      "delete-clinic": deleteClinic,
      "delete-equipment": deleteEquipment,
      "delete-finance": deleteFinance,
      "edit-finance": editFinance,
      "edit-doctor-profile": editDoctorProfile,
      "view-doctor": showDoctorDetails,
      "view-patient": showPatientDetails
    };

    if (actions[action]) actions[action](id);

    if (action === "equipment-details") {
      showEquipmentDetails(Number(target.dataset.index));
    }

    if (action === "open-photo") {
      openPhoto(target.dataset.photo, target.dataset.caption);
    }
  });
}

/* =========================================
   تشغيل النظام
========================================= */

document.addEventListener("DOMContentLoaded", () => {
  bindEvents();

  if ($("financeDate")) $("financeDate").value = today();
  if ($("appointmentDate")) $("appointmentDate").value = today();

  updateFinanceFields();
  restoreSession();
});
