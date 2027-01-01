"""API трекера фильмов. Запуск из backend: python -m uvicorn main:app --reload."""
from contextlib import asynccontextmanager, closing
import json
import os
from pathlib import Path
import sqlite3
from typing import Annotated, Literal

from fastapi import FastAPI, HTTPException, Response, status
from pydantic import BaseModel, ConfigDict, Field, StrictBool, StringConstraints, model_validator

BASE_DIR = Path(__file__).resolve().parent
Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
Year = Annotated[int, Field(strict=True, ge=1900, le=2100)]
Category = Literal["фэнтези", "приключения", "мелодрама", "криминал", "драма", "комедия", "фантастика"]
Country = Literal["США", "СССР", "Россия", "Великобритания", "Италия", "Австралия", "Новая Зеландия", "Франция"]
Priority = Literal["low", "medium", "high"]


class MovieCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    title: Title
    category: Category
    country: Country
    year: Year
    priority: Priority = "medium"
    done: StrictBool = False


class MovieUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    # Отсутствующие поля не изменяются; явные null не допускаются.
    title: Title | None = None
    category: Category | None = None
    country: Country | None = None
    year: Year | None = None
    priority: Priority | None = None
    done: StrictBool | None = None

    @model_validator(mode="after")
    def reject_nulls(self):
        for field in self.model_fields_set:
            if getattr(self, field) is None:
                raise ValueError(f"Поле {field} не может быть null")
        return self


class MovieResponse(MovieCreate):
    id: int


def connect(db_path: Path):
    conn = sqlite3.connect(db_path, timeout=10)
    conn.row_factory = sqlite3.Row
    return conn


def initialize_database(db_path: Path):
    """Создаём таблицу и загружаем исходные 25 фильмов только при первом запуске."""
    db_path.parent.mkdir(parents=True, exist_ok=True)
    with closing(connect(db_path)) as conn, conn:
        conn.execute("BEGIN IMMEDIATE")
        already_exists = conn.execute(
            "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'movies'"
        ).fetchone()
        conn.execute("""
            CREATE TABLE IF NOT EXISTS movies (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL CHECK(length(trim(title)) BETWEEN 1 AND 200),
                category TEXT NOT NULL,
                country TEXT NOT NULL,
                year INTEGER NOT NULL CHECK(year BETWEEN 1900 AND 2100),
                priority TEXT NOT NULL CHECK(priority IN ('low', 'medium', 'high')),
                done INTEGER NOT NULL DEFAULT 0 CHECK(done IN (0, 1))
            )
        """)
        if not already_exists:
            with (BASE_DIR / "seed_movies.json").open(encoding="utf-8") as file:
                seed = [MovieResponse.model_validate(movie).model_dump() for movie in json.load(file)]
            conn.executemany("""
                INSERT INTO movies (id, title, category, country, year, priority, done)
                VALUES (:id, :title, :category, :country, :year, :priority, :done)
            """, seed)


def as_movie(row: sqlite3.Row) -> dict:
    movie = dict(row)
    movie["done"] = bool(movie["done"])
    return movie


def get_movie(conn: sqlite3.Connection, movie_id: int) -> dict:
    row = conn.execute("SELECT * FROM movies WHERE id = ?", (movie_id,)).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Фильм не найден")
    return as_movie(row)


def create_app(db_path: Path | None = None) -> FastAPI:
    database = Path(db_path or os.environ.get("MOVIES_DB_PATH", BASE_DIR / "items.sqlite3"))

    @asynccontextmanager
    async def lifespan(_: FastAPI):
        initialize_database(database)
        yield

    app = FastAPI(title="Трекер фильмов — API", version="1.0", lifespan=lifespan)

    @app.get("/api/items", response_model=list[MovieResponse])
    def list_movies():
        with closing(connect(database)) as conn:
            rows = conn.execute("SELECT * FROM movies ORDER BY id").fetchall()
            return [as_movie(row) for row in rows]

    @app.get("/api/items/{movie_id}", response_model=MovieResponse)
    def read_movie(movie_id: int):
        with closing(connect(database)) as conn:
            return get_movie(conn, movie_id)

    @app.post("/api/items", response_model=MovieResponse, status_code=status.HTTP_201_CREATED)
    def add_movie(movie: MovieCreate):
        with closing(connect(database)) as conn, conn:
            cursor = conn.execute("""
                INSERT INTO movies (title, category, country, year, priority, done)
                VALUES (:title, :category, :country, :year, :priority, :done)
            """, movie.model_dump())
            return get_movie(conn, cursor.lastrowid)

    @app.patch("/api/items/{movie_id}", response_model=MovieResponse)
    def update_movie(movie_id: int, movie: MovieUpdate):
        changes = movie.model_dump(exclude_unset=True)
        with closing(connect(database)) as conn, conn:
            conn.execute("BEGIN IMMEDIATE")
            get_movie(conn, movie_id)
            # Имена столбцов берём из фиксированного списка, значения — параметры.
            columns = [field for field in ("title", "category", "country", "year", "priority", "done")
                       if field in changes]
            if columns:
                assignments = ", ".join(f"{field} = ?" for field in columns)
                values = [changes[field] for field in columns]
                conn.execute(f"UPDATE movies SET {assignments} WHERE id = ?", (*values, movie_id))
            return get_movie(conn, movie_id)

    @app.delete("/api/items/{movie_id}", status_code=status.HTTP_204_NO_CONTENT)
    def delete_movie(movie_id: int):
        with closing(connect(database)) as conn, conn:
            cursor = conn.execute("DELETE FROM movies WHERE id = ?", (movie_id,))
            if cursor.rowcount == 0:
                raise HTTPException(status_code=404, detail="Фильм не найден")
        return Response(status_code=status.HTTP_204_NO_CONTENT)

    return app


app = create_app()
