import { auth } from "./firebase.js";
import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// ربط أسماء المستخدمين بالبريد الإلكتروني الخاص بكل حساب (عدّلها حسب حسابيكما الفعليين)
const USER_ALIASES = {
  "mohamed": "mohamed@twoworlds.local",
  "محمد": "mohamed@twoworlds.local",
  "rahma": "rahma@twoworlds.local",
  "رحمة": "rahma@twoworlds.local"
};

// قائمة الحسابات المسموح لها بالدخول فقط
const ALLOWED_EMAILS = new Set([
  "mohamed@twoworlds.local",
  "rahma@twoworlds.local"
]);

const loginForm = document.getElementById("loginForm");
const usernameInput = document.getElementById("usernameInput");
const passwordInput = document.getElementById("passwordInput");
const togglePasswordBtn = document.getElementById("togglePasswordBtn");
const loginSubmitBtn = document.getElementById("loginSubmitBtn");
const forgotPasswordBtn = document.getElementById("forgotPasswordBtn");
const musicToggleBtn = document.getElementById("musicToggleBtn");
const settingsBtn = document.getElementById("settingsBtn");
const settingsModal = document.getElementById("settingsModal");
const closeSettingsBtn = document.getElementById("closeSettingsBtn");
const statusToast = document.getElementById("statusToast");

// موسيقى هادئة اختيارية لشاشة الدخول (ضع ملف intro-music.mp3 في المجلد إذا أردت)
const introAudio = new Audio("./intro-music.mp3");
introAudio.loop = true;
introAudio.volume = 0.35;

function showMessage(text, isError = false) {
  statusToast.textContent = text;
  statusToast.className = isError ? "status-toast show error" : "status-toast show";
  clearTimeout(showMessage._timer);
  showMessage._timer = setTimeout(() => {
    statusToast.className = "status-toast";
  }, 4000);
}

function resolveEmail(rawValue) {
  const cleaned = rawValue.trim().toLowerCase();
  if (cleaned.includes("@")) return cleaned;
  return USER_ALIASES[cleaned] || USER_ALIASES[rawValue.trim()] || "";
}

// إظهار / إخفاء كلمة المرور
togglePasswordBtn.addEventListener("click", () => {
  const isPassword = passwordInput.type === "password";
  passwordInput.type = isPassword ? "text" : "password";
  showMessage(isPassword ? "كلمة المرور ظاهرة" : "كلمة المرور مخفية");
});

// زر الموسيقى أعلى اليسار
musicToggleBtn.addEventListener("click", async () => {
  try {
    if (introAudio.paused) {
      await introAudio.play();
      musicToggleBtn.classList.add("playing");
      showMessage("تم تشغيل موسيقى البداية");
    } else {
      introAudio.pause();
      musicToggleBtn.classList.remove("playing");
      showMessage("تم إيقاف الموسيقى");
    }
  } catch {
    showMessage("أضف ملف intro-music.mp3 لتشغيل موسيقى شاشة الدخول", true);
  }
});

// زر الإعدادات أعلى اليمين
settingsBtn.addEventListener("click", () => {
  settingsModal.classList.add("open");
});

closeSettingsBtn.addEventListener("click", () => {
  settingsModal.classList.remove("open");
});

// تسجيل الدخول
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = resolveEmail(usernameInput.value);
  const password = passwordInput.value;

  if (!email) {
    showMessage("هذا الاسم غير مسجل ضمن حسابي محمد ورحمة", true);
    return;
  }

  if (!password) {
    showMessage("يرجى إدخال كلمة المرور", true);
    return;
  }

  loginSubmitBtn.disabled = true;
  showMessage("جاري التحقق من الحساب...");

  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    const userEmail = (credential.user.email || "").toLowerCase();

    if (!ALLOWED_EMAILS.has(userEmail)) {
      await signOut(auth);
      showMessage("هذا الحساب غير مصرح له بالدخول إلى TWO WORLDS", true);
      loginSubmitBtn.disabled = false;
      return;
    }

    showMessage("أهلاً بك في عالمكما.. جاري الدخول");
    setTimeout(() => {
      window.location.href = "./world.html"; // صفحة العالم الرئيسي للمرحلة التالية
    }, 600);
  } catch (err) {
    console.error("Login error:", err);
    showMessage("بيانات الدخول غير صحيحة أو تعذر الاتصال بالخادم", true);
    loginSubmitBtn.disabled = false;
  }
});

// نسيت كلمة المرور
forgotPasswordBtn.addEventListener("click", async () => {
  const email = resolveEmail(usernameInput.value);
  if (!email) {
    showMessage("اكتب اسم المستخدم أو البريد أولاً لإرسال رابط الاستعادة", true);
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);
    showMessage("تم إرسال رابط استعادة كلمة المرور إلى البريد المسجل");
  } catch (err) {
    console.error("Reset error:", err);
    showMessage("تعذر إرسال رابط الاستعادة، تحقق من البريد الإلكتروني", true);
  }
});

// تحويل تلقائي إذا كان المستخدم مسجلاً دخوله مسبقاً
onAuthStateChanged(auth, (user) => {
  if (user && ALLOWED_EMAILS.has((user.email || "").toLowerCase())) {
    // يمكنك تفعيل السطر التالي عند جاهزية صفحة العالم:
    // window.location.href = "./world.html";
  }
});
