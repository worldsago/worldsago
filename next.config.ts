import type { NextConfig } from 'next';

const config: NextConfig = {
  // A static site: `next build` writes plain files into out/.
  output: 'export',
  // Set when the site is served under a path, such as /worldsago.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  // `next dev` would otherwise write an AGENTS.md into the repository.
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
