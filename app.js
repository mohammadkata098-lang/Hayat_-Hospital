"use strict";

/* =========================================
   مشفى الحياة - نظام الإدارة
   تخزين محلي + صلاحيات المستخدمين
========================================= */

const STORAGE_KEY = "alhayat_hospital_data_v1";
const SESSION_KEY = "alhayat_hospital_session";
const BRANDING_KEY = "alhayat_hospital_branding_v1";
const SYSTEM_SETTINGS_KEY = "alhayat_hospital_system_settings_v1";
const AI_PROXY_URL = "https://script.google.com/macros/s/AKfycbw-O0aKxC4gvqERB1Fiperxsba16lTJSJZToU1iTKkqEefTIg8FQaq5DizsIpDwrPP4ng/exec";
const DEFAULT_SYSTEM_SETTINGS = {
  theme: "navy-yellow",
  cardShape: "rounded",
  fontSize: "normal",
    fontFamily: "system",
  darkMode: false,
  compactTables: false,
  animations: true,
  confirmActions: true
};


function getSystemSettings() {
  try {
    return {
      ...DEFAULT_SYSTEM_SETTINGS,
      ...JSON.parse(
        localStorage.getItem(SYSTEM_SETTINGS_KEY) || "{}"
      )
    };
  } catch {
    return { ...DEFAULT_SYSTEM_SETTINGS };
  }
}

function confirmSystemAction(message) {
  const settings = getSystemSettings();

  if (!settings.confirmActions) return true;

  return confirm(message);
}function applySystemSettings() {
  const settings = getSystemSettings();
  const root = document.documentElement;

  root.dataset.theme = settings.theme;
  root.dataset.cardShape = settings.cardShape;
  root.dataset.fontSize = settings.fontSize;

  if (settings.fontFamily === "system") {
    delete root.dataset.fontFamily;
  } else {
    root.dataset.fontFamily = settings.fontFamily;
  }

  root.classList.toggle("dark-mode", settings.darkMode);
  root.classList.toggle("compact-tables", settings.compactTables);
  root.classList.toggle("no-animations", !settings.animations);

  const theme = $("systemTheme");
  const shape = $("systemCardShape");
  const font = $("systemFontSize");
  const fontFamily = $("systemFontFamily");

  if (theme) theme.value = settings.theme;
  if (shape) shape.value = settings.cardShape;
  if (font) font.value = settings.fontSize;
  if (fontFamily) fontFamily.value = settings.fontFamily || "system";

  const options = {
    settingDarkMode: settings.darkMode,
    settingCompactTables: settings.compactTables,
    settingAnimations: settings.animations,
    settingConfirmActions: settings.confirmActions
  };

  Object.entries(options).forEach(([id, value]) => {
    const element = $(id);
    if (element) element.checked = value;
  });
}

async function saveSystemSettingsToCloud(settings) {
  try {
    await firebaseReady;

    await hospitalDataRef.doc("app_system_settings").set({
      type: "systemSettings",
      settings: settings,
      updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    console.log("تم حفظ إعدادات النظام في Firebase");
  } catch (error) {
    console.error("تعذر حفظ إعدادات النظام في Firebase:", error);
    showNotice("تعذر مزامنة إعدادات النظام مع Firebase.");
  }
}

async function loadSystemSettingsFromCloud() {
  try {
    await firebaseReady;

    const doc = await hospitalDataRef.doc("app_system_settings").get();

    if (!doc.exists || !doc.data().settings) return;

    localStorage.setItem(
      SYSTEM_SETTINGS_KEY,
      JSON.stringify({
        ...DEFAULT_SYSTEM_SETTINGS,
        ...doc.data().settings
      })
    );

    applySystemSettings();

    console.log("تم تحميل إعدادات النظام من Firebase");
  } catch (error) {
    console.error("تعذر تحميل إعدادات النظام:", error);
  }
}


function saveSystemSettings() {
  if (!canManage()) return;

  const settings = {
    theme: $("systemTheme").value,
    cardShape: $("systemCardShape").value,
    fontSize: $("systemFontSize").value,
     fontFamily: $("systemFontFamily").value,
    darkMode: $("settingDarkMode").checked,
    compactTables: $("settingCompactTables").checked,
    animations: $("settingAnimations").checked,
    confirmActions: $("settingConfirmActions").checked
  };

  localStorage.setItem(
    SYSTEM_SETTINGS_KEY,
    JSON.stringify(settings)
  );
saveSystemSettingsToCloud(settings);
  applySystemSettings();
  showNotice("تم حفظ إعدادات النظام بنجاح.");
}

function resetSystemSettings() {
  if (!canManage()) return;

  localStorage.setItem(
    SYSTEM_SETTINGS_KEY,
    JSON.stringify(DEFAULT_SYSTEM_SETTINGS)
  );

  applySystemSettings();
  showNotice("تمت استعادة إعدادات النظام الافتراضية.");
}
/* =========================================
   الاتصال بفايربيس - مشفى الحياة
========================================= */

const firebaseConfig = {
  apiKey: "AIzaSyAi7sNl1QeH6DH4HsoXrVwzvQ14yBucvkg",
  authDomain: "al-hayat-hospital-aa88f.firebaseapp.com",
  projectId: "al-hayat-hospital-aa88f",
  storageBucket: "al-hayat-hospital-aa88f.firebasestorage.app",
  messagingSenderId: "695548752489",
  appId: "1:695548752489:web:125e942bd66df23389a8f8"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const firebaseAuth = firebase.auth();
const firestore = firebase.firestore();

let firebaseUser = null;

const firebaseReady = firebaseAuth
  .signInAnonymously()
  .then(result => {
    firebaseUser = result.user;
    console.log("تم الاتصال بفايربيس بنجاح");
    return firebaseUser;
  })
  .catch(error => {
    console.error("خطأ الاتصال بفايربيس:", error);
    throw error;
  });

const hospitalDataRef = firestore.collection("hospitalData");
const hospitalImagesRef = firestore.collection("hospitalImages");

async function upsertHospitalRecord(type, record) {
  if (!record || !record.id) {
    throw new Error("السجل لا يحتوي على معرّف.");
  }

  const documentId =
    `${type}_${encodeURIComponent(String(record.id))}`;

  const payload = {
    type,
    record,
    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
  };

  const sizeInBytes = new TextEncoder().encode(
    JSON.stringify(payload)
  ).length;

  if (sizeInBytes > 900 * 1024) {
    throw new Error("حجم السجل كبير جداً للمزامنة.");
  }

  await hospitalDataRef.doc(documentId).set(payload);
}
const DEFAULT_ACCOUNTS = {
  admin: {
    username: "admin",
    password: "admin123",
    role: "admin",
    title: "مدير النظام"
  },
  accountant: {
    username: "accountant",
    password: "accountant123",
    role: "accountant",
    title: "المحاسب"
  },
  user: {
    username: "user",
    password: "user123",
    role: "user",
    title: "مستخدم"
  },
  doctor: {
    username: "doctor",
    password: "doctor123",
    role: "doctor",
    title: "الدكتور"
  }
};
async function deleteHospitalRecord(type, id) {
  if (!id) return;

  const documentId =
    `${type}_${encodeURIComponent(String(id))}`;

  await hospitalDataRef.doc(documentId).delete();
}
const ACCOUNTS_KEY = "alhayat_hospital_accounts_v1";

function getAccounts() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(ACCOUNTS_KEY) || "{}"
    );

    return Object.fromEntries(
      Object.entries(DEFAULT_ACCOUNTS).map(([role, account]) => [
        role,
        { ...account, ...(saved[role] || {}), role, title: account.title }
      ])
    );
  } catch {
    return structuredClone(DEFAULT_ACCOUNTS);
  }
}
async function loadHospitalDataFromCloud() {
  const snapshot = await hospitalDataRef.get();

  const allowedTypes = [
    "doctors",
    "patients",
    "appointments",
    "clinics",
    "equipment",
    "finance",
    "activity",
    "bookingRequests"
  ];

  const cloudData = {};

  snapshot.forEach(doc => {
    const item = doc.data();

    if (
      allowedTypes.includes(item.type) &&
      item.record &&
      item.record.id
    ) {
      if (!cloudData[item.type]) {
        cloudData[item.type] = [];
      }

      cloudData[item.type].push(item.record);
    }
  });

  const hasCloudRecords = Object.keys(cloudData).length > 0;

  if (!hasCloudRecords) {
    console.log("لا توجد سجلات فعلية في Firebase بعد.");
    return false;
  }

  Object.entries(cloudData).forEach(([type, records]) => {
    data[type] = records;
  });

isLoadingHospitalDataFromCloud = true;

try {
  saveData();
} finally {
  isLoadingHospitalDataFromCloud = false;
}

console.log("تم تحميل البيانات من Firebase.");
  return true;
}







async function uploadInitialDataToCloudIfEmpty() {
  const types = [
    "doctors",
    "patients",
    "appointments",
    "clinics",
    "equipment",
    "finance",
    "activity",
    "bookingRequests"
  ];

  const snapshot = await hospitalDataRef.get();

  const hasExistingRecords = snapshot.docs.some(doc => {
    const item = doc.data();

    return (
      types.includes(item.type) &&
      item.record &&
      item.record.id
    );
  });

  if (hasExistingRecords) {
    console.log("السحابة تحتوي على سجلات، لن نستبدلها.");
    return;
  }

  let batch = firestore.batch();
  let count = 0;
  let skipped = 0;

  for (const type of types) {
    const records = Array.isArray(data[type]) ? data[type] : [];

    for (const record of records) {
      if (!record || !record.id) {
        skipped++;
        continue;
      }

      const documentId =
        `${type}_${encodeURIComponent(String(record.id))}`;

      const payload = {
        type,
        record,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      };

      const size = new TextEncoder().encode(
        JSON.stringify(payload)
      ).length;

      if (size > 900 * 1024) {
        skipped++;
        continue;
      }

      batch.set(hospitalDataRef.doc(documentId), payload);
      count++;

      if (count % 450 === 0) {
        await batch.commit();
        batch = firestore.batch();
      }
    }
  }

  if (count % 450 !== 0) {
    await batch.commit();
  }

  console.log("تم رفع السجلات:", count);
  console.log("السجلات التي تم تجاوزها:", skipped);
}


let ACCOUNTS = getAccounts();



/* صور العيادات - صور تشريحية طبية */
const SPECIALTY_IMAGES = {
  "قلبية": "https://commons.wikimedia.org/wiki/Special:FilePath/Human%20Heart%20and%20Circulatory%20System.png",
  "قلب": "https://commons.wikimedia.org/wiki/Special:FilePath/Human%20Heart%20and%20Circulatory%20System.png",

  "عصبية": "https://commons.wikimedia.org/wiki/Special:FilePath/Brain%20anatomy.svg",
  "أعصاب": "https://commons.wikimedia.org/wiki/Special:FilePath/Brain%20anatomy.svg",

  "عظمية": "https://commons.wikimedia.org/wiki/Special:FilePath/3D%20Male%20Skeleton%20Anatomy.png",

  "عيون": "https://commons.wikimedia.org/wiki/Special:FilePath/Eye%20model.png",

  "أطفال": "https://commons.wikimedia.org/wiki/Special:FilePath/Human%20Anatomy%20%28NIH%20BioArt%20519%20-%20657946%29.png",

  "جلدية": "https://commons.wikimedia.org/wiki/Special:FilePath/3D%20medical%20animation%20skin%20layers.jpg",

  "أسنان": "https://commons.wikimedia.org/wiki/Special:FilePath/3D%20Medical%20Animation%20Still%20Showing%20Types%20of%20Teeth.jpg",

  "نسائية": "https://commons.wikimedia.org/wiki/Special:FilePath/3D%20Medical%20Animation%20Uterus.jpg",

  "داخلية": "https://commons.wikimedia.org/wiki/Special:FilePath/202403%20human%20anatomy%20organs.svg",

  "بولية": "https://commons.wikimedia.org/wiki/Special:FilePath/Urinary%20system.jpg",

  "صدرية": "https://commons.wikimedia.org/wiki/Special:FilePath/3d%20model%20of%20lungs%20airways%20ribs.jpg"
};

const DEFAULT_DATA = {
  doctors: [],
  patients: [],
  appointments: [],
  clinics: [],
  equipment: [],
  finance: [],
  activity:[]
};

const DEFAULT_BRANDING = {
  logo: "assets/logo.png",
  loginBg: "assets/login-bg.jpg",
  homeBg: "assets/home-bg.jpg"
};

let data = loadData();
let currentUser = null;

let editingDoctor = null;
let editingPatient = null;
let editingAppointment = null;
let editingClinic = null;
let editingEquipment = null;

let pendingBranding = {};

const $ = id => document.getElementById(id);

const makeId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8);


/* =========================================
   أدوات عامة
========================================= */

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

function money(value) {
  return Number(value || 0).toLocaleString("ar-SY");
}

function today() {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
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
      ...saved,
      doctors: Array.isArray(saved.doctors) ? saved.doctors : [],
      patients: Array.isArray(saved.patients) ? saved.patients : [],
      appointments: Array.isArray(saved.appointments) ? saved.appointments : [],
      clinics: Array.isArray(saved.clinics) ? saved.clinics : [],
      equipment: Array.isArray(saved.equipment) ? saved.equipment : [],
      finance: Array.isArray(saved.finance) ? saved.finance : []
    };
  } catch (error) {
    console.error("تعذر قراءة البيانات", error);
    return structuredClone(DEFAULT_DATA);
  }
}


// مزامنة البيانات مع Firebase
let cloudSyncTimer = null;
let cloudSyncInProgress = false;
let cloudSyncRequested = false;

async function syncHospitalDataToCloud() {
  if (cloudSyncInProgress) {
    cloudSyncRequested = true;
    return;
  }

  cloudSyncInProgress = true;

  try {
    await firebaseReady;

    const types = [
      "doctors",
      "patients",
      "appointments",
      "clinics",
      "equipment",
      "finance",
      "activity",
      "bookingRequests"
    ];

    for (const type of types) {
      const records = Array.isArray(data[type])
        ? [...data[type]]
        : [];

      for (const record of records) {
        if (!record || !record.id) continue;

        try {
          await upsertHospitalRecord(type, record);
        } catch (error) {
          console.error(
            `تعذرت مزامنة سجل من ${type}:`,
            error
          );
        }
      }
    }
  } catch (error) {
    console.error(
      "تعذرت مزامنة البيانات مع Firebase:",
      error
    );
  } finally {
    cloudSyncInProgress = false;

    if (cloudSyncRequested) {
      cloudSyncRequested = false;
      queueHospitalCloudSync();
    }
  }
}

function queueHospitalCloudSync() {
  clearTimeout(cloudSyncTimer);

  cloudSyncTimer = setTimeout(() => {
    syncHospitalDataToCloud();
  }, 500);
}

function queueHospitalCloudDelete(type, id) {
  if (!id) return;

  firebaseReady
    .then(() => deleteHospitalRecord(type, id))
    .catch(error => {
      console.error("تعذر حذف السجل من Firebase:", error);
    });
}
let isLoadingHospitalDataFromCloud = false;
function saveData() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(data)
    );

    if (!isLoadingHospitalDataFromCloud) {
  queueHospitalCloudSync();
}
    return true;

  } catch (error) {
    console.error(error);

    alert(
      "تعذر حفظ البيانات. قد تكون مساحة التخزين ممتلئة. جرّب صورة أصغر."
    );

    return false;
  }
}






function exportBackup() {
  try {
    const backup = {
      app: "Al Hayat Hospital",
      exportedAt: new Date().toISOString(),
      data: data,
      branding: localStorage.getItem(BRANDING_KEY)
    };

    const blob = new Blob(
      [JSON.stringify(backup, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Al-Hayat-Hospital-Backup.json";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    alert("تم تصدير النسخة الاحتياطية بنجاح.");
  } catch (error) {
    console.error(error);
    alert("تعذر تصدير النسخة الاحتياطية.");
  }
}
function importBackup(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = () => {
    try {
      const backup = JSON.parse(reader.result);

      const requiredLists = [
        "doctors",
        "patients",
        "appointments",
        "clinics",
        "equipment",
        "finance"
      ];

      if (
        !backup ||
        !backup.data ||
        !requiredLists.every(key => Array.isArray(backup.data[key]))
      ) {
        throw new Error("ملف النسخة الاحتياطية غير صالح.");
      }

      if (!confirmSystemAction("سيتم استبدال بيانات هذا الجهاز بالنسخة الاحتياطية. هل تريد المتابعة؟")) {
        return;
      }

      localStorage.setItem(STORAGE_KEY, JSON.stringify(backup.data));

      if (typeof backup.branding === "string") {
        localStorage.setItem(BRANDING_KEY, backup.branding);
      }

      alert("تم استيراد النسخة الاحتياطية بنجاح.");
      location.reload();

    } catch (error) {
      console.error(error);
      alert(error.message || "تعذر استيراد النسخة الاحتياطية.");
    } finally {
      event.target.value = "";
    }
  };

  reader.onerror = () => {
    alert("تعذرت قراءة الملف.");
    event.target.value = "";
  };

  reader.readAsText(file);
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

    if (file.size > 4 * 1024 * 1024) {
      reject(new Error("حجم الصورة يجب ألا يتجاوز 4 ميغابايت."));
      return;
    }

    const reader = new FileReader();

    reader.onerror = () => reject(new Error("تعذرت قراءة الصورة."));

    reader.onload = () => {
      const image = new Image();

      image.onerror = () => reject(new Error("تعذر فتح الصورة."));

      image.onload = () => {
        const maxSide = 1100;
        const scale = Math.min(
          1,
          maxSide / Math.max(image.width, image.height)
        );

        const canvas = document.createElement("canvas");

        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));

        const context = canvas.getContext("2d");

        if (!context) {
          reject(new Error("تعذرت معالجة الصورة."));
          return;
        }

        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);

        context.drawImage(
          image,
          0,
          0,
          canvas.width,
          canvas.height
        );

        const result = canvas.toDataURL("image/jpeg", 0.76);

        if (result.length > 850000) {
          reject(new Error("الصورة كبيرة بعد الضغط. اختر صورة أصغر."));
          return;
        }

        resolve(result);
      };

      image.src = reader.result;
    };

    reader.readAsDataURL(file);
  });
}

function doctorName(id) {
  return data.doctors.find(item => item.id === id)?.name || "غير محدد";
}

function patientName(id) {
  return data.patients.find(item => item.id === id)?.name || "غير محدد";
}

function clinicName(id) {
  return data.clinics.find(item => item.id === id)?.name || "غير محددة";
}

function doctorClinicName(doctor) {
  if (doctor.clinicId) {
    return clinicName(doctor.clinicId);
  }

  return doctor.clinicName || "غير محددة";
}

function emptyImage(text = "لا توجد صورة") {
  return `<div class="empty-image">${escapeHTML(text)}</div>`;
}


/* =========================================
   تسجيل الدخول والصلاحيات
========================================= */
function loadAccountCredentials() {
  const role = $("accountRole").value;
  const account = ACCOUNTS[role];

  if (!account) return;

  $("newAccountUsername").value = account.username;
  $("newAccountPassword").value = account.password;
}

function saveAccountCredentials() {
  if (!canManage()) return;

  const role = $("accountRole").value;
  const username = $("newAccountUsername").value.trim();
  const password = $("newAccountPassword").value;

  if (!username || !password) {
    showNotice("يرجى إدخال اسم المستخدم وكلمة المرور.");
    return;
  }

  if (username.length < 3 || password.length < 6) {
    showNotice("اسم المستخدم 3 أحرف على الأقل وكلمة المرور 6 أحرف على الأقل.");
    return;
  }

  const duplicate = Object.entries(ACCOUNTS).some(
    ([key, account]) =>
      key !== role &&
      account.username.toLowerCase() === username.toLowerCase()
  );

  if (duplicate) {
    showNotice("اسم المستخدم مستخدم في حساب آخر.");
    return;
  }

  ACCOUNTS[role].username = username;
  ACCOUNTS[role].password = password;

  localStorage.setItem(
    ACCOUNTS_KEY,
    JSON.stringify(ACCOUNTS)
  );

  if (currentUser.role === role) {
    currentUser.username = username;

    sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify(currentUser)
    );
  }

  showNotice("تم تحديث بيانات الحساب بنجاح.");
}
const REGISTERED_ACCOUNTS_KEY =
  "alhayat_hospital_registered_accounts_v1";

function getRegisteredAccounts() {
  try {
    const accounts = JSON.parse(
      localStorage.getItem(REGISTERED_ACCOUNTS_KEY) || "[]"
    );

    return Array.isArray(accounts) ? accounts : [];
  } catch {
    return [];
  }
}

function showRegisterForm() {
  $("loginForm").classList.add("hidden");
  $("showRegisterButton").classList.add("hidden");
  $("registerForm").classList.remove("hidden");
}

function showLoginForm() {
  $("registerForm").classList.add("hidden");
  $("loginForm").classList.remove("hidden");
  $("showRegisterButton").classList.remove("hidden");
  $("registerError").textContent = "";
}

function registerAccount(event) {
  event.preventDefault();

  const fullName = $("registerFullName").value.trim();
  const username = $("registerUsername").value.trim();
  const password = $("registerPassword").value;
  const role = $("registerRole").value;

  const titles = {
    admin: "مدير النظام",
    accountant: "المحاسب",
    doctor: "الدكتور",
    user: "مستخدم"
  };

  if (!fullName || !username || !password) {
    $("registerError").textContent = "يرجى تعبئة جميع الحقول.";
    return;
  }

  if (username.length < 3 || password.length < 6) {
    $("registerError").textContent =
      "اسم المستخدم 3 أحرف على الأقل وكلمة المرور 6 أحرف على الأقل.";
    return;
  }

  const allUsernames = [
    ...Object.values(ACCOUNTS).map(account => account.username),
    ...getRegisteredAccounts().map(account => account.username)
  ];

  if (
    allUsernames.some(
      name => name.toLowerCase() === username.toLowerCase()
    )
  ) {
    $("registerError").textContent =
      "اسم المستخدم مستخدم مسبقاً، اختر اسماً آخر.";
    return;
  }

  const accounts = getRegisteredAccounts();

  accounts.push({
    fullName,
    username,
    password,
    role,
    title: titles[role]
  });

  localStorage.setItem(
    REGISTERED_ACCOUNTS_KEY,
    JSON.stringify(accounts)
  );

  $("loginUsername").value = username;
  $("loginRole").value = role;
  $("loginPassword").value = "";

  $("registerForm").reset();
  showLoginForm();

  $("loginError").textContent =
    "تم إنشاء الحساب بنجاح. أدخل كلمة المرور لتسجيل الدخول.";
}

function login(event) {
  event.preventDefault();

  const username = $("loginUsername").value.trim();
  const password = $("loginPassword").value;
  const role = $("loginRole").value;

  const defaultAccount = ACCOUNTS[role];

  const registeredAccount = getRegisteredAccounts().find(
    account =>
      account.role === role &&
      account.username.toLowerCase() === username.toLowerCase() &&
      account.password === password
  );

  const matchedDefault =
    defaultAccount &&
    defaultAccount.username.toLowerCase() === username.toLowerCase() &&
    defaultAccount.password === password;

  const account = matchedDefault
    ? defaultAccount
    : registeredAccount;

  if (!account) {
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

  applySystemSettings();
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

    if (!saved) return;

    const defaultAccount = ACCOUNTS[saved.role];

    const registeredAccount = getRegisteredAccounts().find(
      account =>
        account.role === saved.role &&
        account.username === saved.username
    );

    const validDefault =
      defaultAccount &&
      defaultAccount.username === saved.username;

    if (validDefault || registeredAccount) {
      currentUser = saved;
      showApplication();
    }
  } catch (error) {
    sessionStorage.removeItem(SESSION_KEY);
  }
}



function canManage() {
  return currentUser?.role === "admin";
}

function canManagePatients() {
  return currentUser?.role === "doctor";
}

function canManageAppointments() {
  return currentUser?.role === "doctor";
}
function canUseFinance() {
  return ["admin", "accountant"].includes(currentUser?.role);
}

function applyPermissions() {
  const role = currentUser.role;

  const allowedPages = {
    admin: [
      "home", "doctors", "booking", "patients",
      "appointments", "clinics", "equipment",
      "accounting", "ai", "settings"
    ],
    doctor: ["home", "patients", "appointments"],
    accountant: ["home", "accounting", "ai"],
    user: ["home", "doctors", "booking", "clinics", "ai"]
  };

  document.querySelectorAll(".nav").forEach(button => {
    const page = button.dataset.page;
    button.classList.toggle(
      "hidden",
      !allowedPages[role]?.includes(page)
    );
  });

  document.querySelectorAll(".finance-nav,.finance-only")
    .forEach(element => {
      element.classList.toggle("hidden", !canUseFinance());
    });

  document.querySelectorAll(".admin-only")
    .forEach(element => {
      element.classList.toggle("hidden", role !== "admin");
    });

  const managerForms = [
    "doctorForm",
    "clinicForm",
    "equipmentForm"
  ];

  managerForms.forEach(id => {
    $(id)?.classList.toggle("hidden", role !== "admin");
  });

  $("financeForm")?.classList.toggle("hidden", !canUseFinance());
  $("patientForm")?.classList.toggle("hidden", role !== "doctor");
  $("appointmentForm")?.classList.toggle("hidden", role !== "doctor");
  $("bookingForm")?.classList.toggle(
    "hidden",
    !["admin", "user"].includes(role)
  );
}






/* =========================================
   تحديث وعرض جميع الأقسام
========================================= */


function openPage(pageId) {
  if (!currentUser) return;

  const role = currentUser.role;

  const allowedPages = {
    admin: [
      "home", "doctors", "booking", "patients",
      "appointments", "clinics", "equipment",
      "accounting", "ai", "settings"
    ],
    doctor: ["home", "patients", "appointments"],
    accountant: ["home", "accounting", "ai"],
    user: ["home", "doctors", "booking", "clinics", "ai"]
  };

  if (!allowedPages[role]?.includes(pageId)) return;

  document.querySelectorAll(".page").forEach(page => {
    page.classList.toggle("hidden", page.id !== pageId);
  });

  document.querySelectorAll(".nav").forEach(button => {
    button.classList.toggle("active", button.dataset.page === pageId);
  });
}





function renderAll() {
  updateSelects();

  renderDoctors();
  renderPatients();
  renderAppointments();
   renderDoctorBookingRequests();
   renderMyBookingRequests();
  renderClinics();
  renderEquipment();
  renderFinance();
  renderStats();
  renderDoctorFinanceProfiles();
  renderHomeDashboard();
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

  const clinicOptions = data.clinics.map(clinic => `
    <option value="${escapeHTML(clinic.id)}">
      ${escapeHTML(clinic.name)}
    </option>
  `).join("");

  const patientDoctor = $("patientDoctor");
  const appointmentDoctor = $("appointmentDoctor");
   const bookingDoctor = $("bookingDoctor");
const oldBookingDoctor = bookingDoctor.value;
  const appointmentPatient = $("appointmentPatient");
  const doctorClinic = $("doctorClinic");

  const oldPatientDoctor = patientDoctor.value;
  const oldAppointmentDoctor = appointmentDoctor.value;
  const oldAppointmentPatient = appointmentPatient.value;
  const oldClinic = doctorClinic.value;

  patientDoctor.innerHTML =
    '<option value="">اختر الطبيب</option>' + doctorOptions;

  appointmentDoctor.innerHTML =
    '<option value="">اختر الطبيب</option>' + doctorOptions;
   bookingDoctor.innerHTML =
  '<option value="">اختر الطبيب</option>' + doctorOptions;

bookingDoctor.value = oldBookingDoctor;

  appointmentPatient.innerHTML =
    '<option value="">اختر المريض</option>' + patientOptions;

  doctorClinic.innerHTML =
    '<option value="">اختر العيادة</option>' + clinicOptions;

  patientDoctor.value = oldPatientDoctor;
  appointmentDoctor.value = oldAppointmentDoctor;
  appointmentPatient.value = oldAppointmentPatient;
  doctorClinic.value = oldClinic;
}


/* =========================================
   الأطباء
========================================= */

async function saveDoctor(event) {
  event.preventDefault();

  if (!canManage()) return;

  try {
    const old = editingDoctor
      ? data.doctors.find(item => item.id === editingDoctor)
      : null;

    const file = $("doctorPhoto").files[0];

    const photo = file
      ? await readImage(file)
      : old?.photo || "";

    const doctor = {
      id: editingDoctor || makeId(),
      name: $("doctorName").value.trim(),
      specialty: $("doctorSpecialty").value.trim(),
      clinicId: $("doctorClinic").value,
      clinicName: clinicName($("doctorClinic").value),
      salary: Number($("doctorSalary").value),
      fee: Number($("doctorFee").value),
      joinDate: $("doctorJoinDate").value,
      photo
    };

    if (
      !doctor.name ||
      !doctor.specialty ||
      !doctor.joinDate
    ) {
      alert("يرجى إدخال اسم الطبيب واختصاصه وتاريخ الانتساب.");
      return;
    }

    if (editingDoctor) {
      const index = data.doctors.findIndex(
        item => item.id === editingDoctor
      );

      if (index >= 0) {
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
  $("doctorsTable").innerHTML = data.doctors.map(doctor => {
    const count = data.patients.filter(
      patient => patient.doctorId === doctor.id
    ).length;

    return `
      <tr>
        <td>
          ${doctor.photo
            ? `<img class="table-photo" src="${doctor.photo}" alt="صورة الطبيب">`
            : emptyImage("بدون صورة")}
        </td>

        <td>
          <button
            type="button"
            class="name-link"
            data-details="doctor"
            data-id="${escapeHTML(doctor.id)}"
          >
            ${escapeHTML(doctor.name)}
          </button>
        </td>

        <td>${escapeHTML(doctor.specialty)}</td>
        <td>${escapeHTML(doctorClinicName(doctor))}</td>
        <td>${money(doctor.salary)} ل.س</td>
        <td>${money(doctor.fee)} ل.س</td>
        <td>${escapeHTML(doctor.joinDate || "غير محدد")}</td>
        <td>${count}</td>

        <td>
          ${canManage()
            ? `
              <button class="action edit" data-action="edit-doctor" data-id="${escapeHTML(doctor.id)}">تعديل</button>
              <button class="action delete" data-action="delete-doctor" data-id="${escapeHTML(doctor.id)}">حذف</button>
            `
            : "عرض فقط"}
        </td>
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
  $("doctorClinic").value = doctor.clinicId || "";
  $("doctorSalary").value = doctor.salary;
  $("doctorFee").value = doctor.fee;
  $("doctorJoinDate").value = doctor.joinDate || "";

  $("doctorSubmit").textContent = "حفظ التعديل";
  $("doctorCancel").classList.remove("hidden");

  openPage("doctors");
  $("doctorForm").scrollIntoView({ behavior: "smooth" });
}

function resetDoctorForm() {
  $("doctorForm").reset();

  editingDoctor = null;

  $("doctorSubmit").textContent = "إضافة طبيب";
  $("doctorCancel").classList.add("hidden");
}



function deleteDoctor(id) {
  if (!canManage()) return;

  const doctor = data.doctors.find(item => item.id === id);
  if (!doctor) return;

  if (!confirmSystemAction(`هل تريد حذف الطبيب ${doctor.name}؟`)) return;

  const removedAppointments = data.appointments.filter(
    item => item.doctorId === id
  );

  data.doctors = data.doctors.filter(item => item.id !== id);

  data.patients.forEach(patient => {
    if (patient.doctorId === id) {
      patient.doctorId = "";
    }
  });

  data.appointments = data.appointments.filter(
    appointment => appointment.doctorId !== id
  );

  if (!saveData()) return;

  queueHospitalCloudDelete("doctors", id);

  removedAppointments.forEach(appointment => {
    queueHospitalCloudDelete("appointments", appointment.id);
  });

  renderAll();
  showNotice("تم حذف الطبيب.");
}




/* =========================================
   المرضى
========================================= */

async function savePatient(event) {
  event.preventDefault();
if (!canManagePatients()) return;


  try {
    const old = editingPatient
      ? data.patients.find(item => item.id === editingPatient)
      : null;

    const file = $("patientPhoto").files[0];

    const photo = file
      ? await readImage(file)
      : old?.photo || "";

    const patient = {
      id: editingPatient || makeId(),
      name: $("patientName").value.trim(),
      age: Number($("patientAge").value),
       phone: $("patientPhone").value.trim(),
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

      if (index >= 0) {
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
  $("patientsTable").innerHTML = data.patients.map(patient => `
    <tr>
      <td>
        ${patient.photo
          ? `<img class="table-photo" src="${patient.photo}" alt="صورة المريض">`
          : emptyImage("بدون صورة")}
      </td>

      <td>
        <button
          type="button"
          class="name-link"
          data-details="patient"
          data-id="${escapeHTML(patient.id)}"
        >
          ${escapeHTML(patient.name)}
        </button>
      </td>

      <td>${money(patient.age)}</td>
      <td>${escapeHTML(patient.phone || "غير مسجل")}</td>
      <td>${escapeHTML(doctorName(patient.doctorId))}</td>
      <td>${escapeHTML(patient.condition || "غير محدد")}</td>

      <td>
        ${canManagePatients() ?
           `
            <button class="action edit" data-action="edit-patient" data-id="${escapeHTML(patient.id)}">تعديل</button>
            <button class="action delete" data-action="delete-patient" data-id="${escapeHTML(patient.id)}">حذف</button>
          `
          : "عرض فقط"}
      </td>
    </tr>
  `).join("");
}

function editPatient(id) {
  if (!canManagePatients()) return;

  const patient = data.patients.find(item => item.id === id);
  if (!patient) return;

  editingPatient = id;

  $("patientName").value = patient.name;
  $("patientAge").value = patient.age;
   $("patientPhone").value = patient.phone || "";
  $("patientDoctor").value = patient.doctorId;
  $("patientCondition").value = patient.condition || "";

  $("patientSubmit").textContent = "حفظ التعديل";
  $("patientCancel").classList.remove("hidden");

  openPage("patients");
  $("patientForm").scrollIntoView({ behavior: "smooth" });
}

function resetPatientForm() {
  $("patientForm").reset();

  editingPatient = null;

  $("patientSubmit").textContent = "إضافة مريض";
  $("patientCancel").classList.add("hidden");
}




function deletePatient(id) {
  if (!canManagePatients()) return;

  if (!confirmSystemAction("هل تريد حذف هذا المريض ومواعيده؟")) return;

  const removedAppointments = data.appointments.filter(
    item => item.patientId === id
  );

  data.patients = data.patients.filter(item => item.id !== id);

  data.appointments = data.appointments.filter(
    appointment => appointment.patientId !== id
  );

  if (!saveData()) return;

  queueHospitalCloudDelete("patients", id);

  removedAppointments.forEach(appointment => {
    queueHospitalCloudDelete("appointments", appointment.id);
  });

  renderAll();
  showNotice("تم حذف المريض ومواعيده.");
}





   function saveBookingRequest(event) {
  event.preventDefault();

if (!["user", "admin"].includes(currentUser?.role)) return;

  const request = {
    id: makeId(),
     username: currentUser.username,
     source: currentUser.role === "admin" ? "admin" : "user",
    patientName: $("bookingPatientName").value.trim(),
    phone: $("bookingPhone").value.trim(),
    doctorId: $("bookingDoctor").value,
    date: $("bookingDate").value,
    time: $("bookingTime").value,
    reason: $("bookingReason").value.trim(),
    status: "pending",
    createdAt: new Date().toISOString()
  };

  if (
    !request.patientName ||
    !request.phone ||
    !request.doctorId ||
    !request.date ||
    !request.time
  ) {
    alert("يرجى إكمال جميع البيانات المطلوبة.");
    return;
  }

  if (request.date < today()) {
    alert("لا يمكن اختيار تاريخ سابق.");
    return;
  }

  data.bookingRequests = data.bookingRequests || [];
  data.bookingRequests.push(request);

  if (!saveData()) return;

  $("bookingForm").reset();
  renderMyBookingRequests();

  showNotice("تم إرسال طلبك، بانتظار موافقة الدكتور.");
}
function renderMyBookingRequests() {
  const container = $("myBookingRequests");
  if (!container) return;

  const requests = (data.bookingRequests || []).filter(
    request => request.username === currentUser.username
  );

  if (!requests.length) {
    container.innerHTML = "ما عندك طلبات حجز حالياً.";
    return;
  }

  container.innerHTML = requests.map(request => {
    const statusText = {
      pending: "بانتظار موافقة الدكتور",
      accepted: "تم قبول الموعد",
      rejected: "تم رفض الموعد"
    };

    return `
      <div class="panel">
        <p>الطبيب: ${escapeHTML(doctorName(request.doctorId))}</p>
        <p>التاريخ: ${escapeHTML(request.date)}</p>
        <p>الساعة: ${escapeHTML(request.time)}</p>
        <p>الحالة: ${escapeHTML(statusText[request.status] || "غير معروفة")}</p>
      </div>
    `;
  }).join("");
}


function renderDoctorBookingRequests() {
  const container = $("doctorBookingRequests");
  if (!container) return;

  const requests = (data.bookingRequests || []).filter(
    request => request.status === "pending"
  );

  if (!requests.length) {
    container.innerHTML = "لا توجد طلبات حجز بانتظار الموافقة.";
    return;
  }

  container.innerHTML = requests.map(request => `
    <div class="panel">
      ${request.source === "admin" ? `
  <p style="color:#d4a017;font-weight:bold;">⭐ هذا المريض من طرف المدير</p>
` : ""}
      <p>اسم المريض: ${escapeHTML(request.patientName)}</p>
      <p>الهاتف: ${escapeHTML(request.phone)}</p>
      <p>الطبيب: ${escapeHTML(doctorName(request.doctorId))}</p>
      <p>التاريخ: ${escapeHTML(request.date)}</p>
      <p>الساعة: ${escapeHTML(request.time)}</p>
      <p>سبب الزيارة: ${escapeHTML(request.reason || "غير محدد")}</p>
      <button type="button" data-approve-booking="${escapeHTML(request.id)}">قبول الطلب</button>
      <button type="button" data-reject-booking="${escapeHTML(request.id)}">رفض الطلب</button>
    </div>
  `).join("");
}



/* =========================================
   المواعيد
========================================= */

function saveAppointment(event) {
  event.preventDefault();

 if (!canManageAppointments()) return;

  const appointment = {
    id: editingAppointment || makeId(),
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
const patient = data.patients.find(
  p => p.id === appointment.patientId
);

if (patient) {
  patient.phone = $("appointmentPhone").value.trim();
}
  if (editingAppointment) {
    const index = data.appointments.findIndex(
      item => item.id === editingAppointment
    );

    if (index >= 0) {
      data.appointments[index] = appointment;
    }
  } else {
    data.appointments.push(appointment);
  }

  if (!saveData()) return;

  const wasEditing = Boolean(editingAppointment);

  resetAppointmentForm();
  renderAll();

  showNotice(
    wasEditing
      ? "تم تعديل الموعد."
      : "تم حجز الموعد بنجاح."
  );
}

function renderAppointments() {
  $("appointmentsTable").innerHTML = data.appointments.map(appointment => `
    <tr>
     <td>
  <button
    type="button"
    class="name-link"
    data-details="patient"
    data-id="${escapeHTML(appointment.patientId)}"
  >
    ${escapeHTML(patientName(appointment.patientId))}
  </button>
</td>
<td>${escapeHTML(
  data.patients.find(p => p.id === appointment.patientId)?.phone || "غير مسجل"
)}</td>
      <td>${escapeHTML(doctorName(appointment.doctorId))}</td>
      <td>${escapeHTML(appointment.date)}</td>
      <td>${escapeHTML(appointment.time)}</td>

      <td>
      ${canManageAppointments()
          ? `
            <button class="action edit" data-action="edit-appointment" data-id="${escapeHTML(appointment.id)}">تعديل</button>
            <button class="action delete" data-action="delete-appointment" data-id="${escapeHTML(appointment.id)}">إلغاء</button>
          `
          : "عرض فقط"}
      </td>
    </tr>
  `).join("");
}

function editAppointment(id) {
 if (!canManageAppointments()) return;

  const appointment = data.appointments.find(
    item => item.id === id
  );

  if (!appointment) return;

  editingAppointment = id;

  $("appointmentPatient").value = appointment.patientId;
   const patient = data.patients.find(
  p => p.id === appointment.patientId
);
$("appointmentPhone").value = patient?.phone || "";
  $("appointmentDoctor").value = appointment.doctorId;
  $("appointmentDate").value = appointment.date;
  $("appointmentTime").value = appointment.time;

  $("appointmentSubmit").textContent = "حفظ تعديل الموعد";
  $("appointmentCancel").classList.remove("hidden");

  openPage("appointments");
  $("appointmentForm").scrollIntoView({ behavior: "smooth" });
}

function resetAppointmentForm() {
  $("appointmentForm").reset();

  editingAppointment = null;

  $("appointmentDate").value = today();

  $("appointmentSubmit").textContent = "حجز الموعد";
  $("appointmentCancel").classList.add("hidden");
}



function deleteAppointment(id) {
  if (!canManageAppointments()) return;

  if (!confirmSystemAction("هل تريد إلغاء هذا الموعد؟")) return;

  data.appointments = data.appointments.filter(
    item => item.id !== id
  );

  if (!saveData()) return;

  queueHospitalCloudDelete("appointments", id);

  renderAll();
  showNotice("تم إلغاء الموعد.");
}




/* =========================================
   العيادات
========================================= */

function specialtyImage(name) {
  const key = Object.keys(SPECIALTY_IMAGES).find(item =>
    name.trim().includes(item)
  );

  return key ? SPECIALTY_IMAGES[key] : "";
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

  if (!name) {
    alert("أدخل اسم العيادة.");
    return;
  }

  const old = editingClinic
    ? data.clinics.find(item => item.id === editingClinic)
    : null;

  const clinic = {
    id: editingClinic || makeId(),
    name,
    description,
    image: specialtyImage(name) || old?.image || ""
  };

  if (editingClinic) {
    const index = data.clinics.findIndex(
      item => item.id === editingClinic
    );

    if (index >= 0) {
      data.clinics[index] = clinic;
    }
  } else {
    data.clinics.push(clinic);
  }

  if (!saveData()) return;

  resetClinicForm();
  renderAll();

  showNotice("تم حفظ بيانات العيادة.");
}

function renderClinics() {
  $("clinicsTable").innerHTML = data.clinics.map(clinic => {
    const doctors = data.doctors.filter(
      doctor => doctor.clinicId === clinic.id
    );

    const names = doctors.length
      ? doctors.map(doctor => escapeHTML(doctor.name)).join("، ")
      : "لا يوجد أطباء";

    return `
      <tr>
        <td>
          ${clinic.image
            ? `<img class="table-photo clinic-photo" src="${clinic.image}" alt="صورة العيادة">`
            : emptyImage()}
        </td>

        <td>
          <button
            type="button"
            class="name-link"
            data-details="clinic"
            data-id="${escapeHTML(clinic.id)}"
          >
            ${escapeHTML(clinic.name)}
          </button>
        </td>

        <td>${names}</td>
        <td>${escapeHTML(clinic.description || "لا يوجد وصف")}</td>

        <td>
          ${canManage()
            ? `
              <button class="action edit" data-action="edit-clinic" data-id="${escapeHTML(clinic.id)}">تعديل</button>
              <button class="action delete" data-action="delete-clinic" data-id="${escapeHTML(clinic.id)}">حذف</button>
            `
            : "عرض فقط"}
        </td>
      </tr>
    `;
  }).join("");
}

function editClinic(id) {
  if (!canManage()) return;

  const clinic = data.clinics.find(item => item.id === id);
  if (!clinic) return;

  editingClinic = id;

  $("clinicName").value = clinic.name;
  $("clinicDescription").value = clinic.description || "";

  updateSpecialtyPreview();

  $("clinicSubmit").textContent = "حفظ التعديل";
  $("clinicCancel").classList.remove("hidden");

  openPage("clinics");
  $("clinicForm").scrollIntoView({ behavior: "smooth" });
}

function resetClinicForm() {
  $("clinicForm").reset();

  editingClinic = null;

  $("clinicSubmit").textContent = "إضافة عيادة";
  $("clinicCancel").classList.add("hidden");

  updateSpecialtyPreview();
}




function deleteClinic(id) {
  if (!canManage()) return;

  const clinic = data.clinics.find(item => item.id === id);
  if (!clinic) return;

  if (!confirmSystemAction(`هل تريد حذف عيادة ${clinic.name}؟`)) return;

  data.clinics = data.clinics.filter(item => item.id !== id);

  data.doctors.forEach(doctor => {
    if (doctor.clinicId === id) {
      doctor.clinicId = "";
      doctor.clinicName = "";
    }
  });

  if (!saveData()) return;

  queueHospitalCloudDelete("clinics", id);

  renderAll();
  showNotice("تم حذف العيادة.");
}



/* =========================================
   المعدات الطبية - بيانات يضيفها المستخدم
========================================= */

function showInventoryEquipment(id) {
  const item = data.equipment.find(
    equipment => equipment.id === id
  );

  if (!item) return;

  const image = item.photo || "";

  $("equipmentModalImage").classList.toggle("hidden", !image);

  if (image) {
    $("equipmentModalImage").src = image;
  } else {
    $("equipmentModalImage").removeAttribute("src");
  }

  $("equipmentModalTitle").textContent = item.name;

  $("equipmentModalDescription").textContent =
    item.description || "لم تتم إضافة وصف.";

  $("equipmentModalUse").textContent =
    item.use || "لم تتم إضافة شرح الاستخدام.";

  $("equipmentModal").classList.remove("hidden");
}

async function saveEquipment(event) {
  event.preventDefault();

  if (!canManage()) return;

  try {
    const old = editingEquipment
      ? data.equipment.find(item => item.id === editingEquipment)
      : null;

    const name = $("equipmentName").value.trim();
    const file = $("equipmentPhoto").files[0];

    const uploadedPhoto = file
      ? await readImage(file)
      : "";

    const item = {
      id: editingEquipment || makeId(),
      name,
      quantity: Number($("equipmentQuantity").value),
      description: $("equipmentDescription").value.trim(),
      use: $("equipmentUse").value.trim(),
      photo: uploadedPhoto || old?.photo || ""
    };

    if (!item.name) {
      alert("أدخل اسم الجهاز.");
      return;
    }

    if (editingEquipment) {
      const index = data.equipment.findIndex(
        equipment => equipment.id === editingEquipment
      );

      if (index >= 0) {
        data.equipment[index] = item;
      }
    } else {
      data.equipment.push(item);
    }

    if (!saveData()) return;

    resetEquipmentForm();
    renderAll();

    showNotice("تم حفظ بيانات الجهاز بنجاح.");
  } catch (error) {
    alert(error.message);
  }
}

function renderEquipment() {
  $("equipmentTable").innerHTML = data.equipment.map(item => {
    return `
      <tr>
        <td>
          <button
            type="button"
            class="equipment-thumb"
            data-inventory-equipment="${escapeHTML(item.id)}"
          >
            ${item.photo
              ? `<img class="table-photo" src="${item.photo}" alt="${escapeHTML(item.name)}">`
              : emptyImage("لم تضف صورة")}
          </button>
        </td>

        <td>
          <button
            type="button"
            class="name-link"
            data-inventory-equipment="${escapeHTML(item.id)}"
          >
            ${escapeHTML(item.name)}
          </button>
        </td>

        <td>${money(item.quantity)}</td>
        <td>${escapeHTML(item.description || "لم تتم إضافة وصف")}</td>

        <td>
          ${canManage()
            ? `
              <button class="action edit" data-action="edit-equipment" data-id="${escapeHTML(item.id)}">تعديل</button>
              <button class="action delete" data-action="delete-equipment" data-id="${escapeHTML(item.id)}">حذف</button>
            `
            : "عرض فقط"}
        </td>
      </tr>
    `;
  }).join("");
}

function editEquipment(id) {
  if (!canManage()) return;

  const item = data.equipment.find(
    equipment => equipment.id === id
  );

  if (!item) return;

  editingEquipment = id;

  $("equipmentName").value = item.name;
  $("equipmentQuantity").value = item.quantity;
  $("equipmentDescription").value = item.description || "";
  $("equipmentUse").value = item.use || "";

  $("equipmentSubmit").textContent = "حفظ التعديل";
  $("equipmentCancel").classList.remove("hidden");

  openPage("equipment");
  $("equipmentForm").scrollIntoView({ behavior: "smooth" });
}

function resetEquipmentForm() {
  $("equipmentForm").reset();

  editingEquipment = null;

  $("equipmentSubmit").textContent = "إضافة جهاز للمخزون";
  $("equipmentCancel").classList.add("hidden");
}




function deleteEquipment(id) {
  if (!canManage()) return;

  const item = data.equipment.find(
    equipment => equipment.id === id
  );

  if (!item) return;

  if (!confirmSystemAction(`هل تريد حذف الجهاز ${item.name}؟`)) return;

  data.equipment = data.equipment.filter(
    equipment => equipment.id !== id
  );

  if (!saveData()) return;

  queueHospitalCloudDelete("equipment", id);

  renderAll();
  showNotice("تم حذف الجهاز.");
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
    amount: Number($("financeAmount").value),
    date: $("financeDate").value
  };

  if (!item.name || item.amount <= 0 || !item.date) {
    alert("يرجى التأكد من البيانات والمبلغ والتاريخ.");
    return;
  }

  data.finance.push(item);

  if (!saveData()) return;

  $("financeForm").reset();
  $("financeDate").value = today();

  renderAll();

  showNotice("تم تسجيل الحركة المالية.");
}

function renderFinance() {
  $("financeTable").innerHTML = data.finance.map(item => `
    <tr>
      <td>${item.type === "revenue" ? "إيراد" : "مصروف"}</td>
      <td>${escapeHTML(item.name)}</td>
      <td>${money(item.amount)} ل.س</td>
      <td>${escapeHTML(item.date)}</td>

      <td>
       ${canUseFinance()
          ? `<button class="action delete" data-action="delete-finance" data-id="${escapeHTML(item.id)}">حذف</button>`
          : "عرض فقط"}
      </td>
    </tr>
  `).join("");
}



function deleteFinance(id) {
  if (!canUseFinance()) return;

  if (!confirmSystemAction("هل تريد حذف هذه الحركة المالية؟")) return;

  data.finance = data.finance.filter(item => item.id !== id);

  if (!saveData()) return;

  queueHospitalCloudDelete("finance", id);

  renderAll();
  showNotice("تم حذف الحركة المالية.");
}




function renderDoctorFinanceProfiles() {
  $("doctorFinanceProfiles").innerHTML = data.doctors.length
    ? data.doctors.map(doctor => `
      <article class="doctor-profile">

        ${doctor.photo
          ? `<img class="doctor-profile-photo" src="${doctor.photo}" alt="صورة الطبيب">`
          : `<img class="doctor-profile-photo" src="assets/logo.png" alt="شعار المشفى">`}

        <div class="doctor-profile-info">

          <button
            type="button"
            class="name-link"
            data-details="doctor"
            data-id="${escapeHTML(doctor.id)}"
          >
            ${escapeHTML(doctor.name)}
          </button>

          <small>${escapeHTML(doctor.specialty)}</small>
          <small>العيادة: ${escapeHTML(doctorClinicName(doctor))}</small>
          <small>الراتب: ${money(doctor.salary)} ل.س</small>
          <small>المعاينة: ${money(doctor.fee)} ل.س</small>
          <small>الانتساب: ${escapeHTML(doctor.joinDate || "غير محدد")}</small>

          ${canManage()
            ? `
              <div class="profile-actions">
                <button class="action edit" data-action="edit-doctor" data-id="${escapeHTML(doctor.id)}">تعديل</button>
                <button class="action delete" data-action="delete-doctor" data-id="${escapeHTML(doctor.id)}">حذف</button>
              </div>
            `
            : ""}
        </div>
      </article>
    `).join("")
    : '<p class="section-intro">لا توجد بيانات أطباء بعد.</p>';
}


/* =========================================
   نافذة التفاصيل العامة
========================================= */

function openDetails(title, content) {
  $("detailsModal")?.querySelector(".details-title")?.remove();

  $("detailsModalBody").innerHTML = `
    <h2 class="details-title">${escapeHTML(title)}</h2>
    ${content}
  `;

  $("detailsModal").classList.remove("hidden");
}

function showDoctorDetails(id) {
  const doctor = data.doctors.find(item => item.id === id);
  if (!doctor) return;

  const patients = data.patients.filter(
    patient => patient.doctorId === doctor.id
  );

  const appointments = data.appointments.filter(
    appointment => appointment.doctorId === doctor.id
  );

  const image = doctor.photo
    ? `<img class="details-photo" src="${doctor.photo}" alt="صورة الطبيب">`
    : "";

  openDetails("ملف الطبيب", `
    ${image}

    <div class="details-grid">
      <p><strong>الاسم:</strong> ${escapeHTML(doctor.name)}</p>
      <p><strong>الاختصاص:</strong> ${escapeHTML(doctor.specialty)}</p>
      <p><strong>العيادة:</strong> ${escapeHTML(doctorClinicName(doctor))}</p>
      <p><strong>الراتب:</strong> ${money(doctor.salary)} ل.س</p>
      <p><strong>أجرة المعاينة:</strong> ${money(doctor.fee)} ل.س</p>
      <p><strong>تاريخ الانتساب:</strong> ${escapeHTML(doctor.joinDate || "غير محدد")}</p>
      <p><strong>عدد المرضى:</strong> ${patients.length}</p>
      <p><strong>عدد المواعيد:</strong> ${appointments.length}</p>
    </div>

    <h3>المرضى المسجلون لدى الطبيب</h3>

    ${patients.length
      ? `<ul>${patients.map(patient => `
          <li>${escapeHTML(patient.name)} - العمر: ${money(patient.age)}</li>
        `).join("")}</ul>`
      : "<p>لا يوجد مرضى مسجلون حالياً.</p>"}
  `);
}

function showPatientDetails(id) {
  const patient = data.patients.find(item => item.id === id);
  if (!patient) return;

  const appointments = data.appointments.filter(
    appointment => appointment.patientId === patient.id
  );

  const image = patient.photo
    ? `<img class="details-photo" src="${patient.photo}" alt="صورة المريض">`
    : "";

  openDetails("ملف المريض", `
    ${image}

    <div class="details-grid">
      <p><strong>الاسم:</strong> ${escapeHTML(patient.name)}</p>
      <p><strong>العمر:</strong> ${money(patient.age)}</p>
      <p><strong>الطبيب المعالج:</strong> ${escapeHTML(doctorName(patient.doctorId))}</p>
      <p><strong>الحالة:</strong> ${escapeHTML(patient.condition || "غير محددة")}</p>
      <p><strong>عدد المواعيد:</strong> ${appointments.length}</p>
    </div>

    <h3>سجل المواعيد</h3>

    ${appointments.length
      ? `<ul>${appointments.map(appointment => `
          <li>
            ${escapeHTML(appointment.date)}
            - ${escapeHTML(appointment.time)}
          </li>
        `).join("")}</ul>`
      : "<p>لا توجد مواعيد مسجلة.</p>"}
  `);
}

function showClinicDetails(id) {
  const clinic = data.clinics.find(item => item.id === id);
  if (!clinic) return;

  const doctors = data.doctors.filter(
    doctor => doctor.clinicId === clinic.id
  );

  const image = clinic.image
    ? `<img class="details-photo" src="${clinic.image}" alt="صورة العيادة">`
    : "";

  openDetails("ملف العيادة", `
    ${image}

    <div class="details-grid">
      <p><strong>اسم العيادة:</strong> ${escapeHTML(clinic.name)}</p>
      <p><strong>الوصف:</strong> ${escapeHTML(clinic.description || "لا يوجد وصف")}</p>
      <p><strong>عدد الأطباء:</strong> ${doctors.length}</p>
    </div>

    <h3>الأطباء في هذه العيادة</h3>

    ${doctors.length
      ? `<ul>${doctors.map(doctor => `
          <li>${escapeHTML(doctor.name)} - ${escapeHTML(doctor.specialty)}</li>
        `).join("")}</ul>`
      : "<p>لا يوجد أطباء مرتبطون بهذه العيادة حالياً.</p>"}
  `);
}


/* =========================================
   المساعد الذكي
========================================= */

function addAIMessage(message, role) {
  const box = $("aiMessages");
  const element = document.createElement("div");

  element.className = `ai-message ${role}`;
  element.textContent = message;

  box.appendChild(element);
  box.scrollTop = box.scrollHeight;
}

function getAIHospitalReply(prompt) {
  const q = prompt.toLowerCase();
  const role = currentUser?.role;

  const has = (...words) => words.some(word => q.includes(word));

  if (has("كم طبيب", "عدد الأطباء", "عدد الاطباء", "كم دكتور")) {
    return `عدد الأطباء المسجلين في المشفى: ${data.doctors.length}`;
  }

  if (has("أسماء الأطباء", "اسماء الاطباء", "من هم الأطباء")) {
    return data.doctors.length
      ? "الأطباء المسجلون:\n" + data.doctors.map(d => `• ${d.name} - ${d.specialty || "التخصص غير محدد"}`).join("\n")
      : "لا يوجد أطباء مسجلون حالياً.";
  }

  if (has("كم عيادة", "عدد العيادات")) {
    return `عدد العيادات: ${data.clinics.length}`;
  }

  if (has("كم مريض", "عدد المرضى", "عدد المرضى")) {
    if (!["admin", "doctor"].includes(role)) {
      return "ليس لديك صلاحية الاطلاع على بيانات المرضى.";
    }
    return `عدد المرضى المسجلين: ${data.patients.length}`;
  }

  if (has("أسماء المرضى", "اسماء المرضى", "من هم المرضى")) {
    if (!["admin", "doctor"].includes(role)) {
      return "ليس لديك صلاحية الاطلاع على أسماء المرضى.";
    }
    return data.patients.length
      ? "أسماء المرضى:\n" + data.patients.map(p => `• ${p.name}`).join("\n")
      : "لا يوجد مرضى مسجلون حالياً.";
  }

  if (has("إيرادات", "الإيرادات", "المصروفات", "المحاسبة", "الرصيد", "الأرباح")) {
    if (!["admin", "accountant"].includes(role)) {
      return "ليس لديك صلاحية الاطلاع على المعلومات المالية.";
    }

    const revenue = data.finance
      .filter(x => x.type === "revenue")
      .reduce((sum, x) => sum + Number(x.amount || 0), 0);

    const expenses = data.finance
      .filter(x => x.type !== "revenue")
      .reduce((sum, x) => sum + Number(x.amount || 0), 0);

    return `ملخص المحاسبة:\nالإيرادات: ${money(revenue)} ل.س\nالمصروفات: ${money(expenses)} ل.س\nالصافي: ${money(revenue - expenses)} ل.س`;
  }

  if (has("مواعيد اليوم", "موعد اليوم")) {
    if (!["admin", "doctor"].includes(role)) {
      return "ليس لديك صلاحية الاطلاع على المواعيد.";
    }

    const appointments = data.appointments.filter(a => a.date === today());

    return appointments.length
      ? `مواعيد اليوم (${appointments.length}):\n` +
        appointments.map(a =>
          `• ${patientName(a.patientId)} - ${doctorName(a.doctorId)} - ${a.time}`
        ).join("\n")
      : "لا توجد مواعيد مسجلة اليوم.";
  }

  return null;
}


function startAIListening() {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    showNotice("التعرف على الصوت غير مدعوم في هذا المتصفح.");
    return;
  }

  const recognition = new SpeechRecognition();
  const button = $("aiVoiceButton");
  const prompt = $("aiPrompt");

  recognition.lang = "ar";
  recognition.continuous = false;
  recognition.interimResults = true;

  button.disabled = true;
  button.textContent = "🎙️ أستمع إليك...";

  recognition.onresult = event => {
    let transcript = "";

    for (let i = 0; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
    }

    prompt.value = transcript;
    prompt.dispatchEvent(new Event("input", { bubbles: true }));
  };

  recognition.onerror = event => {
    showNotice("تعذر التعرف على الصوت: " + event.error);
  };

  recognition.onend = () => {
    button.disabled = false;
    button.textContent = "🎙️ تحدث مع المساعد";
  };

  try {
    recognition.start();
  } catch (error) {
    button.disabled = false;
    button.textContent = "🎙️ تحدث مع المساعد";
    showNotice("تعذر تشغيل الميكروفون. حاول مرة أخرى.");
  }
}



async function askAIService(prompt) {
  if (!AI_PROXY_URL) return null;

  const response = await fetch(AI_PROXY_URL, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain;charset=UTF-8"
    },
    body: JSON.stringify({
      message: prompt
    })
  });

  if (!response.ok) {
    throw new Error("تعذر الاتصال بالمساعد الذكي");
  }

  const result = await response.json();

  return typeof result.reply === "string"
    ? result.reply
    : null;
}
async function sendAIMessage(event) {
  event.preventDefault();

  const prompt = $("aiPrompt").value.trim();
  if (!prompt) return;

  addAIMessage(prompt, "user");
  $("aiPrompt").value = "";
  $("aiSend").disabled = true;

  $("aiStatus").textContent = "المساعد التجريبي يعمل";

  const question = prompt.toLowerCase();
   const liveReply = getAIHospitalReply(prompt);

  const answers = [
         // 1. المعرفة والشرح
    {
      keywords: ["موضوعاً علمياً", "موضوعا علميا", "بطريقة مبسطة", "علوم ودراسة"],
      answer: `📚 أهلاً بك في مجال المعرفة والشرح!

أستطيع مساعدتك في فهم الموضوعات العلمية والدراسية بطريقة منظمة وسهلة.

يمكننا تناول:
• الفيزياء: الحركة والقوة والطاقة والكهرباء.
• الكيمياء: العناصر والتفاعلات والمركبات.
• الأحياء: الخلايا وأعضاء الجسم والكائنات الحية.
• الرياضيات: المفاهيم والمعادلات والقوانين.
• التاريخ والجغرافيا والمعلومات الثقافية.

طريقة الشرح:
1. نبدأ بتعريف الموضوع.
2. نشرح الفكرة خطوة بخطوة.
3. نضيف أمثلة عملية لتقريب المعنى.
4. نلخص أهم المعلومات في النهاية.

اكتب اسم الموضوع الذي تريد فهمه، وسأعرض لك شرحاً تعليمياً منظماً.` 
    },

    // 2. الإدارة والتنظيم
    {
      keywords: ["خطة إدارية", "تنظيم العمل", "الإدارة والتنظيم", "جدول تنظيم"],
      answer: `📋 أهلاً بك في مجال الإدارة والتنظيم!

يمكنني مساعدتك في إعداد خطط وجداول لتنظيم الأعمال والمهام.

يمكن أن تشمل الخطة:
• تحديد الهدف الرئيسي.
• تقسيم العمل إلى مهام صغيرة.
• تحديد الأولويات.
• توزيع المسؤوليات.
• وضع جدول زمني.
• متابعة الإنجاز وتقييم النتائج.

مثال لجدول تنظيم العمل:

المهمة | الأولوية | الموعد | الحالة
تحديد الأهداف | مرتفعة | اليوم | لم تبدأ
توزيع المهام | مرتفعة | غداً | لم تبدأ
مراجعة النتائج | متوسطة | نهاية الأسبوع | لم تبدأ

يمكننا إعداد خطة دراسية أو إدارية أو خطة لمشروع، بحسب احتياجك.` 
    },

    // 3. المعلومات الطبية
    {
      keywords: ["موضوعاً طبياً", "موضوعا طبيا", "معلومات صحية", "شرح طبي", "صورة توضيحية"],
      answer: `🩺 أهلاً بك في مجال المعلومات الطبية التعليمية!

يمكنني تقديم شروحات مبسطة عن جسم الإنسان والعلوم الصحية، مثل:

• القلب والدورة الدموية.
• الدماغ والجهاز العصبي.
• الجهاز التنفسي.
• الجهاز الهضمي.
• العظام والعضلات.
• الخلايا وأعضاء الجسم.

سأرتب الشرح عادةً بهذا الشكل:
1. تعريف العضو أو الموضوع.
2. مكان وجوده في الجسم.
3. مكوناته الأساسية.
4. وظيفته وكيف يعمل.
5. معلومات علمية وأمثلة توضيحية.
6. ملخص لأهم النقاط.

هذه المعلومات للتثقيف والتعلم، ولا تُغني عن تقييم الطبيب أو التشخيص الطبي.

يمكنك كتابة اسم العضو أو الموضوع الذي تريد معرفة المزيد عنه.` 
    },

    // 4. الأفكار والإبداع
    {
      keywords: ["أفكاراً إبداعية", "افكار ابداعية", "تطوير مشفى الحياة", "الأفكار والإبداع"],
      answer: `💡 أهلاً بك في مجال الأفكار والإبداع!

يمكننا التفكير معاً في أفكار جديدة وتحويلها إلى خطوات قابلة للتنفيذ.

أستطيع مساعدتك في:
• ابتكار أفكار لمشاريع جديدة.
• تطوير الخدمات وتحسين تجربة المستخدم.
• اقتراح حلول للمشكلات.
• تصميم أفكار حملات توعوية.
• تحسين طرق العمل والتنظيم.
• اقتراح أسماء وعناوين ومحتوى إبداعي.

لتحويل الفكرة إلى مشروع:
1. نحدد المشكلة أو الهدف.
2. نطرح مجموعة من الأفكار.
3. نقارن بين مزايا كل فكرة.
4. نختار الفكرة المناسبة.
5. نضع خطوات التنفيذ.

يمكنك طرح أي فكرة تريد تطويرها وسنرتبها معاً.` 
    },

    // 5. الحسابات والتحليل
    {
      keywords: ["عملية حسابية", "اشرح خطواتها", "الحسابات والتحليل", "حسابات وجداول"],
      answer: `🧮 أهلاً بك في مجال الحسابات والتحليل!

يمكنني مساعدتك في فهم العمليات الحسابية وتنظيم البيانات وتحليل النتائج.

تشمل المساعدة:
• الجمع والطرح والضرب والقسمة.
• النسب المئوية.
• المتوسطات الحسابية.
• تحليل الجداول والبيانات.
• المقارنة بين القيم.
• شرح القوانين والمعادلات.

عند تقديم مسألة حسابية، يكون ترتيب الحل:
1. تحديد المعطيات.
2. تحديد المطلوب.
3. اختيار القانون المناسب.
4. التعويض بالأرقام.
5. إجراء الحسابات.
6. كتابة النتيجة مع توضيحها.

أرسل المسألة أو الأرقام التي تريد تحليلها، وسأساعدك في ترتيب خطوات الحل.` 
    },

    // 6. الأسئلة العامة
    {
      keywords: ["معلومات عامة عن التكنولوجيا", "أسئلة عامة", "اسأل عن أي موضوع", "التكنولوجيا والعلوم"],
      answer: `🌍 أهلاً بك في مجال الأسئلة العامة!

هذا المجال مخصص للمعرفة والاستكشاف والتعرف على موضوعات متنوعة.

يمكنك السؤال عن:
• التكنولوجيا والابتكارات الحديثة.
• الحاسوب والإنترنت والبرمجة.
• التاريخ والحضارات.
• الجغرافيا والدول والعواصم.
• العلوم والطبيعة والفضاء.
• الثقافة واللغة والمعلومات اليومية.

سأحاول تنظيم الإجابة بهذا الشكل:
1. مقدمة بسيطة عن الموضوع.
2. شرح أهم المعلومات.
3. أمثلة تساعد على الفهم.
4. حقائق إضافية مفيدة.
5. خلاصة مختصرة.

اكتب سؤالك أو الموضوع الذي تريد استكشافه، وسأقدم لك إجابة تعليمية مناسبة.` 
    },
    {
      keywords: ["مرحبا", "اهلا", "السلام", "هاي"],
      answer: "أهلاً بك في المساعد التجريبي لمشفى الحياة 💙 كيف يمكنني مساعدتك؟"
    },
    {
      keywords: ["طبيب", "الاطباء", "الأطباء", "دكتور"],
      answer: "لإدارة الأطباء، افتح قسم الأطباء. يمكنك إضافة طبيب وتحديد اسمه واختصاصه وعيادته وراتبه وأجر المعاينة."
    },
    {
      keywords: ["مريض", "المرضى"],
      answer: "يمكنك إدارة المرضى من قسم المرضى، وإضافة مريض وتحديد الطبيب المسؤول عنه ومراجعة معلوماته."
    },
    {
      keywords: ["موعد", "المواعيد", "حجز"],
      answer: "لحجز موعد، افتح قسم المواعيد، ثم أضف موعداً وحدد المريض والطبيب والتاريخ المناسب."
    },
   {
  keywords: [
    "محاسبة", "مالية", "مصروف", "راتب",
    "مين بيشوف", "من يرى", "الصلاحيات",
    "صلاحيات", "المحاسب", "المحاسبة",
    "الأرباح", "الربح", "الإيرادات",
    "المستخدم العادي", "المدير"
  ],
  answer: "تختلف صلاحيات الوصول حسب نوع الحساب:\n\n• المدير: يستطيع إدارة جميع أقسام النظام.\n• المحاسب: يستطيع الوصول إلى قسم المحاسبة والبيانات المالية.\n• المستخدم العادي: لا يستطيع الاطلاع على الأرباح والتفاصيل المالية."
},
    {
      keywords: ["عيادة", "العيادات", "اختصاص"],
      answer: "يمكنك مراجعة العيادات والاختصاصات من قسم العيادات داخل النظام."
    },
    {
      keywords: ["معدات", "المعدات"],
      answer: "من قسم المعدات يمكنك إضافة معدة طبية، ورفع صورتها وكتابة وصفها ومعلومات استخدامها."
    },
    {
      keywords: ["مساعدة", "ماذا تفعل", "وظيفتك"],
      answer: "أنا مساعد تجريبي لمشفى الحياة. أستطيع شرح أقسام النظام وطريقة استخدام وظائفه الأساسية."
    },
     {
    keywords: ["تسجيل الدخول", "دخول", "حساب", "كلمة المرور"],
    answer: "يمكنك تسجيل الدخول باستخدام اسم المستخدم وكلمة المرور المخصصة لحسابك. تختلف صلاحياتك حسب نوع الحساب."
  },
  {
    keywords: ["تعديل طبيب", "حذف طبيب", "تغيير طبيب"],
    answer: "افتح قسم الأطباء، واختر الطبيب المطلوب لعرض تفاصيله، ثم استخدم خيارات التعديل أو الحذف المتاحة."
  },
  {
    keywords: ["تعديل مريض", "حذف مريض", "بيانات مريض"],
    answer: "من قسم المرضى يمكنك اختيار المريض لعرض بياناته، ثم استخدام خيارات التعديل أو الحذف المتاحة."
  },
  {
    keywords: ["إضافة عيادة", "العيادات الجديدة"],
    answer: "يمكنك إدارة العيادات والاختصاصات من قسم العيادات وفق الصلاحيات المتاحة لحسابك."
  },
  {
    keywords: ["تقرير", "التقارير", "إحصائيات", "إحصائية"],
    answer: "تساعدك لوحة التحكم على متابعة الإحصائيات والمواعيد والنشاط العام. تختلف المعلومات الظاهرة حسب صلاحيات الحساب."
  },
  {
    keywords: ["تسجيل خروج", "تسجيل الخروج", "خروج"],
    answer: "يمكنك إنهاء جلستك باستخدام زر تسجيل الخروج الموجود في النظام."
  },
  ];

  const matched = answers.find(item =>
    item.keywords.some(word => question.includes(word))
  );

let serviceReply = null;

try {
  serviceReply = await askAIService(prompt);
} catch (error) {
  console.error("AI service error:", error);
}

const reply = serviceReply || liveReply || (matched
  ? matched.answer
  : "لم أجد إجابة مناسبة لهذا السؤال. جرّب صياغة السؤال بطريقة أخرى.");
  await new Promise(resolve => setTimeout(resolve, 500));

  addAIMessage(reply, "assistant");

$("aiStatus").textContent = serviceReply
  ? "تم استلام الرد من خدمة المساعد الذكي."
  : "الوضع التجريبي: الخدمة الخارجية غير مفعّلة.";
  $("aiSend").disabled = false;
}

/* =========================================
   الشعار والخلفيات
========================================= */

function readBranding() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(BRANDING_KEY) || "{}"
    );

    return {
      ...DEFAULT_BRANDING,
      ...(saved && typeof saved === "object" ? saved : {})
    };
  } catch (error) {
    return { ...DEFAULT_BRANDING };
  }
}

function applyBranding() {
  const branding = readBranding();

  document.querySelectorAll(
    ".login-emblem,.brand-logo"
  ).forEach(image => {
    image.src = branding.logo;
  });

  const login = $("loginScreen");
  const layout = document.querySelector(".layout");
  const hero = document.querySelector(".hero");

  if (login) {
    login.style.backgroundImage =
      `url("${branding.loginBg}")`;
  }

  if (layout) {
    layout.style.backgroundImage =
      `url("${branding.homeBg}")`;
  }

  if (hero) {
    hero.style.backgroundImage =
      `url("${branding.homeBg}")`;
  }

  if ($("logoPreview")) {
    $("logoPreview").src = branding.logo;
  }

  if ($("loginBgPreview")) {
    $("loginBgPreview").src = branding.loginBg;
  }

  if ($("homeBgPreview")) {
    $("homeBgPreview").src = branding.homeBg;
  }
}

function compressBrandingImage(file, kind) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("يرجى اختيار صورة صالحة."));
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      reject(new Error("اختر صورة لا يتجاوز حجمها 8 ميغابايت."));
      return;
    }

    const reader = new FileReader();

    reader.onerror = () => reject(new Error("تعذرت قراءة الصورة."));

    reader.onload = () => {
      const image = new Image();

      image.onerror = () => reject(new Error("تعذر فتح الصورة."));

      image.onload = () => {
        const maxSide = kind === "logo" ? 650 : 1500;

        const scale = Math.min(
          1,
          maxSide / Math.max(image.width, image.height)
        );

        const canvas = document.createElement("canvas");

        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));

        const context = canvas.getContext("2d");

        if (!context) {
          reject(new Error("تعذرت معالجة الصورة."));
          return;
        }

        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);

        context.drawImage(
          image,
          0,
          0,
          canvas.width,
          canvas.height
        );

        const result = canvas.toDataURL("image/jpeg", 0.78);

        if (result.length > 750000) {
          reject(new Error("الصورة كبيرة. اختر صورة أصغر."));
          return;
        }

        resolve(result);
      };

      image.src = reader.result;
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

    showNotice("تم تجهيز الصورة. اضغط حفظ التغييرات لتطبيقها.");
  } catch (error) {
    input.value = "";
    alert(error.message);
  }
}
async function saveBrandingToCloud(branding) {
  try {
    await firebaseReady;

    for (const key of ["logo", "loginBg", "homeBg"]) {
      await hospitalDataRef.doc(`branding_${key}`).set({
        type: "brandingAsset",
        key: key,
        value: branding[key],
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    }

    console.log("تم حفظ الشعار والخلفيات في Firebase");
  } catch (error) {
    console.error("تعذرت مزامنة الشعار والخلفيات:", error);
    showNotice("تعذرت مزامنة الصور مع Firebase.");
  }
}

async function loadBrandingFromCloud() {
  try {
    await firebaseReady;

    const branding = readBranding();

    for (const key of ["logo", "loginBg", "homeBg"]) {
      const doc = await hospitalDataRef.doc(`branding_${key}`).get();

      if (doc.exists && doc.data().value) {
        branding[key] = doc.data().value;
      }
    }

    localStorage.setItem(BRANDING_KEY, JSON.stringify(branding));
    applyBranding();

    console.log("تم تحميل الشعار والخلفيات من Firebase");
  } catch (error) {
    console.error("تعذر تحميل الشعار والخلفيات:", error);
  }
}
function saveBrandingSettings() {
  if (!canManage()) return;

  const updated = {
    ...readBranding(),
    ...pendingBranding
  };

  try {
    localStorage.setItem(
      BRANDING_KEY,
      JSON.stringify(updated)
    );
saveBrandingToCloud(updated);
    pendingBranding = {};

    [
      "logoUpload",
      "loginBgUpload",
      "homeBgUpload"
    ].forEach(id => {
      if ($(id)) $(id).value = "";
    });

    applyBranding();

    showNotice("تم حفظ مظهر المشفى على هذا الجهاز.");
  } catch (error) {
    alert("تعذر حفظ الصور. جرّب صوراً أصغر.");
  }
}

function resetBrandingSettings() {
  if (!canManage()) return;

  if (!confirmSystemAction("هل تريد استعادة الشعار والخلفيات الافتراضية؟")) {
    return;
  }

  localStorage.removeItem(BRANDING_KEY);
  pendingBranding = {};

  [
    "logoUpload",
    "loginBgUpload",
    "homeBgUpload"
  ].forEach(id => {
    if ($(id)) $(id).value = "";
  });

  applyBranding();

  showNotice("تمت استعادة الصور الافتراضية.");
}


/* =========================================
   إغلاق النوافذ
========================================= */

function closeModal(id) {
  $(id)?.classList.add("hidden");
}

function bindModalEvents() {
  $("equipmentModalClose").addEventListener("click", () => {
    closeModal("equipmentModal");
  });

  $("detailsModalClose").addEventListener("click", () => {
    closeModal("detailsModal");
  });

  $("photoModalClose").addEventListener("click", () => {
    closeModal("photoModal");
  });

  ["equipmentModal", "detailsModal", "photoModal"].forEach(id => {
    $(id).addEventListener("click", event => {
      if (event.target.id === id) {
        closeModal(id);
      }
    });
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeModal("equipmentModal");
      closeModal("detailsModal");
      closeModal("photoModal");
    }
  });
     // تكبير صور الأطباء والمرضى عند الضغط عليها
  ["doctorsTable", "patientsTable", "clinicsTable", "equipmentTable"].forEach(tableId => {
    $(tableId).addEventListener("click", event => {
      const photo = event.target.closest(".table-photo");
      if (!photo) return;

      $("photoModalImage").src = photo.src;
      $("photoModalCaption").textContent = photo.alt;
      $("photoModal").classList.remove("hidden");
    });
  });
}


/* =========================================
   ربط الأحداث
========================================= */
/* =====================================
   المحاسبة - التبديل والآلة الحاسبة
===================================== */
function initializeHomeTabs() {
  const tabs = document.querySelectorAll(".home-tab-btn");
  const sections = document.querySelectorAll("[data-home-section]");

  if (!tabs.length || !sections.length) {
    return;
  }

  function showHomeView(view) {
    sections.forEach(section => {
      section.classList.toggle(
        "hidden",
        section.dataset.homeSection !== view
      );
    });

    tabs.forEach(tab => {
      tab.classList.toggle(
        "active",
        tab.dataset.homeView === view
      );
    });
  }

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      showHomeView(tab.dataset.homeView);
    });
  });

  showHomeView("overview");
}
function initializeSettingsTabs() {
  const buttons = document.querySelectorAll("[data-settings-view]");

  const views = {
    appearance: $("settingsAppearanceView"),
    accounts: $("settingsAccountsView"),
    system: $("settingsSystemView")
  };

  buttons.forEach(button => {
    button.addEventListener("click", () => {
      const selectedView = button.dataset.settingsView;

      Object.entries(views).forEach(([name, view]) => {
        if (view) {
          view.classList.toggle("hidden", name !== selectedView);
        }
      });

      buttons.forEach(item => {
        item.classList.toggle("active", item === button);
      });
    });
  });
}
function initializeAccountingTools() {
  const tabs = document.querySelectorAll(".accounting-tab-btn");
  const financeView = $("accountingFinancialView");
  const calculatorView = $("accountingCalculatorView");
  const display = $("calculatorDisplay");
  const buttons = $("calculatorButtons");

  if (!tabs.length || !financeView || !calculatorView || !display || !buttons) {
    return;
  }

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      const calculatorSelected =
        tab.dataset.accountingView === "calculator";

      financeView.classList.toggle("hidden", calculatorSelected);
      calculatorView.classList.toggle("hidden", !calculatorSelected);

      tabs.forEach(item => {
        item.classList.toggle("active", item === tab);
      });
    });
  });

  let currentNumber = "0";
  let previousNumber = null;
  let currentOperator = null;
  let waitingForNumber = false;

  function updateDisplay() {
    display.value = currentNumber;
  }

  function clearCalculator() {
    currentNumber = "0";
    previousNumber = null;
    currentOperator = null;
    waitingForNumber = false;
    updateDisplay();
  }

  function inputNumber(number) {
    if (waitingForNumber) {
      currentNumber = number;
      waitingForNumber = false;
    } else if (currentNumber === "0") {
      currentNumber = number;
    } else {
      currentNumber += number;
    }

    updateDisplay();
  }

  function inputDecimal() {
    if (waitingForNumber) {
      currentNumber = "0";
      waitingForNumber = false;
    }

    if (!currentNumber.includes(".")) {
      currentNumber += ".";
    }

    updateDisplay();
  }

  function calculate() {
    const first = Number(previousNumber);
    const second = Number(currentNumber);
    let result;

    if (!Number.isFinite(first) || !Number.isFinite(second)) {
      clearCalculator();
      return;
    }

    switch (currentOperator) {
      case "+":
        result = first + second;
        break;
      case "-":
        result = first - second;
        break;
      case "*":
        result = first * second;
        break;
      case "/":
        if (second === 0) {
          currentNumber = "خطأ";
          previousNumber = null;
          currentOperator = null;
          waitingForNumber = true;
          updateDisplay();
          return;
        }
        result = first / second;
        break;
      default:
        return;
    }

    currentNumber = String(Number(result.toPrecision(12)));
    previousNumber = null;
    currentOperator = null;
    waitingForNumber = true;
    updateDisplay();
  }

  function chooseOperator(operator) {
    if (currentNumber === "خطأ") clearCalculator();

    if (currentOperator && !waitingForNumber) {
      calculate();
    }

    previousNumber = currentNumber;
    currentOperator = operator;
    waitingForNumber = true;
  }

  function deleteLast() {
    if (waitingForNumber || currentNumber === "خطأ") {
      currentNumber = "0";
      waitingForNumber = false;
    } else {
      currentNumber = currentNumber.length > 1
        ? currentNumber.slice(0, -1)
        : "0";
    }

    updateDisplay();
  }

  buttons.addEventListener("click", event => {
    const button = event.target.closest("[data-calc]");
    if (!button) return;

    const action = button.dataset.calc;
    const value = button.dataset.value;

    if (action === "clear") clearCalculator();
    if (action === "delete") deleteLast();
    if (action === "number") inputNumber(value);
    if (action === "decimal") inputDecimal();
    if (action === "operator") chooseOperator(value);
    if (action === "equal") calculate();
  });
   document.addEventListener("keydown", event => {
  if (calculatorView.classList.contains("hidden")) return;

  const key = event.key;

  if (/^[0-9]$/.test(key)) {
    inputNumber(key);
  } else if (["+", "-", "*", "/"].includes(key)) {
    chooseOperator(key);
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    calculate();
  } else if (key === "Backspace") {
    event.preventDefault();
    deleteLast();
  } else if (key === "Escape") {
    clearCalculator();
  } else if (key === ".") {
    inputDecimal();
  }
});
}
function bindEvents() {
     $("showRegisterButton").addEventListener("click", showRegisterForm);
  $("backToLoginButton").addEventListener("click", showLoginForm);
  $("registerForm").addEventListener("submit", registerAccount);
  $("loginForm").addEventListener("submit", login);
   $("toggleLoginPassword").addEventListener("click", () => {
  const password = $("loginPassword");
  const button = $("toggleLoginPassword");

  if (password.type === "password") {
    password.type = "text";
    button.textContent = "🙈";
    button.setAttribute("aria-label", "إخفاء كلمة المرور");
  } else {
    password.type = "password";
    button.textContent = "👁️";
    button.setAttribute("aria-label", "إظهار كلمة المرور");
  }
});
  $("logoutButton").addEventListener("click", logout);

  document.querySelectorAll(".nav").forEach(button => {
    button.addEventListener("click", () => {
      openPage(button.dataset.page);
    });
  });

  $("doctorForm").addEventListener("submit", saveDoctor);
  $("patientForm").addEventListener("submit", savePatient);
  $("appointmentForm").addEventListener("submit", saveAppointment);
   $("appointmentPatient").addEventListener("change", () => {
  const patient = data.patients.find(
    p => p.id === $("appointmentPatient").value
  );

  $("appointmentPhone").value = patient?.phone || "";
});
   $("bookingForm").addEventListener("submit", saveBookingRequest);
  $("clinicForm").addEventListener("submit", saveClinic);
  $("equipmentForm").addEventListener("submit", saveEquipment);
  $("financeForm").addEventListener("submit", saveFinance);

  $("doctorCancel").addEventListener("click", resetDoctorForm);
  $("patientCancel").addEventListener("click", resetPatientForm);
  $("appointmentCancel").addEventListener("click", resetAppointmentForm);
  $("clinicCancel").addEventListener("click", resetClinicForm);
  $("equipmentCancel").addEventListener("click", resetEquipmentForm);

  $("clinicName").addEventListener("input", updateSpecialtyPreview);

  $("aiForm").addEventListener("submit", sendAIMessage);
   $("aiVoiceButton").addEventListener("click", startAIListening);
   // معاينة الصورة المرفقة
$("aiImageInput").addEventListener("change", event => {
  const file = event.target.files[0];
  const preview = $("aiImagePreview");

  if (!file) {
    preview.innerHTML = "";
    preview.classList.add("hidden");
    $("aiImageName").textContent = "";
    return;
  }

  if (!file.type.startsWith("image/")) {
    showNotice("يرجى اختيار صورة صحيحة.");
    event.target.value = "";
    return;
  }

  const oldUrl = preview.dataset.imageUrl;
  if (oldUrl) URL.revokeObjectURL(oldUrl);

  const imageUrl = URL.createObjectURL(file);
  preview.dataset.imageUrl = imageUrl;

  preview.innerHTML = `
    <img src="${imageUrl}" alt="معاينة الصورة"
      style="max-width:220px;max-height:180px;border-radius:12px;">
  `;

  preview.classList.remove("hidden");
  $("aiImageName").textContent = file.name;
});
   
  // تشغيل اقتراحات الأسئلة
  document.querySelectorAll(".ai-topic").forEach(button => {
    button.addEventListener("click", () => {
      $("aiPrompt").value = button.dataset.prompt;
      $("aiPrompt").focus();
    });
  });

  // بدء محادثة جديدة
  $("aiClearButton").addEventListener("click", () => {
    $("aiMessages").innerHTML = `
      <div class="ai-message assistant">
        أهلاً بك في مساعد مشفى الحياة الذكي 💙
        اكتب سؤالك وسأساعدك فيه.
      </div>
    `;
    $("aiPrompt").value = "";
    $("aiImageInput").value = "";
     const preview = $("aiImagePreview");
if (preview.dataset.imageUrl) {
  URL.revokeObjectURL(preview.dataset.imageUrl);
}
preview.dataset.imageUrl = "";
preview.innerHTML = "";
preview.classList.add("hidden");
    $("aiImageName").textContent = "";
    $("aiPrompt").focus();
  });


  $("logoUpload").addEventListener("change", () => {
    previewBrandingFile("logo", "logoUpload", "logoPreview");
  });

  $("loginBgUpload").addEventListener("change", () => {
    previewBrandingFile("loginBg", "loginBgUpload", "loginBgPreview");
  });

  $("homeBgUpload").addEventListener("change", () => {
    previewBrandingFile("homeBg", "homeBgUpload", "homeBgPreview");
  });

  $("saveBrandingButton").addEventListener(
    "click",
    saveBrandingSettings
  );
$("saveSystemSettings").addEventListener(
  "click",
  saveSystemSettings
);

$("resetSystemSettings").addEventListener(
  "click",
  resetSystemSettings
);

   
  $("resetBrandingButton").addEventListener(
    "click",
    resetBrandingSettings
  );
$("exportBackupButton").addEventListener(
  "click",
  exportBackup
);
$("importBackupButton").addEventListener("click", () => {
  $("importBackupFile").click();
});

$("importBackupFile").addEventListener("change", importBackup);
   
  bindModalEvents();

  $("accountRole").addEventListener(
    "change",
    loadAccountCredentials
  );

  $("saveAccountCredentials").addEventListener(
    "click",
    saveAccountCredentials
  );

  loadAccountCredentials();

   
  /* التعامل مع الأزرار والصور */
  document.addEventListener("click", event => {
    const inventoryEquipment = event.target.closest(
      "[data-inventory-equipment]"
    );

    if (inventoryEquipment) {
      showInventoryEquipment(
        inventoryEquipment.dataset.inventoryEquipment
      );
      return;
    }

    const detailButton = event.target.closest("[data-details]");

    if (detailButton) {
      const id = detailButton.dataset.id;
      const type = detailButton.dataset.details;

      if (type === "doctor") showDoctorDetails(id);
      if (type === "patient") showPatientDetails(id);
      if (type === "clinic") showClinicDetails(id);

      return;
    }

const approveBooking = event.target.closest("[data-approve-booking]");

if (approveBooking) {
  if (currentUser?.role !== "doctor") return;

  const id = approveBooking.dataset.approveBooking;
  const request = (data.bookingRequests || []).find(
    item => item.id === id
  );

  if (!request || request.status !== "pending") return;

  const patient = {
    id: makeId(),
    name: request.patientName,
    phone: request.phone,
    age: "",
    doctorId: request.doctorId,
    condition: request.reason || "",
    photo: ""
  };

  data.patients.push(patient);

  data.appointments.push({
    id: makeId(),
    patientId: patient.id,
    doctorId: request.doctorId,
    date: request.date,
    time: request.time
  });

  request.status = "accepted";

  if (!saveData()) return;

  renderAll();
  showNotice("تم قبول طلب الموعد.");
  return;
}


const rejectBooking = event.target.closest("[data-reject-booking]");

if (rejectBooking) {
  if (currentUser?.role !== "doctor") return;

  const id = rejectBooking.dataset.rejectBooking;
  const request = (data.bookingRequests || []).find(
    item => item.id === id
  );

  if (!request || request.status !== "pending") return;

  request.status = "rejected";

  if (!saveData()) return;

  renderAll();
  showNotice("تم رفض طلب الموعد.");
  return;
}

     
     
    const actionButton = event.target.closest("[data-action]");
     
if (!actionButton) return;
    

    const id = actionButton.dataset.id;
    const action = actionButton.dataset.action;

    const actions = {
      "edit-doctor": editDoctor,
      "delete-doctor": deleteDoctor,

      "edit-patient": editPatient,
      "delete-patient": deletePatient,

      "edit-appointment": editAppointment,
      "delete-appointment": deleteAppointment,

      "edit-clinic": editClinic,
      "delete-clinic": deleteClinic,

      "edit-equipment": editEquipment,
      "delete-equipment": deleteEquipment,

      "delete-finance": deleteFinance
    };

    if (actions[action]) {
      actions[action](id);
    }

  });
}


/* =========================================
   تشغيل النظام
========================================= */

document.addEventListener("DOMContentLoaded", async () => {
bindEvents();
initializeAccountingTools();
initializeHomeTabs();
 initializeSettingsTabs();  
applyBranding();  

  $("financeDate").value = today();
  $("appointmentDate").value = today();

  updateSpecialtyPreview();

  try {
    await firebaseReady;
     await loadBrandingFromCloud();
     await loadSystemSettingsFromCloud();
const cloudHasData = await loadHospitalDataFromCloud();

if (!cloudHasData) {
  await uploadInitialDataToCloudIfEmpty();
}

     
  } catch (error) {
    console.error("تعذر تحميل بيانات Firebase:", error);
  }

  restoreSession();
});



/* =========================================
   لوحة التحكم الرئيسية - مشفى الحياة
   تحديث الأقسام الموجودة في index.html
========================================= */

if (!Array.isArray(data.activity)) {
  data.activity = [];
}

function formatDashboardDate(date) {
  return new Date(date).toLocaleDateString("ar-SY", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

function formatDashboardTime(date) {
  return new Date(date).toLocaleTimeString("ar-SY", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

function getTodayAppointments() {
  return data.appointments
    .filter(item => item.date === today())
    .sort((a, b) => (a.time || "").localeCompare(b.time || ""));
}

function getWeeklyAppointments() {
  const days = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);

    const dateKey = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10);

    days.push({
      date: dateKey,
      label: date.toLocaleDateString("ar-SY", {
        weekday: "short"
      }),
      count: data.appointments.filter(
        item => item.date === dateKey
      ).length
    });
  }

  return days;
}

function addHospitalActivity(message, type = "normal") {
  if (!Array.isArray(data.activity)) {
    data.activity = [];
  }

  data.activity.unshift({
    id: makeId(),
    message,
    type,
    date: new Date().toISOString()
  });

  data.activity = data.activity.slice(0, 30);

  saveData();
  renderHomeDashboard();
}

function renderHomeDashboard() {
  const home = $("home");
  if (!home) return;

  const now = new Date();

  const dateElement = $("homeDate");
  const clockElement = $("homeClock");

  if (dateElement) {
    dateElement.textContent = formatDashboardDate(now);
  }

  if (clockElement) {
    clockElement.textContent = formatDashboardTime(now);
  }

  // مواعيد اليوم
  const appointmentsElement = $("homeTodayAppointments");

  if (appointmentsElement) {
    const appointments = getTodayAppointments();

    appointmentsElement.innerHTML = appointments.length
      ? `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>المريض</th>
                <th>الطبيب</th>
                <th>العيادة</th>
                <th>الوقت</th>
              </tr>
            </thead>
            <tbody>
              ${appointments.map(item => {
                const doctor = data.doctors.find(
                  d => d.id === item.doctorId
                );

                return `
                  <tr>
                    <td>${escapeHTML(patientName(item.patientId))}</td>
                    <td>${escapeHTML(doctorName(item.doctorId))}</td>
                    <td>${escapeHTML(
                      doctor ? doctorClinicName(doctor) : "غير محددة"
                    )}</td>
                    <td>${escapeHTML(item.time || "")}</td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </div>
      `
      : `<p class="home-empty">لا توجد مواعيد مسجلة لهذا اليوم.</p>`;
  }

  // العيادات
  const clinicsElement = $("homeClinics");

  if (clinicsElement) {
    const clinics = data.clinics.slice(0, 6);

    clinicsElement.innerHTML = clinics.length
      ? clinics.map(clinic => {
          const count = data.doctors.filter(
            doctor => doctor.clinicId === clinic.id
          ).length;

          return `
            <button
              type="button"
              class="home-clinic-card"
              data-details="clinic"
              data-id="${escapeHTML(clinic.id)}"
            >
              ${
                clinic.image
                  ? `<img src="${escapeHTML(clinic.image)}" alt="${escapeHTML(clinic.name)}">`
                  : `<span class="home-clinic-placeholder">🏥</span>`
              }
              <span>
                <strong>${escapeHTML(clinic.name)}</strong>
                <small>${count} طبيب</small>
              </span>
            </button>
          `;
        }).join("")
      : `<p class="home-empty">لا توجد عيادات مضافة حتى الآن.</p>`;
  }

  // آخر النشاطات
  const activityElement = $("homeRecentActivity");

  if (activityElement) {
    const activities = (data.activity || []).slice(0, 8);

    activityElement.innerHTML = activities.length
      ? activities.map(activity => `
          <div class="home-activity-item">
            <span class="home-activity-icon">
              ${
                activity.type === "delete" ? "🗑️" :
                activity.type === "appointment" ? "📅" :
                activity.type === "finance" ? "💰" : "✦"
              }
            </span>
            <div>
              <strong>${escapeHTML(activity.message)}</strong>
              <small>
                ${escapeHTML(formatDashboardDate(activity.date))}
                - ${escapeHTML(formatDashboardTime(activity.date))}
              </small>
            </div>
          </div>
        `).join("")
      : `<p class="home-empty">لا توجد نشاطات مسجلة بعد.</p>`;
  }

  // مخطط المواعيد الأسبوعي
  const chartElement = $("homeWeeklyChart");

  if (chartElement) {
    const weekly = getWeeklyAppointments();

    const maxCount = Math.max(
      1,
      ...weekly.map(day => day.count)
    );

    chartElement.innerHTML = `
      <div class="home-chart">
        ${weekly.map(day => {
          const height = day.count
            ? Math.max(8, (day.count / maxCount) * 100)
            : 3;

          return `
            <div class="home-chart-column">
              <strong>${day.count}</strong>
              <div class="home-chart-track">
                <div
                  class="home-chart-bar"
                  style="height:${height}%"
                ></div>
              </div>
              <small>${escapeHTML(day.label)}</small>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }
}

/* تحديث الساعة كل دقيقة */
setInterval(() => {
  const clockElement = $("homeClock");

  if (clockElement) {
    clockElement.textContent = formatDashboardTime(new Date());
  }
}, 60000);

/* تسجيل العمليات في سجل النشاطات */
function trackActivity(functionName, collectionName, message, type = "normal") {
  const originalFunction = window[functionName];

  if (typeof originalFunction !== "function") return;

  window[functionName] = async function (...args) {
    const wasEditing = Boolean(
      editingDoctor ||
      editingPatient ||
      editingAppointment ||
      editingClinic ||
      editingEquipment
    );

    const before = JSON.stringify(data[collectionName] || []);

    const result = await originalFunction.apply(this, args);

    const after = JSON.stringify(data[collectionName] || []);

    if (before !== after) {
      const activityMessage = typeof message === "function"
        ? message(args, wasEditing)
        : message;

      addHospitalActivity(activityMessage, type);
    }

    return result;
  };
}

// الأطباء
trackActivity(
  "saveDoctor",
  "doctors",
  (_, editing) => editing ? "تم تعديل بيانات طبيب." : "تمت إضافة طبيب جديد."
);

trackActivity("deleteDoctor", "doctors", "تم حذف طبيب.", "delete");

// المرضى
trackActivity(
  "savePatient",
  "patients",
  (_, editing) => editing ? "تم تعديل بيانات مريض." : "تم تسجيل مريض جديد."
);

trackActivity("deletePatient", "patients", "تم حذف مريض.", "delete");

// المواعيد
trackActivity(
  "saveAppointment",
  "appointments",
  (_, editing) => editing ? "تم تعديل موعد." : "تم حجز موعد جديد.",
  "appointment"
);

trackActivity("deleteAppointment", "appointments", "تم إلغاء موعد.", "delete");

// العيادات
trackActivity(
  "saveClinic",
  "clinics",
  (_, editing) => editing ? "تم تعديل بيانات عيادة." : "تمت إضافة عيادة جديدة."
);

trackActivity("deleteClinic", "clinics", "تم حذف عيادة.", "delete");

// المعدات
trackActivity(
  "saveEquipment",
  "equipment",
  (_, editing) => editing ? "تم تعديل جهاز طبي." : "تمت إضافة جهاز طبي.",
  "normal"
);

trackActivity("deleteEquipment", "equipment", "تم حذف جهاز طبي.", "delete");

// المحاسبة
trackActivity("saveFinance", "finance", "تم تسجيل حركة مالية.", "finance");

trackActivity("deleteFinance", "finance", "تم حذف حركة مالية.", "delete");
// آخر المواعيد
function getTodayAppointments() {
  return data.appointments
    .filter(item => item.date === today())
    .sort((a, b) => (a.time || "").localeCompare(b.time || ""));
}

// حساب مواعيد آخر سبعة أيام
function getWeeklyAppointments() {
  const days = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);

    const dateKey = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10);

    days.push({
      date: dateKey,
      label: date.toLocaleDateString("ar-SY", {
        weekday: "short"
      }),
      count: data.appointments.filter(
        item => item.date === dateKey
      ).length
    });
  }

  return days;
}

// عرض لوحة التحكم
function renderHomeDashboard() {
  const home = $("home");
  if (!home) return;

  let dashboard = $("homeDashboard");

  if (!dashboard) {
    dashboard = document.createElement("div");
    dashboard.id = "homeDashboard";

    const stats = home.querySelector(".stats");

    if (stats) {
      stats.insertAdjacentElement("afterend", dashboard);
    } else {
      home.appendChild(dashboard);
    }
  }

  const appointments = getTodayAppointments();
  const weekly = getWeeklyAppointments();

  const maxAppointments = Math.max(
    1,
    ...weekly.map(day => day.count)
  );

  const clinics = data.clinics.slice(0, 6);

  const activities = (data.activity || []).slice(0, 8);

  dashboard.innerHTML = `
    <section class="home-hero">
      <div class="home-hero-content">
        <span class="home-hero-label">AL HAYAT HOSPITAL</span>
        <h2>مشفى الحياة</h2>
        <p>نظام إدارة ومتابعة الخدمات الطبية</p>

        <div class="home-date">
          <span id="dashboardDate"></span>
          <strong id="dashboardClock"></strong>
        </div>
      </div>
    </section>

    <div class="dashboard-section-heading">
      <div>
        <h2>نظرة عامة</h2>
        <p>ملخص العمل في المشفى</p>
      </div>
    </div>

    <section class="dashboard-overview">
      <article class="dashboard-card">
        <span class="dashboard-card-icon">🩺</span>
        <div>
          <small>الأطباء</small>
          <strong>${data.doctors.length}</strong>
          <span>إجمالي الأطباء المسجلين</span>
        </div>
      </article>

      <article class="dashboard-card">
        <span class="dashboard-card-icon">👥</span>
        <div>
          <small>المرضى</small>
          <strong>${data.patients.length}</strong>
          <span>إجمالي المرضى المسجلين</span>
        </div>
      </article>

      <article class="dashboard-card">
        <span class="dashboard-card-icon">📅</span>
        <div>
          <small>مواعيد اليوم</small>
          <strong>${appointments.length}</strong>
          <span>المواعيد المحددة لهذا اليوم</span>
        </div>
      </article>

      <article class="dashboard-card">
        <span class="dashboard-card-icon">🏥</span>
        <div>
          <small>العيادات</small>
          <strong>${data.clinics.length}</strong>
          <span>العيادات المتوفرة في المشفى</span>
        </div>
      </article>
    </section>

    <section class="dashboard-grid">

      <article class="dashboard-panel">
        <div class="dashboard-panel-heading">
          <div>
            <h3>مواعيد اليوم</h3>
            <p>جدول المراجعات اليومية</p>
          </div>
          <span class="dashboard-count">${appointments.length} موعد</span>
        </div>

        ${
          appointments.length
            ? `
              <div class="dashboard-table-wrap">
                <table class="dashboard-table">
                  <thead>
                    <tr>
                      <th>المريض</th>
                      <th>الطبيب</th>
                      <th>العيادة</th>
                      <th>الوقت</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${appointments.map(item => {
                      const doctor = data.doctors.find(
                        d => d.id === item.doctorId
                      );

                      return `
                        <tr>
                          <td>${escapeHTML(patientName(item.patientId))}</td>
                          <td>${escapeHTML(doctorName(item.doctorId))}</td>
                          <td>${escapeHTML(
                            doctor ? doctorClinicName(doctor) : "غير محددة"
                          )}</td>
                          <td><strong>${escapeHTML(item.time)}</strong></td>
                        </tr>
                      `;
                    }).join("")}
                  </tbody>
                </table>
              </div>
            `
            : `
              <div class="dashboard-empty">
                <span>📅</span>
                <strong>لا توجد مواعيد اليوم</strong>
                <p>ستظهر المواعيد هنا عند حجزها.</p>
              </div>
            `
        }
      </article>

      <article class="dashboard-panel">
        <div class="dashboard-panel-heading">
          <div>
            <h3>المواعيد الأسبوعية</h3>
            <p>عدد المواعيد خلال آخر سبعة أيام</p>
          </div>
        </div>

        <div class="weekly-chart">
          ${weekly.map(day => {
            const height = Math.max(
              day.count > 0 ? 8 : 3,
              (day.count / maxAppointments) * 100
            );

            return `
              <div class="weekly-chart-column">
                <strong>${day.count}</strong>
                <div class="weekly-chart-track">
                  <div
                    class="weekly-chart-bar"
                    style="height:${height}%"
                  ></div>
                </div>
                <small>${escapeHTML(day.label)}</small>
              </div>
            `;
          }).join("")}
        </div>
      </article>

    </section>

    <section class="dashboard-panel dashboard-clinics-panel">
      <div class="dashboard-panel-heading">
        <div>
          <h3>العيادات الطبية</h3>
          <p>الأقسام والاختصاصات المتوفرة</p>
        </div>

        <button
          type="button"
          class="dashboard-link"
          data-home-page="clinics"
        >
          عرض جميع العيادات
        </button>
      </div>

      ${
        clinics.length
          ? `
            <div class="dashboard-clinics">
              ${clinics.map(clinic => {
                const count = data.doctors.filter(
                  doctor => doctor.clinicId === clinic.id
                ).length;

                return `
                  <button
                    type="button"
                    class="dashboard-clinic-card"
                    data-details="clinic"
                    data-id="${escapeHTML(clinic.id)}"
                  >
                    ${
                      clinic.image
                        ? `<img src="${escapeHTML(clinic.image)}" alt="${escapeHTML(clinic.name)}">`
                        : `<div class="dashboard-clinic-placeholder">🏥</div>`
                    }

                    <span class="dashboard-clinic-info">
                      <strong>${escapeHTML(clinic.name)}</strong>
                      <small>${count} طبيب</small>
                    </span>
                  </button>
                `;
              }).join("")}
            </div>
          `
          : `
            <div class="dashboard-empty">
              <span>🏥</span>
              <strong>لا توجد عيادات مضافة</strong>
              <p>يمكنك إضافة العيادات من قسم العيادات.</p>
            </div>
          `
      }
    </section>

    <section class="dashboard-panel dashboard-activity-panel">
      <div class="dashboard-panel-heading">
        <div>
          <h3>آخر النشاطات</h3>
          <p>متابعة آخر التغييرات في النظام</p>
        </div>
      </div>

      ${
        activities.length
          ? `
            <div class="dashboard-activity-list">
              ${activities.map(activity => `
                <div class="dashboard-activity-item">
                  <span class="dashboard-activity-icon">
                    ${activity.type === "delete" ? "🗑️" :
                      activity.type === "appointment" ? "📅" :
                      activity.type === "finance" ? "💰" : "✦"}
                  </span>

                  <div>
                    <strong>${escapeHTML(activity.message)}</strong>
                    <small>
                      ${escapeHTML(formatDashboardDate(activity.date))}
                      - ${escapeHTML(formatDashboardTime(activity.date))}
                    </small>
                  </div>
                </div>
              `).join("")}
            </div>
          `
          : `
            <div class="dashboard-empty">
              <span>✦</span>
              <strong>لا توجد نشاطات مسجلة بعد</strong>
              <p>ستظهر العمليات الجديدة هنا تلقائياً.</p>
            </div>
          `
      }
    </section>
  `;

  const dateElement = $("dashboardDate");
  const clockElement = $("dashboardClock");

  if (dateElement) {
    dateElement.textContent = formatDashboardDate(new Date());
  }

  if (clockElement) {
    clockElement.textContent = formatDashboardTime(new Date());
  }

  // تطبيق خلفية المشفى على الواجهة الجديدة
  const hero = dashboard.querySelector(".home-hero");
  const branding = readBranding();

  if (hero && branding.homeBg) {
    hero.style.backgroundImage =
      `linear-gradient(90deg, rgba(8,22,48,.88), rgba(8,22,48,.35)), url("${branding.homeBg}")`;
  }
}

// تحديث الساعة كل دقيقة
setInterval(() => {
  const clock = $("dashboardClock");

  if (clock) {
    clock.textContent = formatDashboardTime(new Date());
  }
}, 60000);

// ربط زر عرض العيادات
document.addEventListener("click", event => {
  const button = event.target.closest("[data-home-page]");

  if (button) {
    openPage(button.dataset.homePage);
  }
});

// توسيع renderAll ليحدّث لوحة التحكم أيضاً
const originalRenderAll = renderAll;

renderAll = function () {
  originalRenderAll();
  renderHomeDashboard();
};

