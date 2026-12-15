import { join } from 'node:path';
import type { NextConfig } from 'next';

const config: NextConfig = {
  // A static site: `next build site` writes plain files into site/out/.
  output: 'export',
  // What it tells of the animals is the application's own, from ../src.
  turbopack: { root: join(import.meta.dirname, '..') },
  agentRules: false,
  // The 404 page stands outside the two layouts, that of the bare address and that of a language.
  experimental: { agentUpgrade: false, globalNotFound: true },
};

export default config;
