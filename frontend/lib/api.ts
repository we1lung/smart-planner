import type { Goal, Subtask } from "./types"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"

// ---------- Хранение токена ----------
export function getToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem("token")
}

function setToken(token: string) {
  localStorage.setItem("token", token)
}

export function clearToken() {
  localStorage.removeItem("token")
}

// ---------- Обёртка для авторизованных запросов ----------
async function authFetch(path: string, options: RequestInit = {}) {
  const token = getToken()
  const headers = new Headers(options.headers)
  headers.set("Content-Type", "application/json")
  if (token) headers.set("Authorization", `Bearer ${token}`)

  const res = await fetch(`${API_URL}${path}`, { ...options, headers })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.detail || `Ошибка запроса: ${res.status}`)
  }
  if (res.status === 204) return null
  return res.json()
}

// ---------- Auth ----------
export async function registerUser(email: string, password: string) {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.detail || "Не удалось зарегистрироваться")
  }
  return res.json()
}

export async function loginUser(email: string, password: string) {
  const form = new URLSearchParams()
  form.set("username", email)
  form.set("password", password)

  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: form.toString(),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.detail || "Неверный email или пароль")
  }
  const data = await res.json()
  setToken(data.access_token)
  return data.access_token
}

export function logoutUser() {
  clearToken()
}

// ---------- Конвертация backend -> frontend ----------
function mapTask(t: any): Subtask {
  return {
    id: String(t.id),
    title: t.title,
    deadline: t.due_date ? t.due_date.slice(0, 10) : "",
    done: t.is_done,
  }
}

function mapGoal(g: any): Goal {
  return {
    id: String(g.id),
    title: g.title,
    description: g.description || "",
    deadline: g.deadline ? g.deadline.slice(0, 10) : "",
    subtasks: (g.tasks || []).map(mapTask),
  }
}

// ---------- Goals ----------
export async function fetchGoals(): Promise<Goal[]> {
  const data = await authFetch("/goals")
  return data.map(mapGoal)
}

export async function createGoalApi(title: string, description: string, deadline: string): Promise<Goal> {
  const body = {
    title,
    description: description || null,
    deadline: deadline ? `${deadline}T00:00:00` : null,
  }
  const data = await authFetch("/goals", {
    method: "POST",
    body: JSON.stringify(body),
  })
  return mapGoal(data)
}

export async function deleteGoalApi(goalId: string) {
  await authFetch(`/goals/${goalId}`, { method: "DELETE" })
}

// ---------- Tasks ----------
export async function updateTaskApi(
  taskId: string,
  updates: { is_done?: boolean; title?: string; due_date?: string | null },
) {
  return authFetch(`/tasks/${taskId}`, {
    method: "PATCH",
    body: JSON.stringify(updates),
  })
}

export async function deleteTaskApi(taskId: string) {
  await authFetch(`/tasks/${taskId}`, { method: "DELETE" })
}