import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // S#139: cap Node worker pool to prevent spawn-cascade crash on heavy first-compile
  // (see technical cluster rule #13). Default is CPU count; 4 is safe for dev and build.
  experimental: {
    cpus: 4,
  },
};

export default nextConfig;
