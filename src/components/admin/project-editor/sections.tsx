import type { ProjectInput } from "@/lib/projects/schema";
import {
  ImageField,
  NumberField,
  RepeatList,
  Section,
  StringList,
  TextArea,
  TextField,
  Toggle,
} from "./primitives";
import { blankFact, defaultMobileShowcase, defaultResponsive } from "./draft";
import type { SectionProps } from "./types";
import { fieldLabel, input } from "@/components/admin/styles";

type Narrative = ProjectInput["challenge"];
type Responsive = NonNullable<ProjectInput["responsive"]>;
type MobileShowcase = NonNullable<ProjectInput["mobileShowcase"]>;

export function BasicsSection({ draft, update }: SectionProps) {
  return (
    <Section
      title="Basics"
      description="The project's web address and how it appears in search results."
    >
      <TextField
        label="URL slug (e.g. ainbondu)"
        value={draft.slug}
        onChange={(slug) => update("slug", slug)}
      />
      <TextField
        label="SEO title"
        value={draft.seo.title}
        onChange={(title) => update("seo", { ...draft.seo, title })}
      />
      <TextArea
        label="SEO description"
        value={draft.seo.description}
        onChange={(description) => update("seo", { ...draft.seo, description })}
      />
    </Section>
  );
}

export function HeroSection({ draft, update }: SectionProps) {
  const hero = draft.hero;
  const set = (patch: Partial<ProjectInput["hero"]>) =>
    update("hero", { ...hero, ...patch });

  return (
    <Section
      title="Hero"
      description="The first thing visitors see on the project page."
    >
      <TextField
        label="Badge"
        value={hero.badge}
        onChange={(badge) => set({ badge })}
      />
      <TextField
        label="Title"
        value={hero.title}
        onChange={(title) => set({ title })}
      />
      <TextField
        label="Subtitle"
        value={hero.subtitle}
        onChange={(subtitle) => set({ subtitle })}
      />
      <TextArea
        label="Description"
        value={hero.description}
        onChange={(description) => set({ description })}
      />
      <ImageField
        label="Hero image"
        value={hero.image}
        onChange={(image) => set({ image })}
      />
    </Section>
  );
}

export function FactsSection({ draft, update }: SectionProps) {
  const meta = draft.meta;

  return (
    <Section
      title="Fact cards"
      description="Short highlights shown under the hero. Optional."
      action={
        <Toggle
          label="Show"
          checked={meta !== undefined}
          onChange={(on) => update("meta", on ? [blankFact()] : undefined)}
        />
      }
    >
      {meta && (
        <RepeatList
          items={meta}
          onChange={(next) => update("meta", next)}
          createItem={blankFact}
          addLabel="Add fact card"
          renderItem={(fact, setFact) => (
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField
                label="Emoji"
                value={fact.emoji}
                onChange={(emoji) => setFact({ ...fact, emoji })}
              />
              <TextField
                label="Label"
                value={fact.label}
                onChange={(label) => setFact({ ...fact, label })}
              />
              <TextField
                label="Value"
                value={fact.value}
                onChange={(value) => setFact({ ...fact, value })}
              />
            </div>
          )}
        />
      )}
    </Section>
  );
}

export function NarrativeSection({
  draft,
  update,
  field,
  sectionTitle,
  sectionDescription,
}: SectionProps & {
  field: "challenge" | "solution";
  sectionTitle: string;
  sectionDescription: string;
}) {
  const card: Narrative = draft[field];
  const set = (patch: Partial<Narrative>) =>
    update(field, { ...card, ...patch });

  return (
    <Section title={sectionTitle} description={sectionDescription}>
      <StringList
        label="Paragraphs"
        itemLabel="Paragraph"
        addLabel="Add paragraph"
        multiline
        items={card.paragraphs}
        onChange={(paragraphs) => set({ paragraphs })}
      />
    </Section>
  );
}

export function ResponsiveSection({ draft, update }: SectionProps) {
  const value = draft.responsive;

  const setImage = (image: Responsive["image"]) => {
    if (value) update("responsive", { ...value, image });
  };

  return (
    <Section
      title="Responsive showcase"
      description="The image shown across screen sizes. Optional."
      action={
        <Toggle
          label="Show"
          checked={value !== undefined}
          onChange={(on) =>
            update("responsive", on ? defaultResponsive() : undefined)
          }
        />
      }
    >
      {value && (
        <ImageField label="Image" value={value.image} onChange={setImage} />
      )}
    </Section>
  );
}

export function MobileShowcaseSection({ draft, update }: SectionProps) {
  const value = draft.mobileShowcase;

  const set = (patch: Partial<MobileShowcase>) => {
    if (value) update("mobileShowcase", { ...value, ...patch });
  };

  return (
    <Section
      title="Mobile showcase"
      description="Phone screens shown on the project page. Optional."
      action={
        <Toggle
          label="Show"
          checked={value !== undefined}
          onChange={(on) =>
            update("mobileShowcase", on ? defaultMobileShowcase() : undefined)
          }
        />
      }
    >
      {value && (
        <>
          <TextField
            label="Title"
            value={value.title}
            onChange={(title) => set({ title })}
          />
          <ImageField
            label="Screen image"
            value={value.image}
            onChange={(image) => set({ image })}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Width (px)"
              value={value.width}
              onChange={(width) => set({ width })}
            />
            <NumberField
              label="Height (px)"
              value={value.height}
              onChange={(height) => set({ height })}
            />
          </div>
        </>
      )}
    </Section>
  );
}
type Listing = NonNullable<ProjectInput["listing"]>;

const CATEGORY_OPTIONS: Listing["category"][] = [
  "Design",
  "Marketing",
  "Development",
  "Content",
];

export function ListingSection({ draft, update }: SectionProps) {
  const listing: Listing = draft.listing ?? {
    title: "",
    description: "",
    category: "Design",
    tags: [],
    order: 0,
  };

  const set = (patch: Partial<Listing>) =>
    update("listing", { ...listing, ...patch });

  return (
    <Section
      title="Work page card"
      description="How this project appears on the Our Projects page. Leave the title empty to hide it from that page."
    >
      <TextField
        label="Card title"
        value={listing.title}
        onChange={(title) => set({ title })}
      />
      <TextArea
        label="Card description"
        value={listing.description}
        onChange={(description) => set({ description })}
      />
      <label className={fieldLabel}>
        Category
        <select
          className={input}
          value={listing.category}
          onChange={(event) =>
            set({ category: event.target.value as Listing["category"] })
          }
        >
          {CATEGORY_OPTIONS.map((category) => (
            <option key={category} value={category} className="bg-[#19032a]">
              {category}
            </option>
          ))}
        </select>
      </label>
      <StringList
        label="Tags"
        itemLabel="Tag"
        addLabel="Add tag"
        items={listing.tags}
        onChange={(tags) => set({ tags })}
      />
      <NumberField
        label="Position (lower numbers appear first)"
        value={listing.order ?? 0}
        min={0}
        onChange={(order) => set({ order })}
      />
    </Section>
  );
}
