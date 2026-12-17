import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // Không lộ công nghệ server qua header X-Powered-By.
  poweredByHeader: false,
};

export default nextConfig;
