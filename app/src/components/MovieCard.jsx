const PRIORITY_LABEL = { low: "низкий", medium: "средний", high: "высокий" };

function MovieCard({ movie, onToggle, onDelete, onEdit }) {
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
          checked={movie.done}
          onChange={() => onToggle(movie.id)}
        />{" "}
        {movie.done ? "Просмотрено" : "Не просмотрено"}
      </label>
      <div className="card-actions">
        <button onClick={() => onEdit(movie)}>Редактировать</button>
        <button className="danger" onClick={() => onDelete(movie.id)}>
          Удалить
        </button>
      </div>
    </article>
  );
}

export default MovieCard;