const GUESTBOOK_FORM_ID = "guestbook-form";
const GUESTBOOK_LIST_ID = "guestbook-list";
const GUEST_NUMBER_FIELD = "id";

let apiUrl = "";
let apiKey = "";
let editingEntry = null;

function getElements() {
  return {
    form: document.getElementById(GUESTBOOK_FORM_ID),
    list: document.getElementById(GUESTBOOK_LIST_ID),
    nameInput: document.getElementById("guest-name"),
    messageInput: document.getElementById("guest-message"),
    submitButton: document.getElementById("submit-button"),
    cancelButton: document.getElementById("cancel-edit-button"),
  };
}

function showStatus(message, type = "info") {
  const elements = getElements();
  if (!elements.list) {
    return;
  }

  let status = document.getElementById("guestbook-status");
  if (!status) {
    status = document.createElement("p");
    status.id = "guestbook-status";
    status.setAttribute("role", "status");
    elements.list.prepend(status);
  }

  status.className =
    type === "error"
      ? "error-state"
      : type === "success"
        ? "empty-state"
        : "loading-state";
  status.textContent = message;
}

function showError(error) {
  const message =
    error instanceof Error ? error.message : "알 수 없는 오류가 발생했습니다.";
  console.error("[Guestbook]", error);
  showStatus(`오류: ${message}`, "error");
}

async function loadConfig() {
  let response;

  try {
    response = await fetch("./config.json", {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
  } catch (error) {
    throw new Error(
      "config.json을 불러오지 못했습니다. 웹 서버를 실행하고 파일 위치를 확인해 주세요."
    );
  }

  const contentType = response.headers.get("Content-Type") || "";

  if (!response.ok) {
    throw new Error(
      `config.json이 없습니다. config.example.json을 복사해 config.json을 만든 뒤 실제 apiUrl과 apiKey를 입력하세요. (HTTP ${response.status})`
    );
  }

  if (!contentType.toLowerCase().includes("application/json")) {
    throw new Error(
      "config.json이 없습니다. config.example.json을 복사해 config.json을 만든 뒤 실제 설정을 입력하세요."
    );
  }

  let config;
  try {
    config = await response.json();
  } catch (error) {
    throw new Error(
      "config.json이 올바른 JSON 형식이 아니거나 웹 서버가 HTML을 반환했습니다."
    );
  }

  apiUrl = String(config.apiUrl || "").trim();
  apiKey = String(config.apiKey || "").trim();

  if (!apiUrl) {
    throw new Error("config.json에 apiUrl이 설정되어 있지 않습니다.");
  }

  if (/api\.example\.com/i.test(apiUrl)) {
    throw new Error(
      "config.json의 apiUrl은 예시 주소입니다. 실제 방명록 API 주소를 입력해야 합니다."
    );
  }

  if (
    /^(https?:\/\/)?[^/]+\.(html?|php)(?:[/?#]|$)/i.test(apiUrl) ||
    /^\/?(index|guestbook|about)\.html(?:[/?#]|$)/i.test(apiUrl)
  ) {
    throw new Error(
      "config.json의 apiUrl은 HTML 페이지 주소가 아니라 방명록 API 주소여야 합니다."
    );
  }
}

function getRequestHeaders(includeBody = false) {
  const headers = {
    Accept: "application/json",
  };

  if (apiKey) {
    headers["X-API-Key"] = apiKey;
  }

  if (includeBody) {
    headers["Content-Type"] = "application/json";
  }

  return headers;
}

function getEntryId(entry) {
  if (!entry || typeof entry !== "object") {
    return null;
  }

  return (
    entry[GUEST_NUMBER_FIELD] ??
    entry.entryId ??
    entry.entry_id ??
    entry.number ??
    null
  );
}

function normalizeEntries(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (payload && Array.isArray(payload.entries)) {
    return payload.entries;
  }

  if (payload && Array.isArray(payload.data)) {
    return payload.data;
  }

  if (payload && typeof payload === "object") {
    return [payload];
  }

  return [];
}

function buildEntryUrl(entryId) {
  const baseUrl = apiUrl.replace(/\/+$/, "");
  return entryId === null || entryId === undefined
    ? baseUrl
    : `${baseUrl}/${encodeURIComponent(String(entryId))}`;
}

async function parseResponse(response) {
  const text = await response.text();
  if (!text) {
    return null;
  }

  const trimmedText = text.replace(/^\uFEFF/, "").trim();
  if (!trimmedText) {
    return null;
  }

  try {
    return JSON.parse(trimmedText);
  } catch {
    const contentType =
      response.headers.get("Content-Type") || "Content-Type 없음";
    const preview = trimmedText.slice(0, 160).replace(/\s+/g, " ");
    const isHtml =
      /^<!doctype html/i.test(trimmedText) ||
      /^<html(?:\s|>)/i.test(trimmedText);

    if (isHtml) {
      throw new Error(
        `API 주소가 잘못되었거나 서버가 HTML을 반환했습니다. config.json의 apiUrl을 확인하세요. (요청 주소: ${response.url || "알 수 없음"}, HTTP ${response.status})`
      );
    }

    throw new Error(
      `서버 응답이 올바른 JSON 형식이 아닙니다. (HTTP ${response.status}, ${contentType}, 본문: ${preview})`
    );
  }
}

async function request(method, url, body = null) {
  const response = await fetch(url, {
    method,
    headers: getRequestHeaders(body !== null),
    body: body === null ? undefined : JSON.stringify(body),
  });

  const payload = await parseResponse(response);

  if (!response.ok) {
    const detail =
      payload && typeof payload === "object"
        ? payload.message || payload.error || JSON.stringify(payload)
        : payload;
    throw new Error(
      detail
        ? `${detail} (HTTP ${response.status})`
        : `요청 실패 (HTTP ${response.status})`
    );
  }

  return payload;
}

async function verifyDeletedEntry(entryId) {
  const response = await fetch(buildEntryUrl(entryId), {
    method: "GET",
    headers: getRequestHeaders(),
  });

  if (response.status === 404 || response.status === 204) {
    return [];
  }

  const payload = await parseResponse(response);

  if (!response.ok) {
    throw new Error(`삭제 후 재조회 실패 (HTTP ${response.status})`);
  }

  return normalizeEntries(payload);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderEntries(entries) {
  const elements = getElements();
  if (!elements.list) {
    return;
  }

  const status = document.getElementById("guestbook-status");
  elements.list.replaceChildren();
  if (status) {
    elements.list.append(status);
  }

  if (!entries.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "아직 등록된 방명록 글이 없습니다.";
    elements.list.append(empty);
    return;
  }

  entries.forEach((entry) => {
    const entryId = getEntryId(entry);
    const name =
      entry.name ?? entry.author ?? entry.writer ?? "이름 없음";
    const message =
      entry.message ?? entry.content ?? entry.text ?? "";
    const createdAt =
      entry.createdAt ?? entry.created_at ?? entry.date ?? "";

    const article = document.createElement("article");
    article.className = "guestbook-item";
    article.dataset.entryId = entryId === null ? "" : String(entryId);

    const header = document.createElement("header");
    const title = document.createElement("h3");
    title.textContent = `${name}${entryId !== null ? ` · 글 번호 ${entryId}` : ""}`;

    const time = document.createElement("time");
    time.textContent = createdAt
      ? new Date(createdAt).toLocaleString("ko-KR")
      : "";

    header.append(title);
    if (createdAt) {
      header.append(time);
    }

    const content = document.createElement("p");
    content.textContent = message;

    const actions = document.createElement("div");
    actions.className = "guestbook-actions";

    if (entryId !== null) {
      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.className = "button button-secondary";
      editButton.textContent = "수정";
      editButton.addEventListener("click", () => startEditing(entry));

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "button";
      deleteButton.textContent = "삭제";
      deleteButton.addEventListener("click", () => deleteEntry(entryId));

      actions.append(editButton, deleteButton);
    }

    article.append(header, content, actions);
    elements.list.append(article);
  });
}

async function loadEntries() {
  const payload = await request("GET", buildEntryUrl());
  const entries = normalizeEntries(payload);
  renderEntries(entries);
  return entries;
}

async function saveEntry(event) {
  event.preventDefault();

  const elements = getElements();
  const name = elements.nameInput.value.trim();
  const message = elements.messageInput.value.trim();

  if (!name || !message) {
    showStatus("이름과 내용을 모두 입력해 주세요.", "error");
    return;
  }

  try {
    if (editingEntry) {
      const entryId = getEntryId(editingEntry);

      if (entryId === null) {
        throw new Error("수정할 글 번호를 찾을 수 없습니다.");
      }

      await request("PUT", buildEntryUrl(entryId), { name, message });
      showStatus(`수정 확인 · 글 번호 ${entryId}`, "success");
    } else {
      await request("POST", buildEntryUrl(), { name, message });
      showStatus("방명록 글이 저장되었습니다.", "success");
    }

    resetForm();
    await loadEntries();
  } catch (error) {
    showError(error);
  }
}

function startEditing(entry) {
  const elements = getElements();
  const entryId = getEntryId(entry);

  editingEntry = entry;
  elements.nameInput.value =
    entry.name ?? entry.author ?? entry.writer ?? "";
  elements.messageInput.value =
    entry.message ?? entry.content ?? entry.text ?? "";
  elements.submitButton.textContent = "수정 저장";
  elements.cancelButton.hidden = false;
  elements.nameInput.focus();

  showStatus(
    entryId === null ? "수정할 글을 선택했습니다." : `글 번호 ${entryId} 수정 중`,
    "info"
  );
}

function resetForm() {
  const elements = getElements();
  editingEntry = null;
  elements.form.reset();
  elements.submitButton.textContent = "방명록 작성";
  elements.cancelButton.hidden = true;
}

async function deleteEntry(entryId) {
  if (!window.confirm(`글 번호 ${entryId}을(를) 삭제할까요?`)) {
    return;
  }

  try {
    await request("DELETE", buildEntryUrl(entryId));
    const entriesAfterDelete = await verifyDeletedEntry(entryId);

    const deletedEntryStillExists = entriesAfterDelete.some(
      (entry) => String(getEntryId(entry)) === String(entryId)
    );

    if (entriesAfterDelete.length === 0) {
      showStatus(
        `삭제 확인 · 글 번호 ${entryId} — 재조회 결과 []`,
        "success"
      );
    } else if (!deletedEntryStillExists) {
      showStatus(
        `삭제 확인 · 글 번호 ${entryId} — 해당 번호 조회 결과 없음`,
        "success"
      );
    } else {
      showStatus(
        `삭제 확인 · 글 번호 ${entryId} — 삭제 후 해당 글이 아직 조회됩니다.`,
        "error"
      );
    }

    resetForm();
    await loadEntries();
  } catch (error) {
    showError(error);
  }
}

async function initGuestbook() {
  const elements = getElements();
  if (!elements.form || !elements.list) {
    return;
  }

  elements.form.addEventListener("submit", saveEntry);
  elements.cancelButton.addEventListener("click", () => {
    resetForm();
    showStatus("수정이 취소되었습니다.", "info");
  });

  try {
    await loadConfig();
    await loadEntries();
  } catch (error) {
    showError(error);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initGuestbook);
} else {
  initGuestbook();
}