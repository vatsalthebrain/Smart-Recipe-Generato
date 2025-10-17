/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['assets.clarifai.com', 'huggingface.co']
  }
};
module.exports = nextConfig;
