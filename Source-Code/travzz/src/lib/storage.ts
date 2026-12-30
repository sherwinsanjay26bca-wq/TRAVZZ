import { promises as fs } from "node:fs";
import path from "node:path";

const dataDir = path.join(process.cwd(), "data");
const quoteFile = path.join(dataDir, "quotes.json");

export async function readQuotes<T = unknown[]>(): Promise<T> {
  try {
    const content = await fs.readFile(quoteFile, "utf8");
    return JSON.parse(content) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") console.error("Quote read failed", error);
    return [] as T;
  }
}

export async function writeQuotes<T>(quotes: T[]): Promise<void> {
  await fs.mkdir(dataDir, { recursive:true });
  const temporary = `${quoteFile}.${process.pid}.tmp`;
  await fs.writeFile(temporary, JSON.stringify(quotes, null, 2), "utf8");
  try {
    await fs.rename(temporary, quoteFile);
  } catch {
    await fs.writeFile(quoteFile, JSON.stringify(quotes, null, 2), "utf8");
  }
}
