const DEFAULT_PRODUCTION_URL = "https://sunshine-infra-website.vercel.app";

export function getSiteBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured && configured !== "") {
    return configured.replace(/\/+$/, "");
  }
  const prodHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (prodHost && prodHost !== "") {
    return `https://${prodHost.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }
  return DEFAULT_PRODUCTION_URL;
}
