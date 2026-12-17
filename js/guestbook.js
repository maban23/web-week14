const STORAGE_KEY = "guestbookEntries";
const NEXT_ID_KEY = "guestbookNextId";

function getEntries() {
  try {
    const entries = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(entries) ? entries : [];
  } catch (error) {
    console.error("[Guestbook] 저장 목록을 읽는 중 오류:", error);
    return [];
  }
}

function saveEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function getNextId() {
  const savedId = Number.parseInt(localStorage.getItem(NEXT_ID_KEY) || "1", 10);
  return Number.isFinite(savedId) && savedId > 0 ? savedId : 1;
}

function renderEntries(entries) {
  const list = document.getElementById("guestbook-list");
  if (!list) {
    return;
  }

  list.replaceChildren();

  if (!entries.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "아직 남긴 글이 없습니다.";
    list.append(empty);
    return;
  }

  entries.forEach((entry) => {
    const article = document.createElement("article");
    article.className = "guestbook-item";

    const header = document.createElement("header");
    const title = document.createElement("h3");
    title.textContent = `글 번호 ${entry.id} · ${entry.name}`;

    const time = document.createElement("time");
    time.textContent = entry.createdAt;

    const content = document.createElement("p");
    content.textContent = entry.message;

    const actions = document.createElement("div");
    actions.className = "guestbook-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "button button-secondary";
    editButton.textContent = "수정";
    editButton.addEventListener("click", () => startEditingEntry(entry));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "button";
    deleteButton.textContent = "삭제";
    deleteButton.addEventListener("click", () => deleteEntry(entry.id));

    actions.append(editButton, deleteButton);

    header.append(title, time);
    article.append(header, content, actions);
    list.append(article);
  });
}

function startEditingEntry(entry) {
  const form = document.getElementById("guestbook-form");
  const nameInput = document.getElementById("guest-name");
  const messageInput = document.getElementById("guest-message");
  const cancelButton = document.getElementById("cancel-edit-button");
  const submitButton = document.getElementById("submit-button");

  if (!form || !nameInput || !messageInput) {
    return;
  }

  form.dataset.editingId = String(entry.id);
  nameInput.value = entry.name;
  messageInput.value = entry.message;
  submitButton.textContent = "수정 저장";
  cancelButton.hidden = false;
  showStatus(`글 번호 ${entry.id} 수정 중`);
  nameInput.focus();
}

function resetEditMode() {
  const form = document.getElementById("guestbook-form");
  const cancelButton = document.getElementById("cancel-edit-button");
  const submitButton = document.getElementById("submit-button");

  if (!form) {
    return;
  }

  delete form.dataset.editingId;
  form.reset();
  cancelButton.hidden = true;
  submitButton.textContent = "방명록 남기기";
}

function deleteEntry(entryId) {
  if (!window.confirm(`글 번호 ${entryId}을(를) 삭제할까요?`)) {
    return;
  }

  const updatedEntries = getEntries().filter((entry) => entry.id !== entryId);
  saveEntries(updatedEntries);

  const form = document.getElementById("guestbook-form");
  if (form && form.dataset.editingId === String(entryId)) {
    resetEditMode();
  }

  renderEntries(updatedEntries);
  showStatus(`삭제 확인 · 글 번호 ${entryId}`);
}

function showStatus(message) {
  const list = document.getElementById("guestbook-list");
  if (!list) {
    return;
  }

  let status = document.getElementById("guestbook-status");
  if (!status) {
    status = document.createElement("p");
    status.id = "guestbook-status";
    status.setAttribute("role", "status");
    list.prepend(status);
  }

  status.className = "empty-state";
  status.textContent = message;
}

function initGuestbook() {
  const form = document.getElementById("guestbook-form");
  const nameInput = document.getElementById("guest-name");
  const messageInput = document.getElementById("guest-message");
  const cancelButton = document.getElementById("cancel-edit-button");
  const submitButton = document.getElementById("submit-button");

  if (!form || !nameInput || !messageInput) {
    return;
  }

  cancelButton.hidden = true;
  submitButton.textContent = "방명록 남기기";

  const entries = getEntries();
  renderEntries(entries);

  cancelButton.addEventListener("click", () => {
    resetEditMode();
    showStatus("수정이 취소되었습니다.");
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = nameInput.value.trim();
    const message = messageInput.value.trim();

    if (!name || !message) {
      showStatus("이름과 내용을 모두 입력해 주세요.");
      return;
    }

    const editingId = Number.parseInt(form.dataset.editingId || "", 10);

    if (Number.isFinite(editingId)) {
      const updatedEntries = getEntries().map((entry) =>
        entry.id === editingId
          ? {
              ...entry,
              name,
              message,
              createdAt: `수정됨 · ${new Date().toLocaleString("ko-KR")}`,
            }
          : entry
      );

      saveEntries(updatedEntries);
      resetEditMode();
      renderEntries(updatedEntries);
      showStatus(`수정 확인 · 글 번호 ${editingId}`);
      return;
    }

    const nextId = getNextId();
    const entry = {
      id: nextId,
      name,
      message,
      createdAt: new Date().toLocaleString("ko-KR"),
    };

    const updatedEntries = [entry, ...getEntries()];
    saveEntries(updatedEntries);
    localStorage.setItem(NEXT_ID_KEY, String(nextId + 1));

    form.reset();
    renderEntries(updatedEntries);
    showStatus(`글 저장 완료 · 글 번호 ${nextId}`);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initGuestbook);
} else {
  initGuestbook();
}