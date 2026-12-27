const { request } = require("./githubClient");

function toBase64Utf8(s) {
  return Buffer.from(String(s), "utf8").toString("base64");
}

function fromBase64Utf8(b64) {
  const encoded = b64.replace(/\s/g, "");
  const bytes = Buffer.from(encoded, "base64");
  if (bytes.toString("base64") !== encoded) throw new Error("Invalid log encoding");
  return new TextDecoder("utf-8", {fatal:true, ignoreBOM:true}).decode(bytes);
}

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

async function writeDailyLog() {
  const owner = process.env.GITHUB_USERNAME;
  const repo = process.env.REPO_NAME;
  if (![owner,repo].every(x => x && /^[a-z0-9_-][a-z0-9_.-]*$/i.test(x))) {
    throw new Error("Set GITHUB_USERNAME and REPO_NAME explicitly.");
  }

  const logPath = "daily-log.md";
  const date = todayIsoDate();


  let existingSha = null;
  let existingText = "";

  try {
    const existing = await request("GET", `/repos/${owner}/${repo}/contents/${encodeURIComponent(logPath)}`);
    if (!existing?.sha || existing.encoding !== "base64" || typeof existing.content !== "string") {
      throw new Error("Cannot read the existing log. Aborting update.");
    }
    existingSha = existing.sha;
    existingText = existing.content ? fromBase64Utf8(existing.content.replace(/\n/g, "")) : "";
  } catch (e) {
    if (e && e.status !== 404) throw e;
  }

  const eol = existingText.includes("\r\n") ? "\r\n" : "\n";
  const newLine = "- " + date + eol;
  const header = "# Daily Log\n\n";
  const baseText = existingText && existingText.trim() ? existingText : header;

  if (baseText.split(/\r?\n/).some(line => line.trim() === newLine.trim())) {
    return { owner, repo, path: logPath, updated: false, date };
  }

  const nextText =
    baseText.endsWith("\n") ? `${baseText}${newLine}` : `${baseText}${eol}${newLine}`;

  await request("PUT", `/repos/${owner}/${repo}/contents/${encodeURIComponent(logPath)}`, {
    message: `daily log ${date}`,
    content: toBase64Utf8(nextText),
    ...(existingSha ? { sha: existingSha } : {})
  });

  return { owner, repo, path: logPath, updated: true, date };
}

module.exports = { writeDailyLog };
