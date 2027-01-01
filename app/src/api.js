// Относительные URL: один и тот же адрес работает на компьютере и телефоне.
const API = "/api/items";

async function request(path = "", options = {}) {
  let response;
  try {
    response = await fetch(API + path, {
      cache: "no-store",
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("Нет связи с сервером. Проверьте запуск FastAPI и Vite.", { cause: error });
  }

  if (!response.ok) {
    if (response.status >= 500) {
      throw new Error(`Сервер недоступен (HTTP ${response.status}). Проверьте запуск FastAPI.`);
    }
    const body = await response.json().catch(() => null);
    if (response.status === 422) {
      const details = Array.isArray(body?.detail)
        ? body.detail.map((issue) => issue.loc?.at(-1) + ": " + issue.msg).join("; ")
        : "";
      throw new Error(`Некорректные данные (HTTP 422).${details ? " " + details : ""}`);
    }
    throw new Error(typeof body?.detail === "string" ? body.detail + ` (HTTP ${response.status})` : `Ошибка HTTP ${response.status}`);
  }
  if (response.status === 204) return null;
  try {
    return await response.json();
  } catch {
    throw new Error("Сервер вернул не JSON. Проверьте настройку Vite proxy.");
  }
}

export const getMovies = (signal) => request("", { signal });
export const addMovie = (movie) => request("", {
  method: "POST",
  body: JSON.stringify(movie),
});
export const updateMovie = (id, changes) => request(`/${id}`, {
  method: "PATCH",
  body: JSON.stringify(changes),
});
export const deleteMovie = (id) => request(`/${id}`, { method: "DELETE" });
