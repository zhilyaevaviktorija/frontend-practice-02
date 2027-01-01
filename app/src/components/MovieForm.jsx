import { useState } from "react";
import { CATEGORIES, COUNTRIES } from "../data.js";

const PRIORITIES = [
  { value: "low", label: "Низкий" },
  { value: "medium", label: "Средний" },
  { value: "high", label: "Высокий" },
];

function MovieForm({ onAdd, onUpdate, editMovie, onCancelEdit, disabled }) {
  const isEditing = Boolean(editMovie);

  // App задаёт key по ID, поэтому при смене редактируемого фильма форма
  // создаётся заново с его значениями, без сброса при обновлении списка.
  const [title, setTitle] = useState(editMovie?.title ?? "");
  const [category, setCategory] = useState(editMovie?.category ?? CATEGORIES[0]);
  const [country, setCountry] = useState(editMovie?.country ?? COUNTRIES[0]);
  const [year, setYear] = useState(editMovie ? String(editMovie.year) : "");
  const [priority, setPriority] = useState(editMovie?.priority ?? "medium");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (disabled) return;

    if (title.trim() === "") {
      setError("Название не может быть пустым");
      return;
    }

    if (title.trim().length > 200) {
      setError("Название должно содержать не более 200 символов");
      return;
    }

    const yearNum = Number(year);
    if (!year || !Number.isInteger(yearNum) || yearNum < 1900 || yearNum > 2100) {
      setError("Укажите корректный год (1900–2100)");
      return;
    }

    const movieData = {
      title: title.trim(),
      category,
      country,
      year: yearNum,
      priority,
    };

    // PATCH отправляет только изменённые поля, не перезаписывая done.
    const success = isEditing
      ? await onUpdate(editMovie.id, Object.fromEntries(
          Object.entries(movieData).filter(([field, value]) => value !== editMovie[field])
        ))
      : await onAdd(movieData);
    if (!success || isEditing) return;

    setTitle("");
    setCategory(CATEGORIES[0]);
    setCountry(COUNTRIES[0]);
    setYear("");
    setPriority("medium");
    setError("");
  };

  const handleCancel = () => {
    setTitle("");
    setCategory(CATEGORIES[0]);
    setCountry(COUNTRIES[0]);
    setYear("");
    setPriority("medium");
    setError("");
    if (onCancelEdit) onCancelEdit();
  };

  return (
    <form className="movie-form" onSubmit={handleSubmit}>
      <h2>{isEditing ? "Редактировать фильм" : "Добавить фильм"}</h2>

      <label>
        Название:
        <input
          disabled={disabled}
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError("");
          }}
          maxLength={200}
          placeholder="Например: Матрица"
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? "form-error" : undefined}
        />
      </label>

      <label>
        Категория:
        <select disabled={disabled} value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </label>

      <label>
        Страна:
        <select disabled={disabled} value={country} onChange={(e) => setCountry(e.target.value)}>
          {COUNTRIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </label>

      <label>
        Год выпуска:
        <input
          disabled={disabled}
          type="number"
          value={year}
          onChange={(e) => {
            setYear(e.target.value);
            if (error) setError("");
          }}
          placeholder="2024"
          min="1900"
          max="2100"
        />
      </label>

      <label>
        Приоритет:
        <select disabled={disabled} value={priority} onChange={(e) => setPriority(e.target.value)}>
          {PRIORITIES.map((p) => (
            <option key={p.value} value={p.value}>{p.label}</option>
          ))}
        </select>
      </label>

      {error && (
        <p id="form-error" className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="form-actions">
        <button type="submit" disabled={disabled}>{isEditing ? "Сохранить" : "Добавить"}</button>
        {isEditing && (
          <button type="button" disabled={disabled} className="secondary" onClick={handleCancel}>
            Отмена
          </button>
        )}
      </div>
    </form>
  );
}

export default MovieForm;