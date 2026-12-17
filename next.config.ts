import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      { source: "/about-us", destination: "/about", permanent: true },
      { source: "/contact-us", destination: "/contact", permanent: true },
      { source: "/our-team", destination: "/team", permanent: true },
      { source: "/residential", destination: "/services/residential", permanent: true },
      { source: "/commercial", destination: "/services/commercial", permanent: true },
      { source: "/interior-design", destination: "/services/interior-design", permanent: true },
      {
        source: "/civil-construction",
        destination: "/services/civil-construction",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
