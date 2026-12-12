function Stats({ movies }) {
  const total = movies.length;
  const done = movies.filter((m) => m.done).length;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;

  const byCategory = movies.reduce((acc, m) => {
    acc[m.category] = (acc[m.category] || 0) + 1;
    return acc;
  }, {});

  const byCountry = movies.reduce((acc, m) => {
    acc[m.country] = (acc[m.country] || 0) + 1;
    return acc;
  }, {});

  const years = movies.map((m) => m.year);
  const minYear = years.length > 0 ? Math.min(...years) : 0;
  const maxYear = years.length > 0 ? Math.max(...years) : 0;

  const PRIORITY_LABEL = { low: "Низкий", medium: "Средний", high: "Высокий" };
  const byPriority = movies.reduce((acc, m) => {
    acc[m.priority] = (acc[m.priority] || 0) + 1;
    return acc;
  }, {});

  return (
    <section className="stats">
      <h2>Статистика</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{total}</div>
          <div className="stat-label">Всего фильмов</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{done}</div>
          <div className="stat-label">Просмотрено</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{percent}%</div>
          <div className="stat-label">Выполнено</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{minYear}–{maxYear}</div>
          <div className="stat-label">Диапазон лет</div>
        </div>
      </div>

      {total > 0 && (
        <>
          <h3>По категориям</h3>
          <ul className="stats-list">
            {Object.entries(byCategory)
              .sort((a, b) => b[1] - a[1])
              .map(([category, count]) => (
                <li key={category}>
                  <span>{category}</span>
                  <span className="stat-count">{count}</span>
                </li>
              ))}
          </ul>

          <h3>По странам</h3>
          <ul className="stats-list">
            {Object.entries(byCountry)
              .sort((a, b) => b[1] - a[1])
              .map(([country, count]) => (
                <li key={country}>
                  <span>{country}</span>
                  <span className="stat-count">{count}</span>
                </li>
              ))}
          </ul>

          <h3>По приоритету</h3>
          <ul className="stats-list">
            {Object.entries(byPriority)
              .sort((a, b) => {
                const order = { high: 3, medium: 2, low: 1 };
                return order[b[0]] - order[a[0]];
              })
              .map(([priority, count]) => (
                <li key={priority}>
                  <span>{PRIORITY_LABEL[priority]}</span>
                  <span className="stat-count">{count}</span>
                </li>
              ))}
          </ul>
        </>
      )}

      {total === 0 && (
        <p className="empty-hint">Список пуст. Добавьте первый фильм во вкладке «Список».</p>
      )}
    </section>
  );
}

export default Stats;