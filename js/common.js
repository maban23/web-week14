const THEME_STORAGE_KEY = "theme";
const COUNTER_STORAGE_KEY = "clickCount";

function getSavedTheme() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);

  if (savedTheme === "light" || savedTheme === "dark") {
    return savedTheme;
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;

  const themeButtons = document.querySelectorAll(
    "#theme-toggle, [data-theme-toggle], .theme-toggle"
  );

  themeButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(theme === "dark"));
    button.setAttribute(
      "aria-label",
      theme === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환"
    );
  });
}

function initThemeToggle() {
  applyTheme(getSavedTheme());

  const themeButtons = document.querySelectorAll(
    "#theme-toggle, [data-theme-toggle], .theme-toggle"
  );

  themeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const currentTheme =
        document.documentElement.dataset.theme || getSavedTheme();
      const nextTheme = currentTheme === "dark" ? "light" : "dark";

      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      applyTheme(nextTheme);
    });
  });
}

function initClickCounter() {
  const counterButton = document.querySelector(
    "#counter-button, [data-counter-button], .counter-button"
  );
  const counterDisplay = document.querySelector(
    "#counter, #counter-count, [data-counter], .counter-count"
  );

  if (!counterButton || !counterDisplay) {
    return;
  }

  let count = Number.parseInt(
    localStorage.getItem(COUNTER_STORAGE_KEY) || "0",
    10
  );

  if (!Number.isFinite(count) || count < 0) {
    count = 0;
  }

  counterDisplay.textContent = String(count);

  counterButton.addEventListener("click", () => {
    count += 1;
    localStorage.setItem(COUNTER_STORAGE_KEY, String(count));
    counterDisplay.textContent = String(count);
  });
}

function initGreeting() {
  const greetingButton = document.querySelector(
    "#greeting-button, [data-greeting-button], .greeting-button"
  );
  const greetingText = document.querySelector(
    "#greeting, [data-greeting], .greeting"
  );

  if (!greetingButton || !greetingText) {
    return;
  }

  const greetings = [
    "안녕하세요!",
    "좋은 하루 보내세요!",
    "방문해 주셔서 감사합니다!",
    "오늘도 반가워요!",
  ];
  let greetingIndex = 0;

  greetingButton.addEventListener("click", () => {
    greetingIndex = (greetingIndex + 1) % greetings.length;
    greetingText.textContent = greetings[greetingIndex];
  });
}

function setMenuOpen(menu, menuButton, isOpen) {
  menu.classList.toggle("open", isOpen);
  menu.classList.toggle("is-open", isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));

  const menuLabel = menuButton.querySelector(".menu-label");
  if (menuLabel) {
    menuLabel.textContent = isOpen ? "메뉴 닫기" : "메뉴 열기";
  }
}

function initHamburgerMenu() {
  const menuButton = document.querySelector(
    "#menu-toggle, [data-menu-toggle], .menu-toggle"
  );
  const menu = document.querySelector(
    "#nav-menu, [data-nav-menu], .nav-menu"
  );

  if (!menuButton || !menu) {
    return;
  }

  setMenuOpen(menu, menuButton, false);

  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    setMenuOpen(menu, menuButton, !isOpen);
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      if (window.matchMedia("(max-width: 375px)").matches) {
        setMenuOpen(menu, menuButton, false);
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setMenuOpen(menu, menuButton, false);
      menuButton.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (!window.matchMedia("(max-width: 375px)").matches) {
      setMenuOpen(menu, menuButton, false);
    }
  });
}

function initCommonFeatures() {
  initThemeToggle();
  initClickCounter();
  initGreeting();
  initHamburgerMenu();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initCommonFeatures);
} else {
  initCommonFeatures();
}