import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  experimental: {
    logging: {
      level: "verbose",
      fullUrl: true,
      rules: [
        {
          // Silences the harmless "INFO: Created TensorFlow Lite XNNPACK delegate for CPU."
          // message from MediaPipe that Next.js shows as an error.
          exclude: /Created TensorFlow Lite XNNPACK delegate for CPU/
        }
      ]
    },
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'i.ibb.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'i.pravatar.cc',
        port: '',
        pathname: '/**',
      }
    ],
  },
};

export default nextConfig;
