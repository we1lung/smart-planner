"use client"

import { useEffect, useState } from "react"
import type { Goal } from "@/lib/types"
import { AuthScreen } from "@/components/auth-screen"
import { GoalsDashboard } from "@/components/goals-dashboard"
import { CreateGoalModal } from "@/components/create-goal-modal"
import { GoalDetail } from "@/components/goal-detail"
import {
  fetchGoals,
  deleteGoalApi,
  updateTaskApi,
  deleteTaskApi,
  logoutUser,
  getToken,
} from "@/lib/api"

export default function Page() {
  const [email, setEmail] = useState<string | null>(null)
  const [goals, setGoals] = useState<Goal[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  // Восстановить сессию при перезагрузке страницы
  useEffect(() => {
    const savedEmail = typeof window !== "undefined" ? localStorage.getItem("email") : null
    if (savedEmail && getToken()) {
      setEmail(savedEmail)
    }
  }, [])

  // Загрузить цели после авторизации
  useEffect(() => {
    if (!email) return
    fetchGoals()
      .then(setGoals)
      .catch(() => setGoals([]))
  }, [email])

  function handleAuth(userEmail: string) {
    localStorage.setItem("email", userEmail)
    setEmail(userEmail)
  }

  if (!email) {
    return <AuthScreen onAuth={handleAuth} />
  }

  const selectedGoal = goals.find((g) => g.id === selectedId) ?? null

  function handleCreated(goal: Goal) {
    setGoals((prev) => [goal, ...prev])
    setModalOpen(false)
  }

  async function toggleSubtask(goalId: string, subtaskId: string) {
    const goal = goals.find((g) => g.id === goalId)
    const task = goal?.subtasks.find((s) => s.id === subtaskId)
    if (!task) return
    const newDone = !task.done

    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId
          ? { ...g, subtasks: g.subtasks.map((s) => (s.id === subtaskId ? { ...s, done: newDone } : s)) }
          : g,
      ),
    )

    try {
      await updateTaskApi(subtaskId, { is_done: newDone })
    } catch {
      setGoals((prev) =>
        prev.map((g) =>
          g.id === goalId
            ? { ...g, subtasks: g.subtasks.map((s) => (s.id === subtaskId ? { ...s, done: !newDone } : s)) }
            : g,
        ),
      )
    }
  }

  async function deleteSubtask(goalId: string, subtaskId: string) {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId ? { ...g, subtasks: g.subtasks.filter((s) => s.id !== subtaskId) } : g,
      ),
    )
    try {
      await deleteTaskApi(subtaskId)
    } catch {
      // при желании тут можно перезагрузить fetchGoals()
    }
  }

  async function deleteGoal(goalId: string) {
    setGoals((prev) => prev.filter((g) => g.id !== goalId))
    setSelectedId(null)
    try {
      await deleteGoalApi(goalId)
    } catch {
      // no-op
    }
  }

  function handleLogout() {
    logoutUser()
    localStorage.removeItem("email")
    setEmail(null)
    setSelectedId(null)
    setGoals([])
  }

  if (selectedGoal) {
    return (
      <GoalDetail
        goal={selectedGoal}
        onBack={() => setSelectedId(null)}
        onToggleSubtask={toggleSubtask}
        onDeleteSubtask={deleteSubtask}
        onDeleteGoal={deleteGoal}
      />
    )
  }

  return (
    <>
      <GoalsDashboard
        email={email}
        goals={goals}
        onOpen={setSelectedId}
        onCreate={() => setModalOpen(true)}
        onLogout={handleLogout}
      />
      <CreateGoalModal open={modalOpen} onClose={() => setModalOpen(false)} onCreated={handleCreated} />
    </>
  )
}