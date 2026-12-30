/**
 * Prints /spec-sheet to public/downloads/guntur-mirchi-spec-sheet.pdf.
 * Start the site first (`npm run dev` or `npm start`), then run `npm run spec-sheet`.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const url = `${process.env.SITE_ORIGIN ?? 'http://localhost:3107'}/spec-sheet`;
const root = path.resolve(import.meta.dirname, '..');
const chrome = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((file) => file && existsSync(file));
if (!chrome) throw new Error('Set CHROME_PATH to a Chrome or Edge program');

const html = await (await fetch(url)).text();
const version = html.match(/data-version="([0-9a-f]+)"/)?.[1];
if (!version) throw new Error(`No spec sheet at ${url}`);

const profile = mkdtempSync(path.join(os.tmpdir(), 'spec-sheet-'));
const pdf = path.join(root, 'public/downloads/guntur-mirchi-spec-sheet.pdf');
try {
  execFileSync(chrome, [
    '--headless=new',
    '--disable-gpu',
    `--user-data-dir=${profile}`,
    '--virtual-time-budget=8000',
    '--no-pdf-header-footer',
    `--print-to-pdf=${pdf}`,
    url,
  ]);
} finally {
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
const open = (html.match(/\[CONFIRM/g) ?? []).length;
writeFileSync(path.join(root, 'content/spec-sheet.json'), `${JSON.stringify({ version, unconfirmed: open > 0 }, null, 2)}\n`);
console.log(`Spec sheet ${version} saved.${open ? ' It still has facts marked CONFIRM.' : ''}`);
