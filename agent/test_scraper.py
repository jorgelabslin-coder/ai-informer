import unittest
import json
import os
from unittest.mock import MagicMock, patch
from agent.scraper import AIScraper

# Patching DATA_FILE to a temporary one for testing to avoid messing with production data
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEST_DATA_FILE = os.path.join(BASE_DIR, "data", "test_certifications.json")

class TestAIScraper(unittest.TestCase):
    def setUp(self):
        self.scraper = AIScraper()
        # Override the DATA_FILE in the module
        import agent.scraper as scraper_module
        scraper_module.DATA_FILE = TEST_DATA_FILE
        
        # Ensure clean state for each test
        if os.path.exists(TEST_DATA_FILE):
            os.remove(TEST_DATA_FILE)
        with open(TEST_DATA_FILE, 'w') as f:
            json.dump({"certifications": [], "notices": []}, f)

    def tearDown(self):
        if os.path.exists(TEST_DATA_FILE):
            os.remove(TEST_DATA_FILE)

    def test_update_data_deduplication(self):
        # Initial data: ["id1", "id2"]
        initial_certs = [
            {"id": "id1", "title": "Cert 1"},
            {"id": "id2", "title": "Cert 2"}
        ]
        with open(TEST_DATA_FILE, 'w') as f:
            json.dump({"certifications": initial_certs, "notices": []}, f)

        # New data: ["id2" (duplicate), "id3" (new)]
        new_certs = [
            {"id": "id2", "title": "Cert 2 Updated"},
            {"id": "id3", "title": "Cert 3"}
        ]
        new_notices = [{"title": "Notice 1", "content": "Content 1"}]

        self.scraper.update_data(new_certs, new_notices)

        with open(TEST_DATA_FILE, 'r') as f:
            data = json.load(f)

        # Assertions
        # id1 should remain, id2 should NOT be updated/duplicated, id3 should be added
        cert_ids = [c['id'] for c in data["certifications"]]
        self.assertIn("id1", cert_ids)
        self.assertIn("id3", cert_ids)
        self.assertEqual(len(cert_ids), 3)
        self.assertEqual(len(data["notices"]), 1)
        self.assertEqual(data["notices"][0]["title"], "Notice 1")

    def test_update_data_notices_overwrite(self):
        # Initial notices
        initial_notices = [{"title": "Old", "content": "Old"}]
        with open(TEST_DATA_FILE, 'w') as f:
            json.dump({"certifications": [], "notices": initial_notices}, f)

        # New notices
        new_notices = [{"title": "New", "content": "New"}]
        new_certs = []

        self.scraper.update_data(new_certs, new_notices)

        with open(TEST_DATA_FILE, 'r') as f:
            data = json.load(f)

        # Assertions
        self.assertEqual(len(data["notices"]), 1)
        self.assertEqual(data["notices"][0]["title"], "New")

if __name__ == "__main__":
    unittest.main()
