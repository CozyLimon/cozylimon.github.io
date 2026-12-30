import { firebaseConfig } from "./firebase-config.js";

const byId = id => document.getElementById(id);
const trigger = byId("account-open");
const dialog = byId("account");
const title = byId("account-title");
const form = byId("profile");
const { nickname, avatar } = form.elements;
const status = byId("account-status");
const logout = byId("account-logout");
const retry = byId("account-retry");
let client, uid, revision = 0;

function show() {
  if (!dialog.open) dialog.showModal();
}

function updateButton() {
  const icon = avatar.value ? avatar.selectedOptions[0].textContent.split(" ")[0] + " " : "";
  trigger.textContent = uid ? icon + "Мой аккаунт" : "Войти через Google";
}

async function loadProfile() {
  const current = ++revision;
  retry.hidden = true;
  status.textContent = "Загружаем профиль…";
  try {
    const data = await client.readProfile(uid);
    if (revision !== current) return;
    nickname.value = data?.nickname ?? "";
    avatar.value = data?.avatar ?? "";
    updateButton();
    form.hidden = false;
    status.textContent = "";
    if (!data) {
      title.textContent = "Выберите никнейм";
      show();
      nickname.focus();
    }
  } catch {
    if (revision !== current) return;
    status.textContent = "Не удалось загрузить профиль. Попробуйте ещё раз.";
    retry.hidden = false;
  }
}

function saving(value) {
  nickname.disabled = avatar.disabled = byId("profile-save").disabled = value;
}

function sessionChanged(id) {
  ++revision;
  uid = id;
  form.reset();
  form.hidden = retry.hidden = true;
  logout.hidden = !uid;
  trigger.hidden = trigger.disabled = false;
  saving(false);
  title.textContent = "Мой аккаунт";
  status.textContent = "";
  updateButton();
  if (uid) loadProfile();
  else dialog.close();
}

async function start() {
  trigger.disabled = true;
  try {
    client = await import("./firebase-client.js");
    client.observe(sessionChanged);
  } catch {
    trigger.hidden = trigger.disabled = false;
    trigger.onclick = () => {
      title.textContent = "Вход через Google";
      status.textContent = "Сервис входа недоступен. Обновите страницу позже.";
      show();
    };
  }
}

trigger.onclick = async () => {
  if (uid) return show();
  trigger.disabled = true;
  try {
    await client.login();
  } catch (error) {
    trigger.disabled = false;
    if (uid || error.code === "auth/popup-closed-by-user") return;
    title.textContent = "Вход через Google";
    status.textContent = error.code === "auth/popup-blocked"
      ? "Разрешите всплывающие окна для сайта и повторите вход."
      : "Войти не удалось. Попробуйте позже.";
    show();
  }
};

byId("account-close").onclick = () => dialog.close();
retry.onclick = loadProfile;
form.oninput = () => { status.textContent = ""; };
form.onsubmit = async event => {
  event.preventDefault();
  const current = revision;
  const data = { nickname: nickname.value };
  if (avatar.value) data.avatar = avatar.value;
  saving(true);
  status.textContent = "Сохраняем…";
  try {
    await client.saveProfile(uid, data);
    if (revision !== current) return;
    title.textContent = "Мой аккаунт";
    updateButton();
    status.textContent = "Профиль сохранён.";
  } catch {
    if (revision === current) status.textContent = "Не удалось сохранить профиль. Повторите попытку.";
  } finally {
    if (revision === current) saving(false);
  }
};
logout.onclick = async () => {
  logout.disabled = true;
  try {
    await client.logout();
  } catch {
    status.textContent = "Не удалось выйти. Попробуйте ещё раз.";
  } finally {
    logout.disabled = false;
  }
};

if (firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.authDomain && firebaseConfig.appId) start();
