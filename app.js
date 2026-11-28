
import { initializeApp } from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut
} from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  getFirestore,
  doc,
  setDoc,
  serverTimestamp
} from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

/* =====================================
   Firebase Configuration
===================================== */

const firebaseConfig = {
  apiKey: "AIzaSyB4ORiqSQjr-ycX6kG_iUxHZjJjlv2Dn40",
  authDomain: "two-worl.firebaseapp.com",
  projectId: "two-worl",
  storageBucket: "two-worl.firebasestorage.app",
  messagingSenderId: "1068244917228",
  appId: "1:1068244917228:web:4dd14da5b8beb5a59a7ec9",
  measurementId: "G-BPGQ6B7BGF"
};

/* =====================================
   Initialize Firebase
===================================== */

const firebaseApp = initializeApp(firebaseConfig);

const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);

/* =====================================
   Accounts
===================================== */

const ACCOUNTS = {
  mohamed: {
    username: "mohamed",
    email: "mohamed@twoworlds.local",
    displayName: "محمد",
    characterId: "mohamed"
  },

  rahma: {
    username: "rahma",
    email: "rahma@twoworlds.local",
    displayName: "رحمه",
    characterId: "rahma"
  }
};

const ALLOWED_EMAILS = [
  ACCOUNTS.mohamed.email,
  ACCOUNTS.rahma.email
];

/* =====================================
   Elements
===================================== */

const loginForm =
  document.getElementById("loginForm");

const usernameInput =
  document.getElementById("usernameInput");

const passwordInput =
  document.getElementById("passwordInput");

const loginSubmitBtn =
  document.getElementById("loginSubmitBtn");

const togglePasswordBtn =
  document.getElementById("togglePasswordBtn");

const forgotPasswordBtn =
  document.getElementById("forgotPasswordBtn");

const musicToggleBtn =
  document.getElementById("musicToggleBtn");

const settingsBtn =
  document.getElementById("settingsBtn");

const settingsModal =
  document.getElementById("settingsModal");

const closeSettingsBtn =
  document.getElementById("closeSettingsBtn");

const fullscreenBtn =
  document.getElementById("fullscreenBtn");

const rotateButton =
  document.getElementById("rotateButton");

const rotateHint =
  document.getElementById("rotateHint");

const statusToast =
  document.getElementById("statusToast");

const introMusic =
  document.getElementById("introMusic");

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
   Resolve username
===================================== */

function resolveAccount(value) {
  const username = value
    .trim()
    .toLowerCase();

  if (username === "mohamed" || username === "محمد") {
    return ACCOUNTS.mohamed;
  }

  if (
    username === "rahma" ||
    username === "رحمة" ||
    username === "رحمه"
  ) {
    return ACCOUNTS.rahma;
  }

  // يسمح بإدخال البريد مباشرة
  if (username.includes("@")) {
    const found = Object.values(ACCOUNTS)
      .find(account => account.email === username);

    return found || null;
  }

  return null;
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

rotateButton.addEventListener(
  "click",
  enterFullscreen
);

fullscreenBtn.addEventListener(
  "click",
  enterFullscreen
);

/* =====================================
   Password visibility
===================================== */

togglePasswordBtn.addEventListener("click", () => {
  const isPassword =
    passwordInput.type === "password";

  passwordInput.type = isPassword
    ? "text"
    : "password";
});

/* =====================================
   Music
===================================== */

introMusic.volume = 0.35;

musicToggleBtn.addEventListener(
  "click",
  async () => {
    try {
      if (introMusic.paused) {
        await introMusic.play();

        showMessage("تم تشغيل الموسيقى 🎵");
      } else {
        introMusic.pause();

        showMessage("تم إيقاف الموسيقى");
      }
    } catch (error) {
      showMessage(
        "تعذر تشغيل الموسيقى",
        true
      );
    }
  }
);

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
   Firestore Profile
===================================== */

async function savePlayerProfile(user, account) {
  const profileRef = doc(
    db,
    "users",
    user.uid
  );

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
    {
      merge: true
    }
  );
}

/* =====================================
   Login
===================================== */

let loginInProgress = false;

loginForm.addEventListener(
  "submit",
  async event => {
    event.preventDefault();

    if (loginInProgress) return;

    const account = resolveAccount(
      usernameInput.value
    );

    const password = passwordInput.value;

    if (!account) {
      showMessage(
        "اسم المستخدم غير صحيح",
        true
      );

      usernameInput.focus();
      return;
    }

    if (!password) {
      showMessage(
        "اكتب كلمة المرور",
        true
      );

      passwordInput.focus();
      return;
    }

    loginInProgress = true;
    loginSubmitBtn.disabled = true;

    showMessage("جاري دخول عالمكما...");

    try {
      const result =
        await signInWithEmailAndPassword(
          auth,
          account.email,
          password
        );

      const user = result.user;

      // حماية الحسابين
      if (
        !ALLOWED_EMAILS.includes(
          user.email.toLowerCase()
        )
      ) {
        await signOut(auth);

        throw new Error("UNAUTHORIZED");
      }

      // حفظ معلومات اللاعب في Firestore
      try {
        await savePlayerProfile(
          user,
          account
        );
      } catch (databaseError) {
        console.error(
          "Firestore profile error:",
          databaseError
        );
      }

      // حفظ هوية الشخصية للجلسة
      sessionStorage.setItem(
        "twoworlds_character",
        account.characterId
      );

      sessionStorage.setItem(
        "twoworlds_username",
        account.username
      );

      showMessage(
        `أهلاً ${account.displayName} ❤️`
      );

      setTimeout(() => {
        window.location.href = "./world.html";
      }, 1000);

    } catch (error) {
      console.error(error);

      if (error.message === "UNAUTHORIZED") {
        showMessage(
          "هذا الحساب غير مسموح له بالدخول",
          true
        );
      } else {
        showMessage(
          "اسم المستخدم أو كلمة المرور غير صحيحة",
          true
        );
      }

      loginInProgress = false;
      loginSubmitBtn.disabled = false;
    }
  }
);

/* =====================================
   Password Recovery
===================================== */

forgotPasswordBtn.addEventListener(
  "click",
  async () => {
    const account = resolveAccount(
      usernameInput.value
    );

    if (!account) {
      showMessage(
        "اكتب اسم المستخدم أولاً",
        true
      );

      return;
    }

    try {
      await sendPasswordResetEmail(
        auth,
        account.email
      );

      showMessage(
        "تم إرسال رابط إعادة تعيين كلمة المرور"
      );

    } catch (error) {
      console.error(error);

      showMessage(
        "تعذر إرسال رابط استعادة كلمة المرور",
        true
      );
    }
  }
);

/* =====================================
   Logout unauthorized accounts
===================================== */

auth.onAuthStateChanged(async user => {
  if (!user) return;

  const email =
    (user.email || "").toLowerCase();

  if (!ALLOWED_EMAILS.includes(email)) {
    await signOut(auth);
  }
});

/* =====================================
   Initial Setup
===================================== */

console.log("TWO WORLDS initialized");
console.log("Firebase connected");
