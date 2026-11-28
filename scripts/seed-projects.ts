import { getAllProjectSlugs, getProjectBySlug } from "../src/components/projects/data";
import { upsertProject } from "../src/lib/projects/repository";

async function main() {
    const slugs = getAllProjectSlugs();

    for (const slug of slugs) {
        const project = getProjectBySlug(slug);
        if (!project) throw new Error(`No project data found for ${slug}`);

        await upsertProject(project); // validates against the schema, then saves
        console.log(`Saved ${slug}`);
    }

    console.log(`Done: ${slugs.length} projects in the database.`);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});