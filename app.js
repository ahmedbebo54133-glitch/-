
import {
  auth,
  db,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
  doc,
  setDoc,
  serverTimestamp
} from "./firebase.js";

/* =====================================
   Authorized Players
===================================== */

const ACCOUNTS = {
  "mpfj24gf7EUP5QrUsDRRJDFiog82": {
    username: "mohamed",
    displayName: "محمد",
    welcomeMessage: "مرحباً بك يا محمد ❤️",
    characterId: "mohamed"
  },

  "j3ijDfslxngAtFFLAmJHE9QqLNJ3": {
    username: "rahma",
    displayName: "رحمه",
    welcomeMessage: "مرحباً بكِ يا رحمه ❤️",
    characterId: "rahma"
  }
};

/* =====================================
   Elements
===================================== */

const loginForm = document.getElementById("loginForm");
const usernameInput = document.getElementById("usernameInput");
const passwordInput = document.getElementById("passwordInput");
const loginSubmitBtn = document.getElementById("loginSubmitBtn");
const togglePasswordBtn = document.getElementById("togglePasswordBtn");
const forgotPasswordBtn = document.getElementById("forgotPasswordBtn");

const musicToggleBtn = document.getElementById("musicToggleBtn");
const settingsBtn = document.getElementById("settingsBtn");
const settingsModal = document.getElementById("settingsModal");
const closeSettingsBtn = document.getElementById("closeSettingsBtn");
const fullscreenBtn = document.getElementById("fullscreenBtn");

const rotateButton = document.getElementById("rotateButton");
const statusToast = document.getElementById("statusToast");
const introMusic = document.getElementById("introMusic");

const welcomeScreen = document.getElementById("welcomeScreen");
const welcomeName = document.getElementById("welcomeName");

/* =====================================
   Notifications
===================================== */

let toastTimer;

function showMessage(message, error = false) {
  statusToast.textContent = message;

  statusToast.className = error
    ? "status-toast show error"
    : "status-toast show";

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    statusToast.className = "status-toast";
  }, 4000);
}

/* =====================================
   Welcome Screen
===================================== */

function showWelcome(account) {
  welcomeName.textContent = account.welcomeMessage;

  welcomeScreen.classList.add("show");
  welcomeScreen.setAttribute("aria-hidden", "false");
}

/* =====================================
   Save Player Profile
===================================== */

async function savePlayerProfile(user, account) {
  const profileRef = doc(db, "users", user.uid);

  await setDoc(
    profileRef,
    {
      uid: user.uid,
      email: user.email,
      username: account.username,
      displayName: account.displayName,
      characterId: account.characterId,
      lastLoginAt: serverTimestamp()
    },
    { merge: true }
  );
}

/* =====================================
   Fullscreen
===================================== */

async function enterFullscreen() {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    }
  } catch (error) {
    console.log("Fullscreen:", error.message);
  }

  try {
    if (screen.orientation?.lock) {
      await screen.orientation.lock("landscape");
    }
  } catch (error) {
    console.log("Orientation:", error.message);
  }
}

rotateButton.addEventListener("click", enterFullscreen);
fullscreenBtn.addEventListener("click", enterFullscreen);

/* =====================================
   Password Visibility
===================================== */

togglePasswordBtn.addEventListener("click", () => {
  const isPassword = passwordInput.type === "password";

  passwordInput.type = isPassword ? "text" : "password";

  togglePasswordBtn.setAttribute(
    "aria-label",
    isPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"
  );
});

/* =====================================
   Music
===================================== */

introMusic.volume = 0.35;

musicToggleBtn.addEventListener("click", async () => {
  try {
    if (introMusic.paused) {
      await introMusic.play();
      showMessage("تم تشغيل الموسيقى 🎵");
    } else {
      introMusic.pause();
      showMessage("تم إيقاف الموسيقى");
    }
  } catch (error) {
    showMessage("تعذر تشغيل الموسيقى", true);
  }
});

/* =====================================
   Settings
===================================== */

settingsBtn.addEventListener("click", () => {
  settingsModal.classList.add("open");
});

closeSettingsBtn.addEventListener("click", () => {
  settingsModal.classList.remove("open");
});

settingsModal.addEventListener("click", event => {
  if (event.target === settingsModal) {
    settingsModal.classList.remove("open");
  }
});

/* =====================================
   Login
===================================== */

let loginInProgress = false;

loginForm.addEventListener("submit", async event => {
  event.preventDefault();

  if (loginInProgress) return;

  const email = usernameInput.value.trim();
  const password = passwordInput.value;

  if (!email) {
    showMessage("اكتب البريد الإلكتروني", true);
    usernameInput.focus();
    return;
  }

  if (!password) {
    showMessage("اكتب كلمة المرور", true);
    passwordInput.focus();
    return;
  }

  loginInProgress = true;
  loginSubmitBtn.disabled = true;

  showMessage("جاري فتح بوابة عالمكما...");

  try {
    // تسجيل الدخول بالبريد الإلكتروني الحقيقي
    const result = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    const user = result.user;

    // تحديد الشخصية باستخدام UID
    const account = ACCOUNTS[user.uid];

    // رفض الحسابات غير المعتمدة
    if (!account) {
      await signOut(auth);
      throw new Error("UNAUTHORIZED");
    }

    // حفظ بيانات اللاعب في Firestore
    try {
      await savePlayerProfile(user, account);
    } catch (databaseError) {
      console.error("Firestore profile error:", databaseError);
    }

    // حفظ هوية اللاعب في الجلسة
    sessionStorage.setItem(
      "twoworlds_character",
      account.characterId
    );

    sessionStorage.setItem(
      "twoworlds_username",
      account.username
    );

    // عرض رسالة الترحيب
    showWelcome(account);

    // الانتقال إلى العالم
    setTimeout(() => {
      window.location.href = "./world.html";
    }, 1800);

  } catch (error) {
    console.error("Login error:", error);

    if (error.message === "UNAUTHORIZED") {
      showMessage("هذا الحساب غير مسموح له بدخول العالم", true);

    } else if (
      error.code === "auth/invalid-credential" ||
      error.code === "auth/wrong-password" ||
      error.code === "auth/user-not-found" ||
      error.code === "auth/invalid-email"
    ) {
      showMessage("البريد الإلكتروني أو كلمة المرور غير صحيحة", true);

    } else if (error.code === "auth/too-many-requests") {
      showMessage("محاولات كثيرة، حاول مرة أخرى لاحقاً", true);

    } else if (error.code === "auth/network-request-failed") {
      showMessage("تحقق من اتصال الإنترنت", true);

    } else {
      showMessage("حدث خطأ أثناء تسجيل الدخول، حاول مرة أخرى", true);
    }

    loginInProgress = false;
    loginSubmitBtn.disabled = false;
  }
});

/* =====================================
   Password Recovery
===================================== */

forgotPasswordBtn.addEventListener("click", async () => {
  const email = usernameInput.value.trim();

  if (!email) {
    showMessage("اكتب بريدك الإلكتروني أولاً", true);
    usernameInput.focus();
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);

    showMessage("تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك");

  } catch (error) {
    console.error("Password recovery error:", error);

    if (error.code === "auth/invalid-email") {
      showMessage("صيغة البريد الإلكتروني غير صحيحة", true);

    } else if (error.code === "auth/user-not-found") {
      showMessage("لا يوجد حساب مرتبط بهذا البريد", true);

    } else {
      showMessage("تعذر إرسال رابط استعادة كلمة المرور", true);
    }
  }
});

/* =====================================
   Auth Protection
===================================== */

onAuthStateChanged(auth, async user => {
  if (!user) return;

  // التأكد من أن الحساب ضمن الحسابين المعتمدين
  if (!ACCOUNTS[user.uid]) {
    try {
      await signOut(auth);

      sessionStorage.removeItem("twoworlds_character");
      sessionStorage.removeItem("twoworlds_username");

    } catch (error) {
      console.error("Unauthorized signout error:", error);
    }
  }
});

/* =====================================
   Initial Setup
===================================== */

console.log("TWO WORLDS initialized");
console.log("Firebase authentication initialized");
