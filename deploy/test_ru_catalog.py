"""Release checks for the Russian catalogue and its browser search data."""
import json
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]


class RussianCatalogueTests(unittest.TestCase):
    def test_navigation_and_search(self):
        for language in ("", "ar"):
            page = (ROOT / language / "index.html").read_text("utf-8")
            self.assertIn('href="/ru/">Русский</a>', page)
        lookup = json.loads((ROOT / "assets/data/ru-catalog.json").read_text("utf-8"))
        self.assertGreaterEqual(len(lookup), 170)
        self.assertEqual(len(lookup), len({item["url"] for item in lookup}))
        self.assertTrue(any("GH3161-05.21" in item["title"] for item in lookup))
        for item in lookup:
            self.assertRegex(item["url"], "^/ru/products/[a-z0-9-]+/$")
            page = (ROOT / item["url"].lstrip("/") / "index.html").read_text("utf-8")
            self.assertIn('id="zapros"', page)
            self.assertIn("data-ru-quote", page)

    def test_static_pages(self):
        titles = set()
        descriptions = set()
        self.assertTrue((ROOT / "ru/news/page/8/index.html").exists())
        for f in (ROOT / "ru").rglob("index.html"):
            text = f.read_text("utf-8")
            self.assertIn('<html lang="ru">', text)
            self.assertEqual(text.count("<h1>"), 1, f)
            self.assertNotIn("wp-content/", text)
            self.assertNotIn("pratt-oil-ru.com", text)
            self.assertNotIn("www.pratt-oil.ru", text)
            self.assertEqual(text.count("/assets/js/analytics.js"), 1)
            title = re.search(r"<title>(.+?)</title>", text)[1]
            desc = re.search(r'<meta name="description" content="([^"]+)">', text)[1]
            self.assertNotIn(title, titles, f)
            self.assertNotIn(desc, descriptions, f)
            titles.add(title)
            descriptions.add(desc)
