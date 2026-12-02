# Proposal: Loop Test & Daily Update Validation

## Goal
Validate the reliability and data integrity of the `ai_informer` daily update mechanism.

## Context
The `ai_informer/agent/scraper.py` script handles the daily update by fetching certifications and notices. 
- Certifications are deduplicated by `id`.
- Notices are overwritten by the latest batch.

We need to ensure that repeated updates (simulating a loop or continuous execution) do not cause data loss, incorrect deduplication, or corruption of the `certifications.json` file.

## Success Criteria
- A comprehensive test suite that validates the `update_data` logic.
- A loop test that confirms the final state of `certifications.json` matches the expected cumulative data after multiple successful updates.
- Clear logs showing the progression of the test.
