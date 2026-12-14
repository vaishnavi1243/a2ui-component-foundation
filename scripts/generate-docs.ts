import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderComponentDocs } from './componentDocs.ts';

writeFileSync(join(import.meta.dirname, '..', 'docs', 'components.md'), renderComponentDocs());
