/**
 * lib/password.ts
 * Helper untuk hashing dan verifikasi password menggunakan bcryptjs.
 * Tidak menggunakan bcrypt native untuk menghindari build issue di Vercel Edge.
 */
import bcrypt from "bcryptjs";

const SALT_ROUNDS = 12;

/**
 * Hash plaintext password menggunakan bcrypt
 */
export async function hashPassword(plaintext: string): Promise<string> {
  return bcrypt.hash(plaintext, SALT_ROUNDS);
}

/**
 * Verifikasi plaintext password terhadap hash yang tersimpan di DB
 */
export async function verifyPassword(
  plaintext: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(plaintext, hash);
}
