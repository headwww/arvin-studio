import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = fileURLToPath(new URL('..', import.meta.url));
const packageManager = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';
const packDirectory = mkdtempSync(join(tmpdir(), 'arvin-ui-pack-'));

// These entries are browser bundles or stylesheets, not typed JS module entrypoints.
const nonTypedEntries = [
  '@arvin-studio/ui/dist/as_ui.js',
  '@arvin-studio/ui/dist/as_ui.esm.js',
  '@arvin-studio/ui/dist/as_ui-with-locales.js',
  '@arvin-studio/ui/dist/as_ui-with-locales.esm.js',
  '@arvin-studio/ui/dist/reset.css',
  '@arvin-studio/ui/dist/as_ui.css',
];

try {
  console.log('Packing @arvin-studio/ui...');
  const pack = spawnSync(packageManager, ['pack', '--pack-destination', packDirectory], {
    cwd: packageRoot,
    encoding: 'utf8',
    shell: process.platform === 'win32',
  });

  if (pack.status !== 0) {
    process.stderr.write(pack.stdout ?? '');
    process.stderr.write(pack.stderr ?? '');
    process.exitCode = pack.status ?? 1;
  } else {
    const tarball = readdirSync(packDirectory).find(file => file.endsWith('.tgz'));
    if (!tarball) {
      throw new Error('No package tarball was produced.');
    }

    console.log('Checking packed types with AreTheTypesWrong (ESM-only profile)...');
    const attw = spawnSync(
      packageManager,
      [
        'exec',
        'attw',
        join(packDirectory, tarball),
        '--profile',
        'esm-only',
        '--exclude-entrypoints',
        ...nonTypedEntries,
      ],
      {
        cwd: packageRoot,
        stdio: 'inherit',
        shell: process.platform === 'win32',
      },
    );
    process.exitCode = attw.status ?? 1;
  }
} finally {
  rmSync(packDirectory, { recursive: true, force: true });
}
