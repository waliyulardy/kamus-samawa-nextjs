/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export: output is plain HTML/CSS/JS, deployable to Vercel
  // as a static site, same as the current live version.
  output: 'export',
  images: { unoptimized: true },
};
export default nextConfig;
