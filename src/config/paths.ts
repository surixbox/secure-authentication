import path from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
// `src/config` in development and `dist/src/config` after compilation.
export const PROJECT_ROOT = path.resolve(currentDir, '..', '..');

export const VIEWS_DIR = path.join(PROJECT_ROOT, 'views');
export const PUBLIC_DIR = path.join(PROJECT_ROOT, 'public');
