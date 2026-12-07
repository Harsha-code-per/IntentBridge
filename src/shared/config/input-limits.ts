/**
 * Input limits shared by the browser form, the request schema and the server body limit, so the
 * client can never send what the server will refuse.
 */

const KIB = 1_024;
const MIB = KIB * KIB;
/** base64 grows data by 4/3. */
const BASE64_RATIO = 4 / 3;

/** What one bridge request may carry. */
export const INPUT_LIMITS = {
  maxTextChars: 8_000,
  maxAttachments: 3,
  maxAttachmentBytes: 4 * MIB,
  maxAttachmentBase64Chars: Math.ceil(4 * MIB * BASE64_RATIO),
  maxVoiceSeconds: 30,
  maxImageEdgePx: 1_280,
  maxOnsetMinutes: 7 * 24 * 60,
  maxEvidenceChars: 240,
  /** Most medicines, allergies or conditions read from one message. */
  maxListItems: 12,
} as const;

/** Media types accepted for photos, voice notes and documents. */
export const ACCEPTED_MIME = {
  image: ['image/jpeg', 'image/png', 'image/webp'],
  audio: ['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/wav'],
  document: ['application/pdf'],
} as const;
