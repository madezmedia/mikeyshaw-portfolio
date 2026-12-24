import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const ROOT = process.cwd();
const SRC_DIR = join(ROOT, 'src');
const PUBLIC_DIR = join(ROOT, 'public');

const SOURCE_EXTENSIONS = new Set(['.astro', '.ts', '.tsx', '.js', '.mjs']);
const ASSET_PATH_RE = /\/(?:images|placeholders)\/[A-Za-z0-9._/${}-]+/g;
const LEGACY_ASSETS = [
  'ez_influencer_360.png',
  'favor-ai-preview.png',
  'folana_episode_251.png',
  'mad-ez-media-logo.png',
  'mad_ez_media_mock.png',
  'mikey-shaw-old.png',
  'repubot-logo-v1.png',
  'tony_showcase.png',
  'radical-cv.png',
  'project-placeholder.svg',
];

function collectFiles(dir, extensions) {
  const results = [];
  for (const name of readdirSync(dir)) {
    const fullPath = join(dir, name);
    if (statSync(fullPath).isDirectory()) {
      results.push(...collectFiles(fullPath, extensions));
    } else if (extensions.has(extname(name))) {
      results.push(fullPath);
    }
  }
  return results;
}

const errors = [];

for (const jsonFile of ['package.json', 'tsconfig.json']) {
  try {
    JSON.parse(readFileSync(join(ROOT, jsonFile), 'utf8'));
  } catch (err) {
    errors.push(`Invalid JSON in ${jsonFile}: ${err.message}`);
  }
}

const sourceFiles = collectFiles(SRC_DIR, SOURCE_EXTENSIONS);

for (const filePath of sourceFiles) {
  const relPath = relative(ROOT, filePath);
  const content = readFileSync(filePath, 'utf8');

  for (const legacy of LEGACY_ASSETS) {
    if (content.includes(legacy)) {
      errors.push(`${relPath}: references removed legacy asset "${legacy}"`);
    }
  }

  for (const match of content.matchAll(ASSET_PATH_RE)) {
    const assetPath = match[0];
    if (assetPath.includes('${') || assetPath.includes('{')) continue;
    const publicTarget = join(PUBLIC_DIR, assetPath.slice(1));
    if (!existsSync(publicTarget)) {
      errors.push(`${relPath}: missing asset "${assetPath}" in public/`);
    }
  }
}

if (errors.length > 0) {
  for (const err of errors) {
    console.error(`lint error: ${err}`);
  }
  process.exit(1);
}

console.log(`lint passed: verified package.json, tsconfig.json, and ${sourceFiles.length} source files`);
