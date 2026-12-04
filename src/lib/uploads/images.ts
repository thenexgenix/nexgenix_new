import { spawn } from "node:child_process";
import sharp from "sharp";

export type ImageKind = "jpeg" | "png" | "webp" | "avif" | "svg";

const MAX_WIDTH = 2400;
const MAX_INPUT_PIXELS = 40_000_000;
const RENDER_TIMEOUT_MS = 60_000;

/** Identifies the image type from its first bytes. The file name is ignored. */
export function detectImageKind(buffer: Buffer): ImageKind | null {
  if (buffer.length < 12) return null;

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff)
    return "jpeg";

  const pngSignature = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  ]);
  if (buffer.subarray(0, 8).equals(pngSignature)) return "png";

  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }

  const brand = buffer.subarray(8, 12).toString("ascii");
  if (
    buffer.subarray(4, 8).toString("ascii") === "ftyp" &&
    (brand === "avif" || brand === "avis")
  ) {
    return "avif";
  }

  const head = buffer
    .subarray(0, 4096)
    .toString("utf8")
    .replace(/^\uFEFF/, "")
    .trimStart();
  if (
    head.startsWith("<svg") ||
    (head.startsWith("<?xml") && /<svg[\s>]/i.test(head))
  ) {
    return "svg";
  }

  return null;
}

/**
 * Blocks XML entity declarations, the one SVG feature used for attacks on
 * XML parsers. Other SVG content is harmless here: the file is drawn to pixels
 * and the SVG itself is never served.
 */
export function assertSafeSvg(source: string): void {
  if (/<!entity/i.test(source) || /<!doctype[^>]*\[/i.test(source)) {
    throw new Error(
      "This SVG contains XML entity declarations, which aren't allowed. Re-export it from Figma.",
    );
  }
}

/**
 * Gives the root <svg> an explicit width and height taken from its viewBox.
 * Figma exports sometimes use percentages or omit the size, which the renderer
 * can't resolve.
 */
function normalizeRootSize(source: string): string {
  const rootTag = source.match(/<svg\b[^>]*>/i)?.[0];
  if (!rootTag) return source;

  const viewBox = rootTag.match(/\sviewBox\s*=\s*["']([^"']+)["']/i)?.[1];
  if (!viewBox) return source;

  const [, , width, height] = viewBox
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  if (!(width > 0 && height > 0)) return source;

  const cleaned = rootTag
    .replace(/\swidth\s*=\s*["'][^"']*["']/i, "")
    .replace(/\sheight\s*=\s*["'][^"']*["']/i, "");
  const sized = cleaned.replace(
    /<svg\b/i,
    `<svg width="${width}" height="${height}"`,
  );

  return source.replace(rootTag, sized);
}

/** Runs in a separate Node process: reads an SVG from stdin, writes a PNG to stdout. */
const RENDER_SCRIPT = `
const chunks = [];
process.stdin.on("data", (chunk) => chunks.push(chunk));
process.stdin.on("end", () => {
  const { Resvg } = require("@resvg/resvg-js");
  const svg = Buffer.concat(chunks).toString("utf8");
  const png = new Resvg(svg, { fitTo: { mode: "width", value: ${MAX_WIDTH} } }).render().asPng();
  process.stdout.write(png);
});
`;

/**
 * Draws an SVG to PNG in a child process. The renderer is native code and can
 * crash or hang on unusual files; running it separately means a bad file fails
 * alone instead of taking down the migration or the dev server.
 */
function rasterizeSvg(input: Buffer): Promise<Buffer> {
  const source = normalizeRootSize(input.toString("utf8"));
  assertSafeSvg(source);

  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ["-e", RENDER_SCRIPT], {
      stdio: ["pipe", "pipe", "pipe"],
    });

    const timer = setTimeout(() => child.kill(), RENDER_TIMEOUT_MS);
    const stdout: Buffer[] = [];
    let stderr = "";

    child.stdout.on("data", (chunk: Buffer) => stdout.push(chunk));
    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString("utf8");
    });
    // If the child exits early, writing to its stdin fails. Ignore that; the close handler reports the real error.
    child.stdin.on("error", () => {});
    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });

    child.on("close", (code, signal) => {
      clearTimeout(timer);
      const png = Buffer.concat(stdout);
      if (code === 0 && png.length > 0) {
        resolve(png);
        return;
      }

      let reason: string;
      if (signal) {
        reason = "drawing it took longer than 60 seconds";
      } else if (stderr.includes("panicked")) {
        reason = "the renderer crashed on this file";
      } else {
        reason =
          stderr
            .split("\n")
            .find((line) => line.trim().length > 0)
            ?.trim() ?? "unknown error";
      }

      reject(
        new Error(
          `This SVG could not be drawn (${reason}). Re-export it from Figma with a fixed frame size and text converted to outlines.`,
        ),
      );
    });

    child.stdin.end(source);
  });
}

/** Returns an optimized WebP. Metadata is removed and the width is capped. */
export async function convertToWebp(
  input: Buffer,
  kind: ImageKind,
): Promise<Buffer> {
  const source = kind === "svg" ? await rasterizeSvg(input) : input;

  return sharp(source, { limitInputPixels: MAX_INPUT_PIXELS })
    .rotate()
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();
}
