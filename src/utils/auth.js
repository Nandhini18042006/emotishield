// ─── EmotiShield Auth & User Store ────────────────────────────────────────────
// auth.js — Session handling and user persistence

const SESSION_KEY = "emotishield_session";
const USERS_KEY   = "emotishield_users";

const DEFAULT_USERS = [
  {
    username: "admin",
    password: "shield123",
    role: "admin",
    createdAt: "2025-01-01",
    riskScore: 0,
  },
];

// ── Users ─────────────────────────────────────────────────────────────────────
export function loadUsers() {
  try {
    const raw = sessionStorage.getItem(USERS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Ignore storage errors, return default
  }
  return [...DEFAULT_USERS];
}

export function saveUsers(users) {
  try {
    sessionStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage errors
  }
}

export function findUser(username, password) {
  return loadUsers().find(
    u => u.username === username && u.password === password
  ) || null;
}

export function usernameExists(username) {
  return loadUsers().some(
    u => u.username.toLowerCase() === username.toLowerCase()
  );
}

export function addUser(username, password, role = "user") {
  const users = loadUsers();
  const newUser = {
    username: username.trim(),
    password,
    role,
    createdAt: new Date().toISOString().split("T")[0],
    riskScore: 0,
  };
  saveUsers([...users, newUser]);
  return newUser;
}

export function removeUser(username) {
  saveUsers(loadUsers().filter(u => u.username !== username));
}

export function updateUserRole(username, role) {
  saveUsers(loadUsers().map(u => u.username === username ? { ...u, role } : u));
}

export function updateUserRiskScore(username, increment) {
  const users = loadUsers();
  const index = users.findIndex(u => u.username === username);
  if (index !== -1) {
    users[index].riskScore = Math.min((users[index].riskScore || 0) + increment, 50);
    saveUsers(users);
  }
}

// ── Session ───────────────────────────────────────────────────────────────────
export function loadSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Ignore storage errors
  }
  return null;
}

export function saveSession(username, role) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ username, role, ts: Date.now() }));
  } catch {
    // Ignore storage errors
  }
}

export function clearSession() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

// ── Remember me (localStorage) ────────────────────────────────────────────────
export function getRememberedUser() {
  try {
    return localStorage.getItem("es_remember") || "";
  } catch {
    return "";
  }
}

export function setRememberedUser(username) {
  try {
    localStorage.setItem("es_remember", username);
  } catch {
    // Ignore storage errors
  }
}

export function clearRememberedUser() {
  try {
    localStorage.removeItem("es_remember");
  } catch {
    // Ignore storage errors
  }
}
