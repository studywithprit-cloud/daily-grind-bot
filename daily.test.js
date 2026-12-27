const test = require("node:test");
const assert = require("node:assert/strict");
const {run} = require("./scripts/runDaily");

test("preview and updates with an in-memory GitHub substitute", async t => {
  process.env.GITHUB_USERNAME = "sample";
  process.env.REPO_NAME = "journal";
  process.env.TOKEN = "dummy";
  let log = "# Notes\r\n", calls = 0, writes = 0;
  t.mock.method(global, "fetch", async (url, options) => {
    calls++;
    if (options.method === "PUT") {
      writes++;
      const body = JSON.parse(options.body);
      assert.equal(body.sha,"v1");
      log = Buffer.from(body.content,"base64").toString();
    }
    return Response.json({sha:"v1",encoding:"base64",content:Buffer.from(log).toString("base64")});
  });
  assert.equal((await run([])).preview,true);
  assert.equal(calls,0);
  assert.equal((await run(["--apply"])).updated,true);
  assert.equal((await run(["--apply"])).updated,false);
  assert.equal(writes,1);
  assert.match(log, /^# Notes\r\n- \d{4}-\d{2}-\d{2}\r\n$/);
});
test("missing repository cannot be created implicitly",async t => {
  process.env.GITHUB_USERNAME = "sample";
  process.env.REPO_NAME = "journal";
  process.env.TOKEN = "dummy";
  t.mock.method(global,"fetch",async (_,opts)=>{
    assert.equal(opts.method,"GET");
    return Response.json({}, {status:404});
  });
  await assert.rejects(run(["--apply"]),/unavailable/);
});

test("invalid files never trigger writes", async t => {
  process.env.GITHUB_USERNAME = "sample";
  process.env.REPO_NAME = "journal";
  process.env.TOKEN = "dummy";
  let content, writes = 0;
  t.mock.method(global, "fetch", async (_, opts) => {
    if (opts.method !== "GET") writes++;
    return Response.json({sha:"v1",encoding:"base64",content});
  });
  for (content of ["%%%%", "/w=="]) {
    await assert.rejects(require("./scripts/writeDailyLog").writeDailyLog());
  }
  assert.equal(writes, 0);
});
