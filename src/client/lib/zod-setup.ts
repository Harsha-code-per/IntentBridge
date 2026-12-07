/**
 * zod compiles validators with `new Function` unless told not to, which the strict CSP blocks.
 * Imported first by every module that validates, so it runs before any schema is used.
 */
import { z } from 'zod';

z.config({ jitless: true });
