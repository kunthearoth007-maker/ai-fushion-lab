/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: [
    "@arcjet/next",
    "@arcjet/analyze",
    "@arcjet/analyze-wasm",
  ],
};

export default nextConfig;