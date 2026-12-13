import { previewHeaders } from '@draft42/convergence-kit/server';

// STATIC_EXPORT=1 writes a plain static copy to out/ (for sharing a preview without a server)
const exporting = process.env.STATIC_EXPORT === '1';

/** @type {import('next').NextConfig} */
const nextConfig = exporting
  ? { reactStrictMode: true, output: 'export', images: { unoptimized: true } }
  : {
      reactStrictMode: true,
      // the editor's preview route: noindex, and only the editor may frame it
      async headers() { return previewHeaders(); },
    };
export default nextConfig;
