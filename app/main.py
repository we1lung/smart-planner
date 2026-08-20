from datetime import datetime, timedelta
from typing import List

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.database import Base, engine, get_db
from app import models, schemas, auth, ai

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Smart Task Planner")

# Разрешаем фронтенду (v0/Lovable/localhost) стучаться к API
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://smart-planner-fawn.vercel.app",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------- AUTH ----------
@app.post("/auth/register", response_model=schemas.UserOut)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.email == user.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email уже зарегистрирован")

    new_user = models.User(
        email=user.email,
        hashed_password=auth.hash_password(user.password),
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


@app.post("/auth/login", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Неверный email или пароль")

    token = auth.create_access_token(data={"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer"}


# ---------- GOALS ----------
@app.post("/goals", response_model=schemas.GoalOut)
def create_goal(
    goal: schemas.GoalCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    new_goal = models.Goal(
        user_id=current_user.id,
        title=goal.title,
        description=goal.description,
        deadline=goal.deadline,
    )
    db.add(new_goal)
    db.commit()
    db.refresh(new_goal)

    # Вызываем AI, чтобы разбить цель на подзадачи
    try:
        ai_tasks = ai.decompose_goal(goal.title, goal.description, goal.deadline)
    except ValueError as e:
        raise HTTPException(status_code=502, detail=str(e))

    for i, t in enumerate(ai_tasks):
        due = None
        if t.get("due_date"):
            try:
                due = datetime.strptime(t["due_date"], "%Y-%m-%d")
            except ValueError:
                due = None
        db.add(models.Task(
            goal_id=new_goal.id,
            title=t.get("title", "Без названия"),
            due_date=due,
            order=i,
        ))
    db.commit()
    db.refresh(new_goal)
    return new_goal


@app.get("/goals", response_model=List[schemas.GoalOut])
def list_goals(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    return db.query(models.Goal).filter(models.Goal.user_id == current_user.id).all()


@app.get("/goals/{goal_id}", response_model=schemas.GoalOut)
def get_goal(
    goal_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    goal = db.query(models.Goal).filter(
        models.Goal.id == goal_id, models.Goal.user_id == current_user.id
    ).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Цель не найдена")
    return goal


@app.delete("/goals/{goal_id}")
def delete_goal(
    goal_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    goal = db.query(models.Goal).filter(
        models.Goal.id == goal_id, models.Goal.user_id == current_user.id
    ).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Цель не найдена")
    db.delete(goal)
    db.commit()
    return {"detail": "Удалено"}


# ---------- TASKS ----------
@app.patch("/tasks/{task_id}", response_model=schemas.TaskOut)
def update_task(
    task_id: int,
    task_update: schemas.TaskUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    task = db.query(models.Task).join(models.Goal).filter(
        models.Task.id == task_id, models.Goal.user_id == current_user.id
    ).first()
    if not task:
        raise HTTPException(status_code=404, detail="Задача не найдена")

    for field, value in task_update.model_dump(exclude_unset=True).items():
        setattr(task, field, value)

    db.commit()
    db.refresh(task)
    return task


@app.delete("/tasks/{task_id}")
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user),
):
    task = db.query(models.Task).join(models.Goal).filter(
        models.Task.id == task_id, models.Goal.user_id == current_user.id
    ).first()
    if not task:
        raise HTTPException(status_code=404, detail="Задача не найдена")
    db.delete(task)
    db.commit()
    return {"detail": "Удалено"}