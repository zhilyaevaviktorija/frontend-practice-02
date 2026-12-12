import { useState, useEffect } from "react";

const CATEGORIES = ["фэнтези", "приключения", "мелодрама", "криминал", "драма", "комедия", "фантастика"];
const COUNTRIES = ["США", "СССР", "Россия", "Великобритания", "Италия", "Австралия", "Новая Зеландия", "Франция"];
const PRIORITIES = [
  { value: "low", label: "Низкий" },
  { value: "medium", label: "Средний" },
  { value: "high", label: "Высокий" },
];

function MovieForm({ onAdd, onUpdate, editMovie, onCancelEdit }) {
  const isEditing = Boolean(editMovie);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [year, setYear] = useState("");
  const [priority, setPriority] = useState("medium");
  const [error, setError] = useState("");

  useEffect(() => {
    if (editMovie) {
      setTitle(editMovie.title);
      setCategory(editMovie.category);
      setCountry(editMovie.country);
      setYear(String(editMovie.year));
      setPriority(editMovie.priority);
      setError("");
    } else {
      setTitle("");
      setCategory(CATEGORIES[0]);
      setCountry(COUNTRIES[0]);
      setYear("");
      setPriority("medium");
      setError("");
    }
  }, [editMovie]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (title.trim() === "") {
      setError("Название не может быть пустым");
      return;
    }

    const yearNum = Number(year);
    if (!year || isNaN(yearNum) || yearNum < 1900 || yearNum > 2100) {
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

    if (isEditing) {
      onUpdate({ ...editMovie, ...movieData });
    } else {
      onAdd(movieData);
    }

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
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError("");
          }}
          placeholder="Например: Матрица"
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error ? "form-error" : undefined}
        />
      </label>

      <label>
        Категория:
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </label>

      <label>
        Страна:
        <select value={country} onChange={(e) => setCountry(e.target.value)}>
          {COUNTRIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </label>

      <label>
        Год выпуска:
        <input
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
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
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
        <button type="submit">{isEditing ? "Сохранить" : "Добавить"}</button>
        {isEditing && (
          <button type="button" className="secondary" onClick={handleCancel}>
            Отмена
          </button>
        )}
      </div>
    </form>
  );
}

export default MovieForm;