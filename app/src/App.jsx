import { useState, useEffect } from "react";
import { defaultMovies } from "./data.js";
import MovieCard from "./components/MovieCard.jsx";
import MovieForm from "./components/MovieForm.jsx";
import MovieFilters from "./components/MovieFilters.jsx";
import Stats from "./components/Stats.jsx";
import "./App.css";

const PRIORITY_ORDER = { high: 3, medium: 2, low: 1 };

function App() {
  const [movies, setMovies] = useState(() => {
    const saved = localStorage.getItem("tracker-items");
    return saved ? JSON.parse(saved) : defaultMovies;
  });

  const [editMovie, setEditMovie] = useState(null);
  const [tab, setTab] = useState("list");

  // Состояния фильтров
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [country, setCountry] = useState("all");
  const [yearFrom, setYearFrom] = useState("");
  const [yearTo, setYearTo] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("name-az");

  useEffect(() => {
    localStorage.setItem("tracker-items", JSON.stringify(movies));
  }, [movies]);

  const handleToggle = (id) => {
    setMovies(movies.map((m) =>
      m.id === id ? { ...m, done: !m.done } : m
    ));
  };

  const handleDelete = (id) => {
    if (window.confirm("Удалить этот фильм?")) {
      setMovies(movies.filter((m) => m.id !== id));
      if (editMovie && editMovie.id === id) setEditMovie(null);
    }
  };

  const handleAdd = (newMovie) => {
    const newId = movies.length > 0 ? Math.max(...movies.map((m) => m.id)) + 1 : 1;
    setMovies([...movies, { ...newMovie, id: newId, done: false }]);
  };

  const handleUpdate = (updatedMovie) => {
    setMovies(movies.map((m) =>
      m.id === updatedMovie.id ? updatedMovie : m
    ));
    setEditMovie(null);
  };

  const handleEdit = (movie) => {
    setEditMovie(movie);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => setEditMovie(null);

  const handleReset = () => {
    setSearch("");
    setCategory("all");
    setCountry("all");
    setYearFrom("");
    setYearTo("");
    setStatus("all");
    setSort("name-az");
  };

  // Вычисление отфильтрованного списка
  const visibleMovies = movies
    .filter((m) => m.title.toLowerCase().includes(search.toLowerCase()))
    .filter((m) => category === "all" || m.category === category)
    .filter((m) => country === "all" || m.country === country)
    .filter((m) => {
      if (yearFrom && m.year < Number(yearFrom)) return false;
      if (yearTo && m.year > Number(yearTo)) return false;
      return true;
    })
    .filter((m) => {
      if (status === "all") return true;
      if (status === "done") return m.done;
      return !m.done;
    })
    .sort((a, b) => {
      if (sort === "name-az") return a.title.localeCompare(b.title, "ru");
      if (sort === "name-za") return b.title.localeCompare(a.title, "ru");
      if (sort === "priority") return PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority];
      if (sort === "year-new") return b.year - a.year;
      if (sort === "year-old") return a.year - b.year;
      return 0;
    });

  return (
    <div>
      <h1>Трекер фильмов</h1>

      <nav className="tabs" aria-label="Разделы приложения">
        <button
          type="button"
          className={tab === "list" ? "active" : ""}
          onClick={() => setTab("list")}
          aria-current={tab === "list" ? "page" : undefined}
        >
          Список
        </button>
        <button
          type="button"
          className={tab === "stats" ? "active" : ""}
          onClick={() => setTab("stats")}
          aria-current={tab === "stats" ? "page" : undefined}
        >
          Статистика
        </button>
      </nav>

      {tab === "list" && (
        <>
          <MovieForm
            onAdd={handleAdd}
            onUpdate={handleUpdate}
            editMovie={editMovie}
            onCancelEdit={handleCancelEdit}
          />

          <MovieFilters
            search={search} setSearch={setSearch}
            category={category} setCategory={setCategory}
            country={country} setCountry={setCountry}
            yearFrom={yearFrom} setYearFrom={setYearFrom}
            yearTo={yearTo} setYearTo={setYearTo}
            status={status} setStatus={setStatus}
            sort={sort} setSort={setSort}
            onReset={handleReset}
          />

          <p>
            Показано: <strong>{visibleMovies.length}</strong> из {movies.length}
          </p>

          {visibleMovies.length === 0 ? (
            <div className="empty-state">
              <p>Ничего не найдено. Попробуйте изменить фильтры или сбросить их.</p>
              <button type="button" className="secondary" onClick={handleReset}>
                Сбросить фильтры
              </button>
            </div>
          ) : (
            <div className="movie-list">
              {visibleMovies.map((movie) => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  onToggle={handleToggle}
                  onDelete={handleDelete}
                  onEdit={handleEdit}
                />
              ))}
            </div>
          )}
        </>
      )}

      {tab === "stats" && <Stats movies={movies} />}
    </div>
  );
}

export default App;