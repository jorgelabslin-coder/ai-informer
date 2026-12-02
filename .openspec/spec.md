# Specification: Loop Test & Daily Update Validation

## Test Suite Requirements
- **Mocking**: Use `unittest.mock` to simulate `AIScraper.fetch_certifications` and `AIScraper.fetch_notices`.
- **Data Generation**:
    - Create a set of mock certifications with:
        - Unique IDs.
        - Duplicate IDs (to test deduplication).
        - Mixture of "new" and "existing" items.
    - Create sets of mock notices for multiple update cycles.
- **Assertion Logic**:
    - Verify `certifications.json` contains all unique certifications across all updates.
    - Verify `certifications.json` does not contain duplicate IDs.
    - Verify the `notices` list contains only the entries from the *latest* update.
    - Verify the final JSON structure is valid and readable.

## Loop Test Logic
1. Initialize `certifications.json` with an empty list or initial seed data.
2. Run an iteration loop (e.g., 3-5 iterations):
    - Generate a batch of mock data for the current iteration.
    - Call the update logic.
    - Verify the file was updated.
3. Perform a final verification of the state of `certifications.json` against a pre-calculated expected outcome.

## Technical Details
- Language: Python 3
- Files to create:
    - `agent/test_scraper.py`: Unit tests for individual methods.
    - `tests/loop_test.py`: The integration loop test script.
