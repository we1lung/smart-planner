export type Subtask = {
  id: string
  title: string
  deadline: string // ISO date string
  done: boolean
}

export type Goal = {
  id: string
  title: string
  description: string
  deadline: string // ISO date string
  subtasks: Subtask[]
}

export type User = {
  email: string
}
