/**
 * Extracts a Google Drive file ID from common sharing, open, uc, or lh3 URLs.
 */
export function extractGoogleDriveFileId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed);
    const host = url.hostname.toLowerCase();

    if (host.includes("drive.google.com")) {
      const pathMatch = url.pathname.match(/\/file\/d\/([^/]+)/);
      if (pathMatch?.[1]) return pathMatch[1];

      const idParam = url.searchParams.get("id");
      if (idParam) return idParam;
    }

    if (host.includes("googleusercontent.com")) {
      const lhMatch = url.pathname.match(/\/d\/([^/=]+)/);
      if (lhMatch?.[1]) return lhMatch[1];
    }
  } catch {
    return null;
  }

  return null;
}

/**
 * Converts a pasted Google Drive share link into a direct embeddable image URL,
 * or returns valid HTTP(S)/local paths directly.
 */
export function resolveProjectPhotoUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";

  const driveId = extractGoogleDriveFileId(trimmed);
  if (driveId) {
    return `https://drive.google.com/thumbnail?id=${encodeURIComponent(driveId)}&sz=w1600`;
  }

  return trimmed;
}

/**
 * Secondary direct URL format used if the primary Google Drive thumbnail request fails.
 */
export function getFallbackDrivePhotoUrl(rawUrl: string): string | null {
  const driveId = extractGoogleDriveFileId(rawUrl);
  if (!driveId) return null;
  return `https://lh3.googleusercontent.com/d/${encodeURIComponent(driveId)}=w1600`;
}
