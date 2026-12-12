const CATEGORIES = ["фэнтези", "приключения", "мелодрама", "криминал", "драма", "комедия", "фантастика"];
const COUNTRIES = ["США", "СССР", "Россия", "Великобритания", "Италия", "Австралия", "Новая Зеландия", "Франция"];

function MovieFilters({
  search, setSearch,
  category, setCategory,
  country, setCountry,
  yearFrom, setYearFrom,
  yearTo, setYearTo,
  status, setStatus,
  sort, setSort,
  onReset,
}) {
  return (
    <form className="filters" onSubmit={(e) => e.preventDefault()}>
      <label>
        Поиск:
        <input
          type="text"
          placeholder="Название фильма"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </label>

      <label>
        Категория:
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">Все категории</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </label>

      <label>
        Страна:
        <select value={country} onChange={(e) => setCountry(e.target.value)}>
          <option value="all">Все страны</option>
          {COUNTRIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </label>

      <label>
        Год от:
        <input
          type="number"
          placeholder="1900"
          value={yearFrom}
          onChange={(e) => setYearFrom(e.target.value)}
          min="1900"
          max="2100"
        />
      </label>

      <label>
        Год до:
        <input
          type="number"
          placeholder="2026"
          value={yearTo}
          onChange={(e) => setYearTo(e.target.value)}
          min="1900"
          max="2100"
        />
      </label>

      <label>
        Статус:
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">Все</option>
          <option value="done">Просмотрено</option>
          <option value="not-done">Не просмотрено</option>
        </select>
      </label>

      <label>
        Сортировка:
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="name-az">Название А → Я</option>
          <option value="name-za">Название Я → А</option>
          <option value="priority">По приоритету</option>
          <option value="year-new">Сначала новые</option>
          <option value="year-old">Сначала старые</option>
        </select>
      </label>

      <button type="button" className="secondary" onClick={onReset}>
        Сбросить фильтры
      </button>
    </form>
  );
}

export default MovieFilters;