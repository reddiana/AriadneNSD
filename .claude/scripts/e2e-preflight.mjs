// Checks whether this PC has room for the E2E run (Playwright) and recommends a worker count.
// Run before every `pnpm e2e`:  node .claude/scripts/e2e-preflight.mjs   (add --json for one JSON line)
//
// How a side session (회의실) uses it:
//   1. Run this script before `pnpm e2e`.
//   2. Exit code 0 (ok): run `pnpm e2e` as is (Playwright's default workers).
//   3. Exit code 2 (warn): in that same session, ask the maintainer with AskUserQuestion, showing the measured
//      values and the choices (workers 1 / workers 2 / default / wait and measure again, the recommended one first),
//      and send a PushNotification so the maintainer notices. Tell the hub only "답 기다림".
//      Then run the chosen one:  pnpm e2e --workers=N   (e.g. `pnpm e2e --workers=1`).
//      `pnpm e2e` is `pnpm --filter @ariadne-nsd/web e2e` = `playwright test`, so the extra argument reaches
//      Playwright (src/package.json, src/apps/web/package.json). The worker count only sets how many tests run at the
//      same time; the same tests run either way.
// Exit code 1: the check itself failed.
import { execFileSync } from 'node:child_process';
import { cpus, freemem, loadavg, platform, totalmem } from 'node:os';

// Thresholds: first values, adjust by comparing with CI.
const okMaxCpuPercent = 30;
const okMinFreeGB = 6;
const heavyCpuPercent = 50;
const heavyFreeGB = 4;
const samples = 3;
const sampleGapMs = 1000;

const asJson = process.argv.includes('--json');
const isWindows = platform() === 'win32';
const gb = (bytes) => Math.round((bytes / 1024 ** 3) * 10) / 10;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function powershell(command) {
  return execFileSync('powershell', ['-NoProfile', '-Command', command], { encoding: 'utf8', timeout: 20000 }).trim();
}

async function measureCpu() {
  if (!isWindows) return Math.round((loadavg()[0] / cpus().length) * 100);
  const values = [];
  for (let i = 0; i < samples; i++) {
    if (i > 0) await sleep(sampleGapMs);
    const value = Number(powershell('(Get-CimInstance Win32_Processor | Measure-Object LoadPercentage -Average).Average'));
    if (Number.isFinite(value)) values.push(value);
  }
  if (values.length === 0) throw new Error('CPU load could not be read');
  return Math.round(values.reduce((a, b) => a + b, 0) / values.length);
}

/** @returns {{testProcs: number, browserProcs: number}} */
function countProcesses() {
  if (isWindows) {
    const script = [
      "$n = @(Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | Where-Object { $_.ProcessId -ne " + process.pid + " -and $_.ParentProcessId -ne " + process.pid + " -and $_.CommandLine -match 'playwright|vitest' }).Count",
      "$b = @(Get-CimInstance Win32_Process | Where-Object { $_.Name -match '^(chrome|chromium|headless_shell|chrome-headless-shell)\\.exe$' }).Count",
      'Write-Output "$n $b"',
    ].join('; ');
    const [n, b] = powershell(script).split(/\s+/).map(Number);
    return { testProcs: n || 0, browserProcs: b || 0 };
  }
  const lines = execFileSync('ps', ['-eo', 'pid,args'], { encoding: 'utf8' }).split('\n');
  let testProcs = 0;
  let browserProcs = 0;
  for (const line of lines) {
    const pid = Number(line.trim().split(/\s+/)[0]);
    if (pid === process.pid) continue;
    if (/node/.test(line) && /playwright|vitest/.test(line)) testProcs++;
    if (/chrome|chromium|headless_shell/.test(line)) browserProcs++;
  }
  return { testProcs, browserProcs };
}

try {
  const cpu = await measureCpu();
  const { testProcs, browserProcs } = countProcesses();
  const freeGB = gb(freemem());
  const totalGB = gb(totalmem());
  const cores = cpus().length;

  const ok = testProcs === 0 && cpu < okMaxCpuPercent && freeGB > okMinFreeGB;
  let recommendedWorkers = 'default';
  if (!ok) recommendedWorkers = testProcs > 0 ? 'wait' : cpu > heavyCpuPercent || freeGB < heavyFreeGB ? 1 : 2;
  const status = ok ? 'ok' : 'warn';

  if (asJson) {
    console.log(JSON.stringify({ status, cpu, freeGB, totalGB, cores, testProcs, browserProcs, recommendedWorkers }));
  } else {
    const label = { default: '기본', wait: '기다림' }[recommendedWorkers] ?? `워커 ${recommendedWorkers}`;
    console.log(`PC 상태: CPU ${cpu}% · 메모리 여유 ${freeGB}/${totalGB}GB · 코어 ${cores} · 다른 테스트 ${testProcs}개 · 브라우저 ${browserProcs}개`);
    console.log(`판정: ${ok ? '충분' : '불충분'} → 추천 워커: ${label}`);
  }
  process.exit(ok ? 0 : 2);
} catch (error) {
  console.error(`e2e-preflight 실패: ${error.message}`);
  process.exit(1);
}
