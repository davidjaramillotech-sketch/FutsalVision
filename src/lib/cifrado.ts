import { FORMATO_COPIA_CIFRADA, MAX_BYTES_COPIA } from "@/domain/copia";

/**
 * Hash SHA-256 y cifrado opcional con contraseña de las copias de seguridad. Solo criptografía estándar
 * de la API Web Crypto del navegador (sin algoritmos propios y sin enviar nada fuera):
 *   - Clave: PBKDF2-HMAC-SHA-256, 600 000 iteraciones, sal aleatoria de 16 bytes.
 *   - Cifrado: AES-256-GCM (autenticado), IV aleatorio de 12 bytes. Los datos asociados son una constante que fija el formato
 *     y la versión; sal, IV e iteraciones no se autentican aparte, pero cualquier cambio en ellos altera la clave y el descifrado falla.
 *   - La contraseña se normaliza (NFKC) para que una «ñ» o una «é» abran la copia aunque el teclado las genere de otra forma.
 * Una contraseña incorrecta y un archivo alterado producen el mismo fallo (GCM no los distingue).
 * Si se pierde la contraseña, la copia no se puede recuperar: no hay ninguna puerta trasera.
 */

export const ITERACIONES = 600_000;
const MIN_ITERACIONES = 100_000;
const MAX_ITERACIONES = 2_000_000;
const LARGO_SAL = 16;
const LARGO_IV = 12;
export const MIN_CONTRASENA = 8;
const ASOCIADOS = new TextEncoder().encode(`${FORMATO_COPIA_CIFRADA}:1`);

export interface CopiaCifrada {
  formato: typeof FORMATO_COPIA_CIFRADA;
  version: 1;
  kdf: { nombre: "PBKDF2"; hash: "SHA-256"; iteraciones: number; sal: string };
  cifrado: { nombre: "AES-GCM"; iv: string };
  datos: string;
}

export class ErrorCifrado extends Error {
  constructor(public codigo: "contrasena" | "formato" | "navegador", mensaje: string) {
    super(mensaje);
  }
}

const subtle = (): SubtleCrypto => {
  const s = globalThis.crypto?.subtle;
  if (!s) throw new ErrorCifrado("navegador", "Este navegador no ofrece cifrado en esta conexión (hace falta HTTPS o localhost).");
  return s;
};

const aBase64 = (bytes: Uint8Array): string => {
  let texto = "";
  for (let i = 0; i < bytes.length; i += 0x8000) texto += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(texto);
};

const deBase64 = (texto: string, campo: string): Uint8Array<ArrayBuffer> => {
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(texto)) throw new ErrorCifrado("formato", `El campo ${campo} de la copia cifrada no es válido.`);
  const binario = atob(texto);
  const bytes = new Uint8Array(new ArrayBuffer(binario.length));
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
  return bytes;
};

export async function sha256Hex(texto: string): Promise<string> {
  const resumen = await subtle().digest("SHA-256", new TextEncoder().encode(texto));
  return [...new Uint8Array(resumen)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function derivarClave(contrasena: string, sal: Uint8Array<ArrayBuffer>, iteraciones: number): Promise<CryptoKey> {
  const material = await subtle().importKey("raw", new TextEncoder().encode(contrasena.normalize("NFKC")), "PBKDF2", false, ["deriveKey"]);
  return subtle().deriveKey({ name: "PBKDF2", hash: "SHA-256", salt: sal, iterations: iteraciones }, material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

export async function cifrarTexto(texto: string, contrasena: string): Promise<CopiaCifrada> {
  if (contrasena.length < MIN_CONTRASENA) throw new ErrorCifrado("contrasena", `La contraseña debe tener al menos ${MIN_CONTRASENA} caracteres.`);
  const sal = crypto.getRandomValues(new Uint8Array(new ArrayBuffer(LARGO_SAL)));
  const iv = crypto.getRandomValues(new Uint8Array(new ArrayBuffer(LARGO_IV)));
  const clave = await derivarClave(contrasena, sal, ITERACIONES);
  const cifrado = await subtle().encrypt({ name: "AES-GCM", iv, additionalData: ASOCIADOS }, clave, new TextEncoder().encode(texto));
  return {
    formato: FORMATO_COPIA_CIFRADA,
    version: 1,
    kdf: { nombre: "PBKDF2", hash: "SHA-256", iteraciones: ITERACIONES, sal: aBase64(sal) },
    cifrado: { nombre: "AES-GCM", iv: aBase64(iv) },
    datos: aBase64(new Uint8Array(cifrado)),
  };
}

const esObjeto = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);

/** Valida la cabecera (es contenido no fiable: nunca se obedecen valores fuera de rango) y descifra. */
export async function descifrarTexto(c: unknown, contrasena: string): Promise<string> {
  if (!esObjeto(c) || c.formato !== FORMATO_COPIA_CIFRADA || c.version !== 1) throw new ErrorCifrado("formato", "La copia cifrada no tiene un formato válido o es de una versión que esta app no entiende.");
  const { kdf, cifrado, datos } = c;
  if (!esObjeto(kdf) || kdf.nombre !== "PBKDF2" || kdf.hash !== "SHA-256" || typeof kdf.sal !== "string" || typeof kdf.iteraciones !== "number") throw new ErrorCifrado("formato", "La cabecera de la copia cifrada no es válida.");
  if (!Number.isInteger(kdf.iteraciones) || kdf.iteraciones < MIN_ITERACIONES || kdf.iteraciones > MAX_ITERACIONES) throw new ErrorCifrado("formato", "Los parámetros de cifrado de la copia no son válidos.");
  if (!esObjeto(cifrado) || cifrado.nombre !== "AES-GCM" || typeof cifrado.iv !== "string" || typeof datos !== "string" || datos.length > MAX_BYTES_COPIA * 2) throw new ErrorCifrado("formato", "La copia cifrada está incompleta.");
  const sal = deBase64(kdf.sal, "sal");
  const iv = deBase64(cifrado.iv, "iv");
  if (sal.length !== LARGO_SAL || iv.length !== LARGO_IV) throw new ErrorCifrado("formato", "La cabecera de la copia cifrada no es válida.");
  const clave = await derivarClave(contrasena, sal, kdf.iteraciones);
  try {
    const plano = await subtle().decrypt({ name: "AES-GCM", iv, additionalData: ASOCIADOS }, clave, deBase64(datos, "datos"));
    return new TextDecoder("utf-8", { fatal: true }).decode(plano);
  } catch (e) {
    if (e instanceof ErrorCifrado) throw e;
    throw new ErrorCifrado("contrasena", "Contraseña incorrecta, o la copia está dañada o alterada.");
  }
}
