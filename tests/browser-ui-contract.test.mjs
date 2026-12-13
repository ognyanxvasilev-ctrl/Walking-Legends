import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const page = await readFile(new URL("../index.html", import.meta.url), "utf8");

test("browser UI exposes an accessible live connection warning", () => {
  assert.match(page, /id="connectionBanner"[^>]*role="status"[^>]*aria-live="polite"/);
});

test("browser UI offers location refresh and a confirmed local reset action", () => {
  assert.match(page, /id="locationRefreshButton"[^>]*onclick="refreshLocation\(\)"/);
  assert.match(page, /id="resetProgressButton"[^>]*onclick="resetLocalProgress\(\)"/);
  assert.match(page, /function resetLocalProgress\(\).*window\.confirm/s);
});


test("place details expose vetted historical source links safely", () => {
  assert.match(page, /function historicalSourcesMarkup\(place\)/);
  assert.match(page, /Sources &amp; further reading/);
  assert.match(page, /rel="noopener noreferrer"/);
  assert.match(page, /historicalSourcesMarkup\(currentPlace\)/);
});


test("browser UI offers private local progress backup and confirmed restore", () => {
  assert.match(page, /id="downloadProgressButton"[^>]*onclick="downloadProgressBackup\(\)"/);
  assert.match(page, /id="progressBackupInput"[^>]*type="file"[^>]*accept="application\/json,\.json"/);
  assert.match(page, /function importProgressBackup\(file\).*window\.confirm/s);
  assert.match(page, /Nothing is sent to a server/);
});


test("browser UI offers explicit foreground-only live discovery scanning", () => {
  assert.match(page, /id="liveScanButton"[^>]*aria-pressed="false"[^>]*onclick="startLiveScanning\(\)"/);
  assert.match(page, /id="stopLiveScanButton"[^>]*onclick="stopLiveScanning\(\)"[^>]*hidden/);
  assert.match(page, /function startLiveScanning\(\)[\s\S]*navigator\.geolocation\.watchPosition/);
  assert.match(page, /function showTab\(id\)\{if\(id!=="explore"\)stopLiveScanning\(true\)/);
  assert.match(page, /function resetLocalProgress\(\)[\s\S]*stopLiveScanning\(true\)/);
});
