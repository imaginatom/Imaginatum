/** @type {import('next').NextConfig} */
const nextConfig = {
  // The site is the proof of work. Type errors must fail the build, not be hidden.
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
