## Tasks
### [ ] Task 1: Create Unit Tests for Scraper
Create `agent/test_scraper.py` to test the core logic of `AIScraper.update_data`. This includes verifying deduplication and notice overwriting.
- **Dependencies**: None.

### [ ] Task 2: Implement Mocking Utility
Create a utility within the test suite to mock the network-bound fetch methods, allowing the test suite to run without real internet access.
- **Dependencies**: Task 1.

### [ ] Task 3: Create Loop Test Script
Create `tests/loop_test.py` to perform a multi-iteration update test. This script should:
1. Clear or initialize `data/certifications.json`.
2. Run a loop of updates with various mock datasets.
3. Assert the final state of the data file.
- **Dependencies**: Task 2.

### [ ] Task 4: Execute & Verify
Run all tests and provide a summary of the results. If any failures occur, debug and fix the logic in `agent/scraper.py`.
- **Dependencies**: Task 3.
