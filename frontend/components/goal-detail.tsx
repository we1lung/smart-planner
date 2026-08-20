"use client"

import type { Goal } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { ProgressBar } from "@/components/progress-bar"
import { formatDate, daysLeft, cn } from "@/lib/utils"
import { ArrowLeft, CalendarDays, Check, Trash2, Target } from "lucide-react"

export function GoalDetail({
  goal,
  onBack,
  onToggleSubtask,
  onDeleteSubtask,
  onDeleteGoal,
}: {
  goal: Goal
  onBack: () => void
  onToggleSubtask: (goalId: string, subtaskId: string) => void
  onDeleteSubtask: (goalId: string, subtaskId: string) => void
  onDeleteGoal: (goalId: string) => void
}) {
  const total = goal.subtasks.length
  const done = goal.subtasks.filter((s) => s.done).length
  const percent = total === 0 ? 0 : (done / total) * 100

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <Button variant="ghost" onClick={onBack} className="h-9 rounded-lg">
            <ArrowLeft className="size-4" />
            Назад
          </Button>
          <Button
            variant="destructive"
            onClick={() => onDeleteGoal(goal.id)}
            className="h-9 rounded-lg"
          >
            <Trash2 className="size-4" />
            Удалить цель
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm shadow-black/5">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">
            {goal.title}
          </h1>
          {goal.description && (
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground text-pretty">
              {goal.description}
            </p>
          )}

          <div className="mt-4 flex items-center gap-1.5 text-sm text-muted-foreground">
            <CalendarDays className="size-4" />
            Дедлайн: {formatDate(goal.deadline)}
          </div>

          <div className="mt-5 flex flex-col gap-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-foreground">Прогресс</span>
              <span className="text-muted-foreground">
                {done} из {total} · {Math.round(percent)}%
              </span>
            </div>
            <ProgressBar value={percent} className="h-2.5" />
          </div>
        </div>

        <div className="mt-6 mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">Подзадачи</h2>
        </div>

        {total === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card/50 px-6 py-12 text-center">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-secondary text-primary">
              <Target className="size-5" />
            </div>
            <p className="text-sm text-muted-foreground">Все подзадачи удалены</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {goal.subtasks.map((st) => {
              const left = daysLeft(st.deadline)
              const overdue = left !== null && left < 0 && !st.done
              return (
                <li
                  key={st.id}
                  className="group flex items-center gap-3 rounded-xl border border-border bg-card p-3.5 shadow-sm shadow-black/5 transition-colors hover:border-primary/30"
                >
                  <button
                    onClick={() => onToggleSubtask(goal.id, st.id)}
                    aria-pressed={st.done}
                    aria-label={st.done ? "Отметить невыполненной" : "Отметить выполненной"}
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                      st.done
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-input bg-background hover:border-primary",
                    )}
                  >
                    {st.done && <Check className="size-3.5" strokeWidth={3} />}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p
                      className={cn(
                        "text-sm leading-snug",
                        st.done ? "text-muted-foreground line-through" : "text-foreground",
                      )}
                    >
                      {st.title}
                    </p>
                    <p
                      className={cn(
                        "mt-0.5 inline-flex items-center gap-1 text-xs",
                        overdue ? "font-medium text-destructive" : "text-muted-foreground",
                      )}
                    >
                      <CalendarDays className="size-3" />
                      {formatDate(st.deadline)}
                    </p>
                  </div>

                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onDeleteSubtask(goal.id, st.id)}
                    aria-label="Удалить подзадачу"
                    className="shrink-0 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </li>
              )
            })}
          </ul>
        )}
      </main>
    </div>
  )
}
