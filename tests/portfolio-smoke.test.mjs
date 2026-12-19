import assert from 'node:assert/strict';
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import test from 'node:test';

const ROOT = process.cwd();
const STATIC_DIR = join(ROOT, '.vercel', 'output', 'static');
const FUNCTIONS_DIR = join(ROOT, '.vercel', 'output', 'functions');
const PAGES = [
  'index.html',
  'fractional/index.html',
  'starter-kit/index.html',
  'resume/index.html',
  'blog/index.html',
  'blog/why-multi-agent-fleets-need-shared-memory/index.html',
  'blog/production-guardrails-for-voice-ai-and-lead-forms/index.html',
];

function findVcConfigs(dir) {
  if (!existsSync(dir)) return [];
  const results = [];
  for (const name of readdirSync(dir)) {
    const fullPath = join(dir, name);
    const stat = lstatSync(fullPath);
    if (stat.isSymbolicLink()) continue;
    if (stat.isDirectory()) {
      results.push(...findVcConfigs(fullPath));
    } else if (name === '.vc-config.json') {
      results.push(fullPath);
    }
  }
  return results;
}

test('prerendered static pages exist and are non-empty', () => {
  assert.equal(existsSync(STATIC_DIR), true, 'Missing .vercel/output/static directory');
  for (const page of PAGES) {
    const fullPath = join(STATIC_DIR, page);
    assert.equal(existsSync(fullPath), true, `Missing built page: ${page}`);
    const html = readFileSync(fullPath, 'utf8');
    assert.ok(html.length > 500, `Built page ${page} is unexpectedly small`);
  }
});

test('home page contains portfolio and footer markers', () => {
  const html = readFileSync(join(STATIC_DIR, 'index.html'), 'utf8');
  assert.match(html.toLowerCase(), /mikeyshaw/);
  assert.match(html.toLowerCase(), /<footer/);
});

test('all /images/ references in built pages resolve in static output', () => {
  const imgRe = /\/images\/[A-Za-z0-9._/-]+/g;
  for (const page of PAGES) {
    const html = readFileSync(join(STATIC_DIR, page), 'utf8');
    const refs = new Set(html.match(imgRe) || []);
    for (const ref of refs) {
      const target = join(STATIC_DIR, ref.slice(1));
      assert.equal(existsSync(target), true, `${page} references missing static asset ${ref}`);
    }
  }
});

test('all Vercel serverless functions target nodejs24.x', () => {
  const configs = findVcConfigs(FUNCTIONS_DIR);
  assert.ok(configs.length > 0, 'Expected at least one .vc-config.json in .vercel/output/functions');
  for (const cfgPath of configs) {
    const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'));
    assert.equal(
      cfg.runtime,
      'nodejs24.x',
      `${relative(ROOT, cfgPath)} runtime is ${cfg.runtime}, expected nodejs24.x`
    );
  }
});

test('blog posts include BlogPosting JSON-LD and feed/sitemap routes exist', () => {
  const postHtml = readFileSync(
    join(STATIC_DIR, 'blog/why-multi-agent-fleets-need-shared-memory/index.html'),
    'utf8'
  );
  assert.match(postHtml, /"@type":"BlogPosting"/);
  assert.match(postHtml, /property="og:type" content="article"/);
  assert.match(postHtml, /application\/rss\+xml/);

  const rssPath = join(STATIC_DIR, 'rss.xml');
  assert.equal(existsSync(rssPath), true, 'Missing built rss.xml');
  const rss = readFileSync(rssPath, 'utf8');
  assert.match(rss, /<rss version="2\.0"/);
  assert.match(rss, /why-multi-agent-fleets-need-shared-memory/);

  const sitemapPath = join(STATIC_DIR, 'sitemap.xml');
  assert.equal(existsSync(sitemapPath), true, 'Missing built sitemap.xml');
  const sitemap = readFileSync(sitemapPath, 'utf8');
  assert.match(sitemap, /https:\/\/mikeyshaw\.work\/blog<\/loc>/);
  assert.match(sitemap, /https:\/\/mikeyshaw\.work\/blog\/why-multi-agent-fleets-need-shared-memory<\/loc>/);
  assert.match(sitemap, /https:\/\/mikeyshaw\.work\/blog\/production-guardrails-for-voice-ai-and-lead-forms<\/loc>/);
});
