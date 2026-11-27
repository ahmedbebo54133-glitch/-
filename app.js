
const homeScreen = document.getElementById("home-screen");
const worldScreen = document.getElementById("world-screen");
const toast = document.getElementById("toast");

let selectedCharacter = "mohamed";

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2200);
}

// تشغيل ملء الشاشة
async function enterGameMode() {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    }

    if (screen.orientation?.lock) {
      await screen.orientation.lock("landscape");
    }

    showToast("تم تفعيل وضع اللعب 🎮");
  } catch (error) {
    showToast("المتصفح لا يسمح بملء الشاشة من هنا");
  }
}

// إنشاء زر وضع اللعب
function setupFullscreenButton() {
  if (document.getElementById("fullscreen-game")) return;

  const button = document.createElement("button");
  button.id = "fullscreen-game";
  button.textContent = "⛶";
  button.title = "ملء الشاشة";

  button.style.cssText = `
    position: fixed;
    z-index: 10000;
    top: 12px;
    left: 12px;
    width: 45px;
    height: 45px;
    border-radius: 50%;
    border: 1px solid #e8c47d;
    background: rgba(16,24,44,.85);
    color: white;
    font-size: 25px;
    cursor: pointer;
  `;

  button.addEventListener("click", enterGameMode);
  document.body.appendChild(button);
}

// طبقة طلب تدوير الشاشة
function setupLandscapeMode() {
  const overlay = document.createElement("div");

  overlay.id = "rotate-screen";
  overlay.innerHTML = `
    <div class="rotate-card">
      <div class="rotate-icon">📱</div>
      <h2>اقلب هاتفك بالعرض</h2>
      <p>عالم TWO WORLDS ينتظرك</p>
      <button id="rotate-continue">متابعة</button>
    </div>
  `;

  document.body.appendChild(overlay);

  const style = document.createElement("style");

  style.textContent = `
    #rotate-screen {
      display: none;
      position: fixed;
      inset: 0;
      z-index: 99999;
      background: #10182c;
      color: white;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 25px;
      direction: rtl;
    }

    .rotate-card { max-width: 340px; }
    .rotate-icon {
      font-size: 65px;
      transform: rotate(90deg);
      margin-bottom: 30px;
    }

    .rotate-card h2 {
      color: #e8c47d;
      margin-bottom: 14px;
    }

    .rotate-card p {
      line-height: 1.8;
      color: #d7deef;
    }

    #rotate-continue {
      margin-top: 25px;
      padding: 13px 30px;
      border-radius: 25px;
      border: 1px solid #e8c47d;
      color: white;
      background: #293d60;
      font-size: 16px;
    }

    @media (orientation: portrait) {
      #rotate-screen { display: flex; }
    }
  `;

  document.head.appendChild(style);

  document.getElementById("rotate-continue")
    .addEventListener("click", async () => {
      await enterGameMode();
    });
}

function selectCharacter(character) {
  selectedCharacter = character;

  document.querySelectorAll(".character").forEach(card => {
    card.classList.toggle(
      "selected",
      card.dataset.character === character
    );
  });

  showToast(
    character === "mohamed"
      ? "تم اختيار محمد ✨"
      : "تم اختيار رحمة 💗"
  );
}

function openWorld(title, description) {
  enterGameMode();

  document.getElementById("world-title").textContent = title;
  document.getElementById("world-description").textContent = description;

  homeScreen.classList.add("hidden");
  worldScreen.classList.remove("hidden");
}

document.querySelectorAll(".hotspot").forEach(button => {
  button.addEventListener("click", () => {
    const character = button.dataset.character;
    const action = button.dataset.action;

    if (character) {
      selectCharacter(character);
      return;
    }

    switch (action) {
      case "start":
        openWorld(
          "الجزيرة الرئيسية",
          "مرحبًا بكما في عالمكما... هنا تبدأ حكايتكما."
        );
        break;

      case "chapter":
        showToast("الفصل الأول: الجزيرة الرئيسية");
        break;

      case "settings":
        showToast("الإعدادات هتكون متاحة قريبًا");
        break;

      case "library":
        openWorld("المكتبة", "أسرار وكتب وألغاز تنتظر اكتشافكما.");
        break;

      case "home":
        openWorld("منزلنا", "هنا سنبني بيتنا ونصمم عالمنا معًا.");
        break;

      case "achievements":
        openWorld("الإنجازات", "كل خطوة جديدة تصنع ذكرى جديدة.");
        break;

      case "shared":
        openWorld("العالم المشترك", "عالم واحد يجمع مغامرتينا.");
        break;
    }
  });
});

document.getElementById("back-home").addEventListener("click", () => {
  worldScreen.classList.add("hidden");
  homeScreen.classList.remove("hidden");
});

document.addEventListener("DOMContentLoaded", () => {
  setupLandscapeMode();
  setupFullscreenButton();
});
