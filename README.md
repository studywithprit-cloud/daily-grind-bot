# Daily Log Automation

Create or update a repository and write a dated log entry through the GitHub API.

**Node.js · GitHub API**

## How it works

`scripts/runDaily.js` coordinates the repository and log helpers. Inspect `scripts/githubClient.js` for how the application sends requests.

## Inspect the project

For a read-only code check, use Node.js without providing credentials.

```powershell
node --check scripts/runDaily.js
node --check scripts/createOrUpdateRepo.js
node --check scripts/writeDailyLog.js
```

## What to check

Read the sequence of calls in `scripts/runDaily.js` and verify the intended destination before enabling any job.

## Scope and limitations

The live entry point can create a repository and commit changes. No workflow is included in this copy. Keep `TOKEN` outside Git and verify `GITHUB_USERNAME` and `REPO_NAME` before any authorized use.
