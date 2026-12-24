import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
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
        destination: "/services/civil-engineering",
        permanent: true,
      },
      {
        source: "/services/civil-construction",
        destination: "/services/civil-engineering",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
