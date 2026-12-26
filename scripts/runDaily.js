const { createOrUpdateRepo } = require("./createOrUpdateRepo");
const { writeDailyLog } = require("./writeDailyLog");

async function run(args = process.argv.slice(2)) {
  if (args.some(arg => !["--apply", "--create"].includes(arg))) throw new Error("Unknown option");
  if (!args.includes("--apply")) {
    return {preview:true, entry:"- " + new Date().toISOString().slice(0,10)};
  }
  await createOrUpdateRepo(args.includes("--create"));
  return writeDailyLog();
}

if (require.main === module) {
  run().then(console.log).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
module.exports = {run};
