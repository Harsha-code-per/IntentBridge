/**
 * The bridge request: whatever the user has (typed or pasted text, photos, a voice note, a PDF of
 * old reports) plus their context. Every limit comes from config/input-limits.ts.
 */
import { z } from 'zod';
import { ACCEPTED_MIME, INPUT_LIMITS } from '../config/input-limits';
import { contextSchema } from './context';

const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;

const mimeTypes = [...ACCEPTED_MIME.image, ...ACCEPTED_MIME.audio, ...ACCEPTED_MIME.document];

/** One attachment, base64-encoded without a data: prefix. */
export const attachmentSchema = z.object({
  kind: z.enum(['image', 'audio', 'document']),
  mimeType: z.enum(mimeTypes as [string, ...string[]]),
  data: z.string().min(1).max(INPUT_LIMITS.maxAttachmentBase64Chars).regex(BASE64),
});

/** POST /api/bridge body. At least some text or one attachment is required. */
export const bridgeRequestSchema = z
  .object({
    text: z.string().trim().max(INPUT_LIMITS.maxTextChars).default(''),
    attachments: z.array(attachmentSchema).max(INPUT_LIMITS.maxAttachments).default([]),
    context: contextSchema.default({ language: 'en', helper: 'bystander', setting: 'home' }),
  })
  .refine((body) => body.text.length > 0 || body.attachments.length > 0, {
    error: 'Describe what is happening, or add a photo or voice note',
    path: ['text'],
  });

/** One attachment. */
export type Attachment = z.infer<typeof attachmentSchema>;
/** A validated bridge request. */
export type BridgeRequest = z.infer<typeof bridgeRequestSchema>;
