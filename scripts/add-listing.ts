import { CARD_COPY } from "../src/components/work/data";
import { db } from "../src/lib/db";

type Row = { id: number; slug: string; content: string };

function main() {
  const rows = db
    .prepare("SELECT id, slug, content FROM projects")
    .all() as Row[];
  const update = db.prepare("UPDATE projects SET content = ? WHERE id = ?");

  let updated = 0;
  let skipped = 0;

  db.transaction(() => {
    for (const row of rows) {
      const content = JSON.parse(row.content);

      // Never overwrite a listing that's already there, so admin edits are kept.
      const position = CARD_COPY.findIndex((card) => card.slug === row.slug);
      if (content.listing || position === -1) {
        skipped++;
        continue;
      }

      const card = CARD_COPY[position];
      content.listing = {
        title: card.title,
        description: card.description,
        category: card.category,
        tags: card.tags,
        order: position,
      };

      update.run(JSON.stringify(content), row.id);
      updated++;
    }
  })();

  console.log(
    `Added listing copy to ${updated} projects (${skipped} skipped).`,
  );
}

main();
