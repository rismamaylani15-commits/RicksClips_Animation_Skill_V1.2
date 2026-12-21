// Runs the phases in order and stops at the first phase that fails (a phase only runs once the one before passed).
// Usage: xvfb-run -a node tests/run.mjs [lastPhase] [firstPhase]
import fs from 'node:fs';
import { rel } from './common.mjs';
const last = Number(process.argv[2] ?? 99), first = Number(process.argv[3] ?? 1); // first > 1 only for re-running one phase while working on it
const report = [];
for (let n = first; n <= last; n++) {
  const file = new URL(`./phase${n}.mjs`, import.meta.url);
  if (!fs.existsSync(file)) break;
  const out = rel(`out/phase${n}`); fs.mkdirSync(out, { recursive: true });
  const t0 = Date.now();
  let results;
  try { results = await (await import(file)).default(out); } catch (e) { results = [{ name: 'phase ran', ok: false, detail: String(e.stack ?? e) }]; }
  const ok = results.every((r) => r.ok);
  report.push({ phase: n, ok, seconds: (Date.now() - t0) / 1000, results });
  console.log(`\nPhase ${n}: ${ok ? 'PASS' : 'FAIL'} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  for (const r of results) console.log(`  ${r.ok ? 'ok  ' : 'FAIL'} ${r.name}: ${r.detail ?? ''}`);
  fs.writeFileSync(`${out}/result.json`, JSON.stringify(results, null, 2));
  if (!ok) { console.log(`\nStopped: phase ${n} must pass before phase ${n + 1}.`); break; }
}
fs.writeFileSync(rel('out/test_report.json'), JSON.stringify(report, null, 2));
process.exit(report.every((r) => r.ok) ? 0 : 1);
