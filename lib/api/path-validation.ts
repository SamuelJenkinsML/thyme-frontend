const SAFE_SEGMENT = /^[A-Za-z0-9._:-]+$/;

/**
 * Reject path traversal, blank segments, or characters outside a strict URL
 * identifier set before interpolating path parameters into an upstream URL.
 */
export function validatePathSegments(segments: string[] | undefined): boolean {
  if (!segments || segments.length === 0) return true;
  return segments.every(
    (seg) =>
      seg.length > 0 &&
      seg.length <= 160 &&
      seg !== "." &&
      seg !== ".." &&
      SAFE_SEGMENT.test(seg),
  );
}
