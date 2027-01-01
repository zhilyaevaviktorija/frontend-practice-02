const PRIORITY_LABEL = { low: "низкий", medium: "средний", high: "высокий" };

function MovieCard({ movie, onToggle, onDelete, onEdit, disabled }) {
  return (
    <article className="movie-card">
      <h3>{movie.title}</h3>
      <p className="movie-meta">
        <span>📅 {movie.year}</span>
        <span>🌍 {movie.country}</span>
      </p>
      <p>Категория: {movie.category}</p>
      <p>
        Приоритет:{" "}
        <span className={`badge ${movie.priority}`}>
          {PRIORITY_LABEL[movie.priority]}
        </span>
      </p>
      <label>
        <input
          type="checkbox"
          disabled={disabled}
          checked={movie.done}
          onChange={() => onToggle(movie.id)}
        />{" "}
        {movie.done ? "Просмотрено" : "Не просмотрено"}
      </label>
      <div className="card-actions">
        <button type="button" disabled={disabled} onClick={() => onEdit(movie)}>Редактировать</button>
        <button type="button" disabled={disabled} className="danger" onClick={() => onDelete(movie.id)}>
          Удалить
        </button>
      </div>
    </article>
  );
}

export default MovieCard;