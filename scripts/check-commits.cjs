const { execFileSync } = require('node:child_process')
const { readFileSync } = require('node:fs')

function check(message, label) {
  const prefix = /^(feat|fix|design|refactor|docs|test|chore|chore\(release\)): \S/
  const attribution = /^(?:co-authored-by:|generated (?:by|with) )[^\r\n]*(?:claude|anthropic|codex|openai|copilot|gemini|chatgpt)/im
  if (!prefix.test(message) || attribution.test(message)) {
    console.error(`${label}: use an English subject with a project prefix and omit AI attribution. See AGENTS.md.`)
    process.exitCode = 1
  }
}

const [, , mode, value] = process.argv
if (mode === '--file') {
  check(readFileSync(value, 'utf8'), 'Commit')
} else {
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trimEnd()
  let range = mode || 'HEAD'
  if (mode === '--event') {
    const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'))
    const pr = event.pull_request
    if (pr) check(pr.title, 'Pull request title')
    range = pr ? `${pr.base.sha}..${pr.head.sha}` :
      /^0+$/.test(event.before) ? event.after : `${event.before}..${event.after}`
  }
  const log = git('log', '--format=%H%x00%B', '-z', ...(range === 'HEAD' ? ['-1'] : []), range, '--')
  const fields = log.split('\0')
  for (let i = 0; i + 1 < fields.length; i += 2) check(fields[i + 1], fields[i])
}
