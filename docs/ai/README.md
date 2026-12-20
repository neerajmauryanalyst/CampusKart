# AI design

## Comparable listing retrieval

The seller form computes TF-IDF vectors for active titles in the selected category. It lowercases tokens, drops generic terms and uses smoothed inverse document frequency. L2-normalized dot products yield cosine similarity. A different condition multiplies the score by 0.85. The system keeps up to five matches scoring at least 0.38 and suggests their median asking price. No qualifying neighbors means no recommendation. Sellers can inspect the matches and choose any valid price.

These thresholds are heuristics. Asking prices can be biased by duplicate items, seller behavior and sparse inventory. For evaluation, collect consented completed-sale prices, split by time, exclude the target listing and compare coverage and median absolute error against category medians. No real-world accuracy claim is made.

## Gemini writing assistant

The backend uses the official google-genai client. Only the title, condition, category and seller notes are sent on request. The model receives a plain-text instruction with a length limit. Its output is editable and never triggers publication. If credentials are absent or the request fails, the API identifies the template fallback. Check the model available to your account in the [Google model catalog](https://ai.google.dev/gemini-api/docs/models).

For evaluation, compare drafts with the input facts and record unsupported claims, missing disclosed defects, response time and seller edits. Include embedded instructions in test inputs. Review outputs before publishing. Do not include personal details in draft notes.
