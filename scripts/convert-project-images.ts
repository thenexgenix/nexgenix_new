import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { db } from "../src/lib/db";
import { convertToWebp, detectImageKind } from "../src/lib/uploads/images";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const UPLOAD_DIR = path.join(PUBLIC_DIR, "uploads", "projects");

type ImageObject = { src: string | null; alt: string };

/** Finds every image object whose src is a local /projects/ path, at any depth. */
function collectLocalImages(
  node: unknown,
  found: ImageObject[] = [],
): ImageObject[] {
  if (Array.isArray(node)) {
    node.forEach((item) => collectLocalImages(item, found));
  } else if (node && typeof node === "object") {
    const obj = node as Record<string, unknown>;
    if (typeof obj.src === "string" && obj.src.startsWith("/projects/")) {
      found.push(obj as ImageObject);
    }
    Object.values(obj).forEach((value) => collectLocalImages(value, found));
  }
  return found;
}

async function main() {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });

  const rows = db.prepare("SELECT id, slug, content FROM projects").all() as {
    id: number;
    slug: string;
    content: string;
  }[];
  const save = db.prepare(
    "UPDATE projects SET content = ?, updated_at = datetime('now') WHERE id = ?",
  );

  const converted = new Map<string, string>(); // same file used twice is converted once
  const problems: string[] = [];

  for (const row of rows) {
    const content = JSON.parse(row.content);

    for (const image of collectLocalImages(content)) {
      const sourcePath = image.src as string;

      if (!converted.has(sourcePath)) {
        const file = path.join(PUBLIC_DIR, sourcePath);
        if (!fs.existsSync(file)) {
          problems.push(`${row.slug}: file not found, ${sourcePath}`);
          continue;
        }

        try {
          const input = fs.readFileSync(file);
          const kind = detectImageKind(input);
          if (!kind) throw new Error("not a supported image");

          const output = await convertToWebp(input, kind);
          const fileName = `${randomUUID()}.webp`;
          fs.writeFileSync(path.join(UPLOAD_DIR, fileName), output);
          converted.set(sourcePath, `/uploads/projects/${fileName}`);
        } catch (error) {
          problems.push(
            `${row.slug}: ${sourcePath}, ${error instanceof Error ? error.message : "failed"}`,
          );
          continue;
        }
      }

      image.src = converted.get(sourcePath) ?? sourcePath;
    }

    save.run(JSON.stringify(content), row.id);
  }

  console.log(`Converted ${converted.size} images.`);
  if (problems.length > 0) {
    console.log("Not converted (left as they were):");
    problems.forEach((problem) => console.log(`  ${problem}`));
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
