import type { NextConfig } from 'next';

const config: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  // Fotos y archivos suben por acciones de servidor.
  experimental: { serverActions: { bodySizeLimit: '12mb' } },
};
export default config;
