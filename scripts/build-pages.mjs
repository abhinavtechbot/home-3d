import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const THREE_DIR = path.join(ROOT_DIR, 'node_modules', 'three');

const VENDOR_FILES = [
  ['build/three.module.min.js', 'vendor/three/build/three.module.min.js'],
  ['examples/jsm/controls/OrbitControls.js', 'vendor/three/examples/jsm/controls/OrbitControls.js'],
];

/**
 * Copy a single vendored Three.js file into dist/, failing loudly if missing.
 */
async function copyVendorFile(srcRel, destRel) {
  const srcPath = path.join(THREE_DIR, srcRel);
  const destPath = path.join(DIST_DIR, destRel);
  try {
    await fs.access(srcPath);
  } catch {
    throw new Error(`Missing required Three.js file: ${srcPath}`);
  }
  await fs.mkdir(path.dirname(destPath), { recursive: true });
  await fs.copyFile(srcPath, destPath);
}

/**
 * Build the static GitHub Pages bundle in dist/.
 */
async function build() {
  await fs.rm(DIST_DIR, { recursive: true, force: true });
  await fs.cp(PUBLIC_DIR, DIST_DIR, { recursive: true });

  for (const [srcRel, destRel] of VENDOR_FILES) {
    await copyVendorFile(srcRel, destRel);
  }

  await fs.writeFile(path.join(DIST_DIR, 'CNAME'), 'susa.abhinav.tech\n', 'utf8');
  await fs.writeFile(path.join(DIST_DIR, '.nojekyll'), '', 'utf8');
  console.log(`Built static GitHub Pages bundle at ${DIST_DIR}`);
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
