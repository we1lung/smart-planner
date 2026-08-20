import os
import json

from datetime import datetime

from google import genai
from dotenv import load_dotenv

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)


def decompose_goal(
    title: str,
    description: str | None,
    deadline: datetime | None
) -> list[dict]:
    """
    Отправляет цель в Gemini и получает список подзадач в формате JSON.

    Возвращает список словарей:
    [{"title": "...", "due_date": "YYYY-MM-DD" или None}, ...]
    """

    deadline_str = deadline.strftime("%Y-%m-%d") if deadline else "не указан"
    today_str = datetime.utcnow().strftime("%Y-%m-%d")

    prompt = f"""Ты помощник по планированию.
Разбей цель пользователя на 4-8 конкретных, выполнимых подзадач.

Цель: {title}

Описание: {description or "нет"}

Дедлайн: {deadline_str}

Сегодняшняя дата: {today_str}

Ответь ТОЛЬКО валидным JSON-массивом, без markdown-разметки,
без пояснений, без ```json.

Формат:

[
  {{"title": "название подзадачи", "due_date": "YYYY-MM-DD"}}
]

Если дедлайн не указан, распредели due_date разумно с сегодняшнего дня
с интервалом в несколько дней.

Подзадачи должны идти в логическом порядке выполнения.
"""

    response = client.models.generate_content(
        model="gemini-3.6-flash",
        contents=prompt,
    )

    raw_text = response.text.strip()

    # На случай если модель всё же обернёт JSON в markdown-блок
    if raw_text.startswith("```"):
        raw_text = raw_text.replace("```json", "", 1)
        raw_text = raw_text.replace("```", "", 1)
        raw_text = raw_text.strip()

    try:
        tasks = json.loads(raw_text)
    except json.JSONDecodeError:
        raise ValueError(
            f"AI вернул невалидный JSON: {raw_text}"
        )

    return tasks