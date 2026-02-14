/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  // Add basePath for GitHub Pages
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  // Disable image optimization since we're doing static export
  images: {
    unoptimized: true,
    domains: [],
  },
  // Enable static exports
  trailingSlash: true,
};

// Proxy OpenAI API calls in dev to avoid CORS issues
// Only added in dev mode to prevent warnings with output: export
if (process.env.NODE_ENV !== "production") {
  nextConfig.rewrites = async () => [
    {
      source: "/api/openai/:path*",
      destination: "https://api.openai.com/:path*",
    },
  ];
  // Don't enforce static export in dev so rewrites work cleanly
  delete nextConfig.output;
}

export default nextConfig;
