// Process isolation is required: gaps mutate process globals and a shared fake Core.
// Do not parallelize their callbacks inside one process.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';

export function suiteJobs(value = process.env.CREW_TEST_JOBS) {
  // These groups fan out to native Git/Node/PowerShell processes. Four groups
  // per suite oversubscribe Windows process startup when another suite/crew is
  // active, spuriously exhausting real two-second protocol deadlines.
  if (value === undefined) return Math.min(2, os.availableParallelism());
  if (!/^[1-8]$/.test(value)) throw Error('CREW_TEST_JOBS must be an integer from 1 to 8');
  return Number(value);
}

// Node assertion diagnostics can scroll out of a deadline monitor's stdout tail.
// Retain the first error and its assertion text independently of later PASS lines.
function firstFailure(output, error, code) {
  const lines = output.trim().split(/\r?\n/);
  const start = lines.findIndex(line => /^(?:\w*Error|AssertionError)(?: \[\w+\])?:/.test(line));
  const detail = (start < 0 ? lines : lines.slice(start)).slice(0, 20);
  const stack = detail.findIndex(line => /^\s+at /.test(line));
  return (detail.slice(0, stack < 0 ? undefined : stack).join('\n').trim() || error || `exit ${code}`).slice(0, 4000);
}

export async function runGroups(names, { script, jobs = suiteJobs(), progressFile = process.env.CREW_TEST_PROGRESS_FILE,
  log = console.log, args = name => [name === 'main' ? '--main' : `--gaps=${name}`] } = {}) {
  if (!Number.isInteger(jobs) || jobs < 1 || jobs > 8) throw Error('Invalid suite concurrency');
  const started = Date.now(), records = [], active = new Map(); let next = 0;
  if (progressFile) fs.writeFileSync(progressFile, '');
  const record = entry => {
    records.push(entry);
    if (progressFile) fs.appendFileSync(progressFile, JSON.stringify(entry) + '\n');
    const running = [...active.keys()].join(', ') || 'none';
    log(`${entry.event === 'start' ? 'START' : entry.event === 'pass' ? 'PASS' : 'FAIL'}: ${entry.name === 'main' ? 'main' : `gap ${entry.name}`}${entry.seconds === undefined ? '' : ` (${entry.seconds.toFixed(3)}s)`}; running: ${running}`);
  };
  await Promise.all(Array.from({ length: Math.min(jobs, names.length) }, async () => {
    while (next < names.length) {
      const name = names[next++], at = Date.now();
      active.set(name, at); record({ event: 'start', name, at });
      const result = await new Promise(resolve => {
        let output = '', settled = false;
        const child = spawn(process.execPath, [script, ...args(name)], {
          env: { ...process.env, CREW_TEST_GROUP_CHILD: '1', CREW_TEST_PROGRESS_FILE: '' }, stdio: ['ignore', 'pipe', 'pipe'],
        });
        child.stdout.on('data', data => { output += data; }); child.stderr.on('data', data => { output += data; });
        const done = (code, error) => { if (!settled) { settled = true; resolve({ code, error, output }); } };
        child.on('error', error => done(null, error.message));
        child.on('close', (code, signal) => done(code, signal));
      });
      active.delete(name);
      if (result.output.trim()) log(result.output.trimEnd());
      record({ event: result.code === 0 ? 'pass' : 'fail', name, at: Date.now(), seconds: (Date.now() - at) / 1000,
        ...(result.error ? { error: result.error } : {}),
        ...(result.code !== 0 ? { failure: firstFailure(result.output, result.error, result.code) } : {}) });
    }
  }));
  const completed = records.filter(r => r.event !== 'start'), failures = completed.filter(r => r.event === 'fail');
  log(`Suite: ${completed.length}/${names.length} groups, ${failures.length} failed, ${((Date.now() - started) / 1000).toFixed(3)}s elapsed; ${jobs} workers`);
  log('Slowest groups: ' + [...completed].sort((a, b) => b.seconds - a.seconds).slice(0, 10).map(r => `${r.name}=${r.seconds.toFixed(3)}s`).join(', '));
  log('Failed groups: ' + (failures.map(r => `${r.name}: ${r.failure.replace(/\s+/g, ' ')}`).join('; ') || 'none'));
  return { records, failures, seconds: (Date.now() - started) / 1000 };
}
