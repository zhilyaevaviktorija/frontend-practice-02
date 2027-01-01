import { useState, useEffect } from "react";
import { getMovies, addMovie, updateMovie, deleteMovie } from "./api.js";
import MovieCard from "./components/MovieCard.jsx";
import MovieForm from "./components/MovieForm.jsx";
import MovieFilters from "./components/MovieFilters.jsx";
import Stats from "./components/Stats.jsx";
import "./App.css";

const PRIORITY_ORDER = { high: 3, medium: 2, low: 1 };

function App() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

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

  // При открытии страницы всегда читаем список с сервера.
  useEffect(() => {
    const controller = new AbortController();
    getMovies(controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) {
          setMovies(items);
          setLoaded(true);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const handleRefresh = async () => {
    setLoading(true);
    setError("");
    try {
      setMovies(await getMovies());
      setLoaded(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // При ошибке сохраняем прежний список и введённые в форму данные.
  const saveChange = async (action) => {
    setBusy(true);
    setError("");
    try {
      await action();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleToggle = (id) => saveChange(async () => {
    const movie = movies.find((m) => m.id === id);
    const updated = await updateMovie(id, { done: !movie.done });
    setMovies((items) => items.map((m) => m.id === id ? updated : m));
  });

  const handleDelete = async (id) => {
    if (!window.confirm("Удалить этот фильм?")) return;
    await saveChange(async () => {
      await deleteMovie(id);
      setMovies((items) => items.filter((m) => m.id !== id));
      if (editMovie?.id === id) setEditMovie(null);
    });
  };

  const handleAdd = (newMovie) => saveChange(async () => {
    const created = await addMovie(newMovie);
    setMovies((items) => [...items, created]);
  });

  const handleUpdate = (id, changes) => saveChange(async () => {
    const updated = await updateMovie(id, changes);
    setMovies((items) => items.map((m) => m.id === id ? updated : m));
    setEditMovie(null);
  });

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

      <div className="server-status">
        <button type="button" className="secondary" disabled={loading || busy} onClick={handleRefresh}>
          Обновить список
        </button>
        {(loading || busy) && (
          <span role="status">{loading ? "Загрузка данных…" : "Сохранение…"}</span>
        )}
      </div>
      {error && <p className="server-error" role="alert">{error}</p>}

      {loaded && tab === "list" && (
        <>
          <MovieForm
            key={editMovie?.id ?? "new"}
            disabled={loading || busy}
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
                  disabled={loading || busy}
                  onToggle={handleToggle}
                  onDelete={handleDelete}
                  onEdit={handleEdit}
                />
              ))}
            </div>
          )}
        </>
      )}

      {loaded && tab === "stats" && <Stats movies={movies} />}
    </div>
  );
}

export default App;