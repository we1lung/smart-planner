"use client"

import type { Goal } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { GoalCard } from "@/components/goal-card"
import { Sparkles, Plus, LogOut, Target } from "lucide-react"

export function GoalsDashboard({
  email,
  goals,
  onOpen,
  onCreate,
  onLogout,
}: {
  email: string
  goals: Goal[]
  onOpen: (id: string) => void
  onCreate: () => void
  onLogout: () => void
}) {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Sparkles className="size-4" />
            </div>
            <span className="text-sm font-semibold text-foreground">Smart Task Planner</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-muted-foreground sm:inline">{email}</span>
            <Button variant="ghost" size="icon" onClick={onLogout} aria-label="Выйти">
              <LogOut className="size-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">
              Мои цели
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {goals.length > 0
                ? `У вас ${goals.length} ${pluralGoals(goals.length)} в работе`
                : "Пока нет целей — создайте первую"}
            </p>
          </div>
          <Button onClick={onCreate} className="h-10 rounded-xl">
            <Plus className="size-4" />
            Новая цель
          </Button>
        </div>

        {goals.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border bg-card/50 px-6 py-16 text-center">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
              <Target className="size-6" />
            </div>
            <div>
              <p className="font-medium text-foreground">Здесь появятся ваши цели</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Создайте цель, а AI разобьёт её на подзадачи
              </p>
            </div>
            <Button onClick={onCreate} variant="outline" className="h-10 rounded-xl">
              <Plus className="size-4" />
              Создать цель
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {goals.map((goal) => (
              <GoalCard key={goal.id} goal={goal} onOpen={onOpen} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

function pluralGoals(n: number) {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return "цель"
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return "цели"
  return "целей"
}
