import json
import os
import unittest
from unittest.mock import MagicMock, patch
from agent.scraper import AIScraper

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEST_DATA_FILE = os.path.join(BASE_DIR, "data", "loop_test_certifications.json")

class TestLoopUpdate(unittest.TestCase):
    def setUp(self):
        self.scraper = AIScraper()
        # Patch the DATA_FILE in the scraper module
        import agent.scraper as scraper_module
        scraper_module.DATA_FILE = TEST_DATA_FILE
        
        if os.path.exists(TEST_DATA_FILE):
            os.remove(TEST_DATA_FILE)
        with open(TEST_DATA_FILE, 'w') as f:
            json.dump({"certifications": [], "notices": []}, f)

    def tearDown(self):
        if os.path.exists(TEST_DATA_FILE):
            os.remove(TEST_DATA_FILE)

    def test_multi_iteration_loop(self):
        # Define a sequence of updates
        updates = [
            {
                "certs": [{"id": "u1", "title": "Update 1"}, {"id": "u2", "title": "Update 2"}],
                "notices": [{"title": "Notice 1", "content": "C1"}]
            },
            {
                "certs": [{"id": "u2", "title": "Update 2 Updated"}, {"id": "u3", "title": "Update 3"}],
                "notices": [{"title": "Notice 2", "content": "C2"}]
            },
            {
                "certs": [{"id": "u1", "title": "Update 1 Repeated"}, {"id": "u4", "title": "Update 4"}],
                "notices": [{"title": "Notice 3", "content": "C3"}]
            }
        ]

        for i, update in enumerate(updates):
            self.scraper.update_data(update["certs"], update["notices"])
            
            with open(TEST_DATA_FILE, 'r') as f:
                data = json.load(f)
                cert_ids = [c['id'] for c in data["certifications"]]
                # Verify that after each step, we have the cumulative unique IDs
                expected_ids = []
                for j in range(i + 1):
                    expected_ids.extend([c['id'] for c in updates[j]["certs"]])
                
                unique_expected = list(set(expected_ids))
                self.assertEqual(cert_ids, sorted(unique_expected))
                # Verify notices are always the latest batch
                self.assertEqual(data["notices"], update["notices"])

        # Final verification
        with open(TEST_DATA_FILE, 'r') as f:
            data = json.load(f)
            self.assertEqual(len(data["certifications"]), 4) # u1, u2, u3, u4
            self.assertEqual(data["notices"][0]["title"], "Notice 3")

if __name__ == "__main__":
    unittest.main()
