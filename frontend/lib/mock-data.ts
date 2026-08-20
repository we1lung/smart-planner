import type { Goal } from "./types"

export const mockGoals: Goal[] = [
  {
    id: "goal-1",
    title: "Запустить личный сайт-портфолио",
    description:
      "Собрать и опубликовать портфолио с кейсами, блогом и формой обратной связи.",
    deadline: "2026-09-15",
    subtasks: [
      { id: "st-1", title: "Выбрать доменное имя и хостинг", deadline: "2026-08-25", done: true },
      { id: "st-2", title: "Собрать 5 лучших кейсов", deadline: "2026-08-30", done: true },
      { id: "st-3", title: "Сверстать главную страницу", deadline: "2026-09-05", done: false },
      { id: "st-4", title: "Написать 3 статьи в блог", deadline: "2026-09-10", done: false },
      { id: "st-5", title: "Опубликовать и настроить аналитику", deadline: "2026-09-15", done: false },
    ],
  },
  {
    id: "goal-2",
    title: "Пробежать полумарафон",
    description: "Подготовиться и пробежать дистанцию 21 км без остановок.",
    deadline: "2026-11-02",
    subtasks: [
      { id: "st-6", title: "Составить план тренировок", deadline: "2026-08-22", done: true },
      { id: "st-7", title: "Купить беговые кроссовки", deadline: "2026-08-24", done: true },
      { id: "st-8", title: "Пробежать первые 10 км", deadline: "2026-09-20", done: true },
      { id: "st-9", title: "Пробежать 15 км", deadline: "2026-10-10", done: false },
      { id: "st-10", title: "Зарегистрироваться на забег", deadline: "2026-10-20", done: false },
    ],
  },
  {
    id: "goal-3",
    title: "Выучить основы испанского",
    description: "Достичь уровня A2: базовые диалоги, 500 слов, простые времена.",
    deadline: "2026-12-31",
    subtasks: [
      { id: "st-11", title: "Установить приложение и пройти вводный курс", deadline: "2026-08-28", done: true },
      { id: "st-12", title: "Выучить 100 базовых слов", deadline: "2026-09-30", done: false },
      { id: "st-13", title: "Освоить настоящее время глаголов", deadline: "2026-10-31", done: false },
      { id: "st-14", title: "Провести первый разговор с носителем", deadline: "2026-12-15", done: false },
    ],
  },
]

// Имитация генерации плана подзадач через AI
export function generateMockSubtasks(title: string, deadline: string) {
  const templates = [
    "Изучить материалы и составить план",
    "Подготовить всё необходимое",
    "Сделать первый ключевой шаг",
    "Пройти основную часть работы",
    "Проверить результат и завершить",
  ]
  const base = new Date()
  const end = new Date(deadline || base)
  const span = Math.max(1, end.getTime() - base.getTime())

  return templates.map((t, i) => {
    const d = new Date(base.getTime() + (span * (i + 1)) / templates.length)
    return {
      id: `st-${Date.now()}-${i}`,
      title: t,
      deadline: d.toISOString().slice(0, 10),
      done: false,
    }
  })
}
