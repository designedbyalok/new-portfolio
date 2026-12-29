// Players reported in the app, most reported first: bun scripts/reports.ts [--days 30]
// Reads the live database through wrangler. Player ids are private: do not share this output.
const at = process.argv.indexOf('--days'), days = Number(at > 0 ? process.argv[at + 1] : 30)
if (!(days > 0)) throw Error('--days needs a number')
const sql = `SELECT reported AS player, COUNT(DISTINCT reporter) AS people, GROUP_CONCAT(DISTINCT reason) AS reasons,
  GROUP_CONCAT(DISTINCT name) AS names, MAX(username) AS username, datetime(MAX(created_at) / 1000, 'unixepoch') AS latest
  FROM reports WHERE created_at > ${Date.now() - Math.floor(days * 86400000)} GROUP BY reported ORDER BY people DESC, latest DESC LIMIT 100`
const run = Bun.spawnSync(['node_modules/.bin/wrangler', 'd1', 'execute', 'quizdash', '--remote', '--json', '--command', sql], { cwd: import.meta.dir + '/..', stderr: 'inherit' })
if (run.exitCode) process.exit(run.exitCode)
const rows = JSON.parse(run.stdout.toString())[0].results
if (rows.length) console.table(rows)
else console.log(`No reports in the last ${days} days.`)
