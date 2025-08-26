import * as bcrypt from 'bcrypt';
import * as nodeCrypto from 'crypto';

/**
 * Gera hash (bcrypt) para senhas, códigos, tokens etc.
 */
export async function hashString(value: string, saltRounds = 10): Promise<string> {
  return bcrypt.hash(value, saltRounds);
}

/**
 * Compara texto com hash (bcrypt).
 */
export async function compareHash(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/**
 * Gera código de 6 dígitos como string ("123456").
 */
export function generate6DigitCode(): string {
  // Usa randomInt para evitar vieses e conversões inseguras
  return nodeCrypto.randomInt(100000, 1000000).toString();
}

/**
 * Compara duas strings em tempo (quase) constante.
 * Útil quando você já **não** está usando bcrypt e precisa evitar ataques de timing.
 */
export function safeEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  if (aBuf.length !== bBuf.length) return false;
  return nodeCrypto.timingSafeEqual(aBuf, bBuf);
}

/**
 * Exemplo de HMAC (caso queira assinar tokens próprios ou gerar IDs verificáveis).
 */
export function hmacSha256(message: string, secret: string): string {
  return nodeCrypto.createHmac('sha256', secret).update(message).digest('hex');
}
