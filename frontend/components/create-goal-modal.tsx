"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { createGoalApi } from "@/lib/api"
import type { Goal } from "@/lib/types"
import { X, Loader2, Sparkles } from "lucide-react"

export function CreateGoalModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean
  onClose: () => void
  onCreated: (goal: Goal) => void
}) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [deadline, setDeadline] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setTitle("")
      setDescription("")
      setDeadline("")
      setLoading(false)
      setError(null)
    }
  }, [open])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !loading) onClose()
    }
    if (open) document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open, loading, onClose])

  if (!open) return null

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    setError(null)
    setLoading(true)
    try {
      const goal = await createGoalApi(title.trim(), description.trim(), deadline)
      onCreated(goal)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось создать цель")
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div
        className="absolute inset-0 bg-foreground/40 backdrop-blur-sm"
        onClick={() => !loading && onClose()}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-goal-title"
        className="animate-in slide-in-from-bottom-4 fade-in relative w-full max-w-lg rounded-t-3xl border border-border bg-card p-6 shadow-2xl duration-200 sm:rounded-3xl sm:p-7"
      >
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h2 id="create-goal-title" className="text-lg font-semibold text-foreground">
              Новая цель
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              AI разобьёт цель на конкретные подзадачи
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            disabled={loading}
            aria-label="Закрыть"
          >
            <X className="size-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="goal-title" className="text-sm font-medium text-foreground">
              Название
            </label>
            <input
              id="goal-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={loading}
              required
              placeholder="Например: Выучить основы Python"
              className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/20 disabled:opacity-60"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="goal-desc" className="text-sm font-medium text-foreground">
              Описание
            </label>
            <textarea
              id="goal-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={loading}
              rows={3}
              placeholder="Кратко опишите, чего хотите достичь"
              className="w-full resize-none rounded-xl border border-input bg-background px-3 py-2.5 text-sm leading-relaxed text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/20 disabled:opacity-60"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="goal-deadline" className="text-sm font-medium text-foreground">
              Дедлайн
            </label>
            <input
              id="goal-deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              disabled={loading}
              className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-ring focus:ring-3 focus:ring-ring/20 disabled:opacity-60"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
              {error}
            </div>
          )}

          {loading && (
            <div className="flex items-center gap-2 rounded-xl bg-secondary px-3.5 py-3 text-sm text-secondary-foreground">
              <Sparkles className="size-4 shrink-0 animate-pulse text-primary" />
              AI составляет план подзадач…
            </div>
          )}

          <div className="mt-1 flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
              className="h-11 flex-1 rounded-xl"
            >
              Отмена
            </Button>
            <Button type="submit" disabled={loading || !title.trim()} className="h-11 flex-1 rounded-xl">
              {loading && <Loader2 className="size-4 animate-spin" />}
              {loading ? "Генерация…" : "Создать"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}