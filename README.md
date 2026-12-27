# Daily log

Run npm start with Node 22 for an offline preview of today's UTC entry. Run node --test to exercise the update flow with a simulated API.

## Optional writes

Set TOKEN, GITHUB_USERNAME and REPO_NAME in the environment for a repository you control. Keep credentials out of Git. Run npm run daily -- --apply to append one date to daily-log.md. Repeated runs skip exact matching dates. Add --create only when you intend to create a private repository under your own account.

Earlier scheduled commands now preview until you explicitly add --apply. Tests do not contact GitHub.

## Verification

Run node --test to simulate updates. The writer preserves CRLF logs and stops on malformed Base64 or non-UTF-8 data before attempting an update.
