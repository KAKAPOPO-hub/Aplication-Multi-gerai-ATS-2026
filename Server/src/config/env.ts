import dotenv from "dotenv";

dotenv.config();

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (
    !secret ||
    secret.trim().length === 0 ||
    Buffer.byteLength(secret, "utf8") < 32
  ) {
    throw new Error("JWT_SECRET must contain at least 32 UTF-8 bytes");
  }

  return secret;
}
