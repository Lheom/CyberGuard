/**
 * Web Crypto API native wrapper for browser-side SHA-256 computation.
 * Fully compliant with Section 5 (UC-C2 Step 3) specifications.
 */
export async function computeSHA256(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const hash = await crypto.subtle.digest('SHA-256', buf);
  const sha256Hash = Array.from(new Uint8Array(hash))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
  return sha256Hash;
}
