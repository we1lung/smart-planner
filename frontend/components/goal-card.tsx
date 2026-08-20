"use client"

import type { Goal } from "@/lib/types"
import { ProgressBar } from "@/components/progress-bar"
import { formatDate, daysLeft } from "@/lib/utils"
import { CalendarDays, CheckCircle2, ChevronRight } from "lucide-react"

export function GoalCard({ goal, onOpen }: { goal: Goal; onOpen: (id: string) => void }) {
  const total = goal.subtasks.length
  const done = goal.subtasks.filter((s) => s.done).length
  const percent = total === 0 ? 0 : (done / total) * 100
  const left = daysLeft(goal.deadline)
  const overdue = left !== null && left < 0 && done < total

  return (
    <button
      onClick={() => onOpen(goal.id)}
      className="group flex w-full flex-col gap-4 rounded-2xl border border-border bg-card p-5 text-left shadow-sm shadow-black/5 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-semibold leading-snug text-foreground text-balance">
          {goal.title}
        </h3>
        <ChevronRight className="mt-0.5 size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
      </div>

      <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
        {goal.description}
      </p>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
        <span
          className={
            "inline-flex items-center gap-1.5 " +
            (overdue ? "font-medium text-destructive" : "text-muted-foreground")
          }
        >
          <CalendarDays className="size-3.5" />
          {formatDate(goal.deadline)}
          {left !== null && (
            <span className="text-[11px]">
              {overdue
                ? `(просрочено на ${Math.abs(left)} дн.)`
                : left === 0
                  ? "(сегодня)"
                  : `(${left} дн.)`}
            </span>
          )}
        </span>
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <CheckCircle2 className="size-3.5" />
          {done} из {total}
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        <ProgressBar value={percent} />
        <span className="text-xs font-medium text-muted-foreground">
          {Math.round(percent)}% выполнено
        </span>
      </div>
    </button>
  )
}
