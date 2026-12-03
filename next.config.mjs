import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

/** @type {(phase: string) => import('next').NextConfig} */
const nextConfig = (phase) => ({
  // Keep dev server artifacts separate from production `next build` so
  // running a build never invalidates a live `yarn dev` session.
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
  // Static export: output is plain HTML/CSS/JS, deployable to Vercel
  // as a static site, same as the current live version.
  output: 'export',
  images: { unoptimized: true },
});
export default nextConfig;
