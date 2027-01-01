"""Проверка API без изменения рабочей базы: python -m unittest -v test_api."""
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from fastapi.testclient import TestClient
from main import create_app


MOVIE = {
    "title": "Проверка",
    "category": "драма",
    "country": "Россия",
    "year": 2024,
    "priority": "medium",
}


class MovieApiTests(unittest.TestCase):
    def setUp(self):
        self.temp = TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.db = Path(self.temp.name) / "test.sqlite3"

    def test_seed_and_crud(self):
        with TestClient(create_app(self.db)) as client:
            response = client.get("/api/items")
            self.assertEqual(response.status_code, 200)
            self.assertEqual(len(response.json()), 25)
            response = client.post("/api/items", json=MOVIE)
            self.assertEqual(response.status_code, 201)
            movie = response.json()
            movie_id = movie["id"]
            self.assertGreater(movie_id, 25)
            self.assertIs(movie["done"], False)
            url = f"/api/items/{movie_id}"
            self.assertEqual(client.get(url).json(), movie)
            response = client.patch(url, json={"done": True, "title": "Изменено"})
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.json(), {**movie, "done": True, "title": "Изменено"})
            response = client.delete(url)
            self.assertEqual(response.status_code, 204)
            self.assertEqual(response.content, b"")
            self.assertEqual(client.get(url).status_code, 404)
            self.assertEqual(client.patch(url, json={"done": False}).status_code, 404)
            self.assertEqual(client.delete(url).status_code, 404)
            new_id = client.post("/api/items", json=MOVIE).json()["id"]
            self.assertGreater(new_id, movie_id)

    def test_validation(self):
        with TestClient(create_app(self.db)) as client:
            for changes in ({"title": "  "}, {"year": 1899}, {"year": "2024"},
                            {"year": 2024.5}, {"priority": "unknown"}, {"country": "unknown"},
                            {"done": "yes"}, {"id": 100}, {"title": None}):
                with self.subTest(changes=changes):
                    self.assertEqual(client.post("/api/items", json={**MOVIE, **changes}).status_code, 422)
            for changes in ({"title": None}, {"done": None}, {"year": 2200}, {"id": 99}):
                self.assertEqual(client.patch("/api/items/1", json=changes).status_code, 422)
            self.assertEqual(client.get("/api/items/999999").status_code, 404)
            self.assertEqual(client.get("/api/items").json()[0]["title"], "Властелин колец")

    def test_persistence_restart_and_empty_database(self):
        with TestClient(create_app(self.db)) as client:
            created = client.post("/api/items", json={**MOVIE, "title": "Сохранится после перезапуска"}).json()
            client.patch(f"/api/items/{created['id']}", json={"done": True})
            client.delete("/api/items/1")
        with TestClient(create_app(self.db)) as client:
            self.assertIs(client.get(f"/api/items/{created['id']}").json()["done"], True)
            self.assertEqual(client.get("/api/items/1").status_code, 404)
            for movie in client.get("/api/items").json():
                self.assertEqual(client.delete(f"/api/items/{movie['id']}").status_code, 204)
        with TestClient(create_app(self.db)) as client:
            self.assertEqual(client.get("/api/items").json(), [])

    def test_parameterized_sql_and_patch(self):
        with TestClient(create_app(self.db)) as client:
            title = "Фильм '); DROP TABLE movies; --"
            response = client.post("/api/items", json={**MOVIE, "title": title})
            self.assertEqual(response.status_code, 201)
            movie = response.json()
            self.assertEqual(movie["title"], title)
            response = client.patch(f"/api/items/{movie['id']}", json={"priority": "high"})
            self.assertEqual(response.json(), {**movie, "priority": "high"})
            self.assertEqual(len(client.get("/api/items").json()), 26)


if __name__ == "__main__":
    unittest.main()
