const { request } = require("./githubClient");

async function createOrUpdateRepo(allowCreate = false) {
  const owner = process.env.GITHUB_USERNAME;
  const repo = process.env.REPO_NAME;
  if (![owner,repo].every(x => x && /^[a-z0-9_-][a-z0-9_.-]*$/i.test(x))) {
    throw new Error("Set GITHUB_USERNAME and REPO_NAME explicitly.");
  }

  try {
    await request("GET", `/repos/${owner}/${repo}`);
    return { owner, repo, created: false };
  } catch (e) {
    if (e && e.status !== 404) throw e;
  }

  if (!allowCreate) throw new Error("Repository unavailable. Check access or opt in with --create.");
  const user = await request("GET", "/user");
  if (user.login.toLowerCase() !== owner.toLowerCase()) throw new Error("Owner mismatch.");
  await request("POST", "/user/repos", {
    name: repo,
    private: true,
    auto_init: true
  });

  return { owner, repo, created: true };
}

module.exports = { createOrUpdateRepo };
