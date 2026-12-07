/**
 * Turns photos, voice notes and PDFs into request attachments. Photos are downscaled in the
 * browser (long edge ≤ 1280 px, JPEG) before upload: faster on a slow phone, cheaper for Gemini.
 */
import { ACCEPTED_MIME, INPUT_LIMITS } from '../../shared/config/input-limits';
import type { Attachment } from '../../shared/schemas/intake';
import { PHOTO_QUALITY } from '../config/ui';

/** base64 of a blob, without the data: prefix. */
export async function toBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

/** The attachment kind for a MIME type, or undefined when it is not accepted. */
export function kindOf(mimeType: string): Attachment['kind'] | undefined {
  const base = mimeType.split(';')[0] ?? '';
  const entry = (Object.entries(ACCEPTED_MIME) as [Attachment['kind'], readonly string[]][]).find(
    ([, types]) => types.includes(base),
  );
  return entry?.[0];
}

/** Scale so the long edge fits `maxEdge`. */
export function fitWithin(
  width: number,
  height: number,
  maxEdge: number,
): { width: number; height: number } {
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

async function downscale(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const size = fitWithin(bitmap.width, bitmap.height, INPUT_LIMITS.maxImageEdgePx);
  const canvas = new OffscreenCanvas(size.width, size.height);
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, size.width, size.height);
  bitmap.close();
  return canvas.convertToBlob({ type: 'image/jpeg', quality: PHOTO_QUALITY });
}

/** Converts a picked or recorded file; resolves undefined for an unsupported or oversized file. */
export async function toAttachment(file: Blob): Promise<Attachment | undefined> {
  const kind = kindOf(file.type);
  if (!kind) return undefined;
  const blob = kind === 'image' && file instanceof File ? await downscale(file) : file;
  if (blob.size > INPUT_LIMITS.maxAttachmentBytes) return undefined;
  const mimeType =
    kind === 'image' ? blob.type || 'image/jpeg' : (file.type.split(';')[0] ?? file.type);
  return { kind, mimeType, data: await toBase64(blob) };
}
