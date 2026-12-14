/**
 * Reference Secure Cloud Sync Backend Contract for SRIYA'S WORLD
 * Deploy as Vercel Functions / Express API backed by Neon Postgres or Supabase Postgres.
 *
 * Security design:
 * - Passwords hashed with Argon2id / scrypt (never plaintext).
 * - Sessions issued via `HttpOnly; Secure; SameSite=Lax` cookies (never stored in localStorage).
 * - Optimistic concurrency via `savedAt` timestamp comparison prevents older saves from overwriting newer saves.
 *
 * Endpoints expected by `src/mobile/cloudSync.ts` when `VITE_SYNC_API_URL` is configured:
 *   POST /auth/login       -> validates credentials, sets HttpOnly session cookie
 *   POST /auth/logout      -> clears session cookie
 *   GET  /saves/latest     -> returns CrossDeviceSaveBundle JSONB for authenticated userId
 *   PUT  /saves/latest     -> rejects 409 Conflict if incoming.savedAt < stored.savedAt unless force=true
 */

export interface CloudSaveTableSchema {
  user_id: string;
  schema_version: number;
  saved_at: string;
  device_label: string;
  payload_jsonb: string;
  updated_at: string;
}
