import { fieldLabel, input } from "@/components/admin/styles";
import type { ProjectInput } from "@/lib/projects/schema";
import { blankImage } from "./draft";
import {
  IconSelect,
  ImageField,
  NumberField,
  RepeatList,
  Section,
  StringList,
  TextArea,
  TextField,
  Toggle,
} from "./primitives";
import type { SectionProps } from "./types";

type DesignSystem = NonNullable<ProjectInput["designSystem"]>;
type Platforms = NonNullable<ProjectInput["platforms"]>;
type Process = NonNullable<ProjectInput["process"]>;
type Journey = NonNullable<ProjectInput["journey"]>;
type Collaboration = NonNullable<ProjectInput["collaboration"]>;
type Impact = NonNullable<ProjectInput["impact"]>;
type Testimonial = NonNullable<ProjectInput["testimonial"]>;
type Takeaways = NonNullable<ProjectInput["takeaways"]>;

type PlatformItem = Platforms["items"][number];
type ProcessStep = Process["steps"][number];
type Milestone = Journey["milestones"][number];
type CollaborationStat = Collaboration["stats"][number];
type ImpactStat = Impact["stats"][number];
type TakeawayItem = Takeaways["items"][number];

const PLATFORM_VARIANTS = ["mobile", "tablet", "desktop"] as const;
const TONES = ["green", "blue", "pink"] as const;

// Blank values for new items and newly shown sections.
const blankDesignSystem = (): DesignSystem => ({
  title: "",
  subtitle: "",
  colors: [],
  typography: { sample: "Aa", family: "", description: "" },
  features: [],
});

const blankPlatforms = (): Platforms => ({
  title: "",
  subtitle: "",
  items: [],
});
const blankPlatformItem = (): PlatformItem => ({
  variant: "mobile",
  icon: "lightbulb",
  title: "",
  description: "",
  bullets: [],
  image: blankImage(),
});

const blankProcess = (): Process => ({ title: "", subtitle: "", steps: [] });
const blankProcessStep = (): ProcessStep => ({
  icon: "lightbulb",
  title: "",
  description: "",
  tasks: [],
});

const blankJourney = (): Journey => ({
  title: "",
  subtitle: "",
  badge: "",
  highlight: "",
  milestones: [],
});
const blankMilestone = (): Milestone => ({
  title: "",
  year: "",
  description: "",
  highlights: [],
});

const blankCollaboration = (): Collaboration => ({
  title: "",
  description: "",
  stats: [],
});
const blankCollaborationStat = (): CollaborationStat => ({
  icon: "lightbulb",
  value: "",
  label: "",
});

const blankImpact = (): Impact => ({ title: "", subtitle: "", stats: [] });
const blankImpactStat = (): ImpactStat => ({
  value: "",
  label: "",
  tone: "green",
});

const blankTestimonial = (): Testimonial => ({
  quote: "",
  rating: 5,
  author: "",
  role: "",
  initial: "",
});

const blankTakeaways = (): Takeaways => ({
  title: "",
  subtitle: "",
  items: [],
});
const blankTakeawayItem = (): TakeawayItem => ({
  icon: "lightbulb",
  title: "",
  description: "",
});

/** Dropdown for a fixed set of values. */
function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
}) {
  return (
    <label className={fieldLabel}>
      {label}
      <select
        className={input}
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
      >
        {options.map((option) => (
          <option key={option} value={option} className="bg-[#19032a]">
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

export function DesignSystemEditor({ draft, update }: SectionProps) {
  const value = draft.designSystem;
  const set = (patch: Partial<DesignSystem>) => {
    if (value) update("designSystem", { ...value, ...patch });
  };

  return (
    <Section
      title="Design system"
      description="Colours, typography and features. Optional."
      action={
        <Toggle
          label="Show"
          checked={value !== undefined}
          onChange={(on) =>
            update("designSystem", on ? blankDesignSystem() : undefined)
          }
        />
      }
    >
      {value && (
        <>
          <TextField
            label="Subtitle"
            value={value.subtitle}
            onChange={(subtitle) => set({ subtitle })}
          />
          <RepeatList
            label="Colours"
            items={value.colors}
            onChange={(colors) => set({ colors })}
            createItem={() => ({ name: "", hex: "#8e37ff" })}
            addLabel="Add colour"
            renderItem={(color, setColor) => (
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  label="Name"
                  value={color.name}
                  onChange={(name) => setColor({ ...color, name })}
                />
                <TextField
                  label="Hex"
                  value={color.hex}
                  placeholder="#8e37ff"
                  onChange={(hex) => setColor({ ...color, hex })}
                />
              </div>
            )}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <TextField
              label="Typeface sample"
              value={value.typography.sample}
              onChange={(sample) =>
                set({ typography: { ...value.typography, sample } })
              }
            />
            <TextField
              label="Font family"
              value={value.typography.family}
              onChange={(family) =>
                set({ typography: { ...value.typography, family } })
              }
            />
            <TextField
              label="Font description"
              value={value.typography.description}
              onChange={(description) =>
                set({ typography: { ...value.typography, description } })
              }
            />
          </div>
          <StringList
            label="Features"
            itemLabel="Feature"
            addLabel="Add feature"
            items={value.features}
            onChange={(features) => set({ features })}
          />
        </>
      )}
    </Section>
  );
}

export function PlatformsEditor({ draft, update }: SectionProps) {
  const value = draft.platforms;
  const set = (patch: Partial<Platforms>) => {
    if (value) update("platforms", { ...value, ...patch });
  };

  return (
    <Section
      title="Platforms"
      description="Mobile, tablet and desktop screens. Optional."
      action={
        <Toggle
          label="Show"
          checked={value !== undefined}
          onChange={(on) =>
            update("platforms", on ? blankPlatforms() : undefined)
          }
        />
      }
    >
      {value && (
        <RepeatList
          label="Platform cards"
          items={value.items}
          onChange={(items) => set({ items })}
          createItem={blankPlatformItem}
          addLabel="Add platform card"
          renderItem={(item, setItem) => (
            <>
              <div className="grid gap-4 sm:grid-cols-3">
                <SelectField
                  label="Device"
                  value={item.variant}
                  options={PLATFORM_VARIANTS}
                  onChange={(variant) => setItem({ ...item, variant })}
                />
                <IconSelect
                  label="Icon"
                  value={item.icon}
                  onChange={(icon) => setItem({ ...item, icon })}
                />
                <TextField
                  label="Title"
                  value={item.title}
                  onChange={(title) => setItem({ ...item, title })}
                />
              </div>
              <TextArea
                label="Description"
                value={item.description}
                onChange={(description) => setItem({ ...item, description })}
              />
              <StringList
                label="Bullet points"
                itemLabel="Bullet"
                addLabel="Add bullet"
                items={item.bullets}
                onChange={(bullets) => setItem({ ...item, bullets })}
              />
              <ImageField
                label="Screen image"
                value={item.image}
                onChange={(image) => setItem({ ...item, image })}
              />
            </>
          )}
        />
      )}
    </Section>
  );
}

export function ProcessEditor({ draft, update }: SectionProps) {
  const value = draft.process;
  const set = (patch: Partial<Process>) => {
    if (value) update("process", { ...value, ...patch });
  };

  return (
    <Section
      title="Process"
      description="The steps of the work. Optional."
      action={
        <Toggle
          label="Show"
          checked={value !== undefined}
          onChange={(on) => update("process", on ? blankProcess() : undefined)}
        />
      }
    >
      {value && (
        <>
          <TextField
            label="Subtitle"
            value={value.subtitle}
            onChange={(subtitle) => set({ subtitle })}
          />
          <RepeatList
            label="Steps"
            items={value.steps}
            onChange={(steps) => set({ steps })}
            createItem={blankProcessStep}
            addLabel="Add step"
            renderItem={(step, setStep) => (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <IconSelect
                    label="Icon"
                    value={step.icon}
                    onChange={(icon) => setStep({ ...step, icon })}
                  />
                  <TextField
                    label="Title"
                    value={step.title}
                    onChange={(title) => setStep({ ...step, title })}
                  />
                </div>
                <TextArea
                  label="Description"
                  value={step.description}
                  onChange={(description) => setStep({ ...step, description })}
                />
                <StringList
                  label="Tasks"
                  itemLabel="Task"
                  addLabel="Add task"
                  items={step.tasks}
                  onChange={(tasks) => setStep({ ...step, tasks })}
                />
              </>
            )}
          />
        </>
      )}
    </Section>
  );
}

export function JourneyEditor({ draft, update }: SectionProps) {
  const value = draft.journey;
  const set = (patch: Partial<Journey>) => {
    if (value) update("journey", { ...value, ...patch });
  };

  return (
    <Section
      title="Journey"
      description="Milestones along the project. Optional."
      action={
        <Toggle
          label="Show"
          checked={value !== undefined}
          onChange={(on) => update("journey", on ? blankJourney() : undefined)}
        />
      }
    >
      {value && (
        <>
          <TextField
            label="Subtitle"
            value={value.subtitle}
            onChange={(subtitle) => set({ subtitle })}
          />
          <TextField
            label="Highlight"
            value={value.highlight}
            onChange={(highlight) => set({ highlight })}
          />
          <RepeatList
            label="Milestones"
            items={value.milestones}
            onChange={(milestones) => set({ milestones })}
            createItem={blankMilestone}
            addLabel="Add milestone"
            renderItem={(milestone, setMilestone) => (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    label="Title"
                    value={milestone.title}
                    onChange={(title) => setMilestone({ ...milestone, title })}
                  />
                  <TextField
                    label="Year"
                    value={milestone.year}
                    onChange={(year) => setMilestone({ ...milestone, year })}
                  />
                </div>
                <TextArea
                  label="Description"
                  value={milestone.description}
                  onChange={(description) =>
                    setMilestone({ ...milestone, description })
                  }
                />
                <StringList
                  label="Highlights"
                  itemLabel="Highlight"
                  addLabel="Add highlight"
                  items={milestone.highlights}
                  onChange={(highlights) =>
                    setMilestone({ ...milestone, highlights })
                  }
                />
              </>
            )}
          />
        </>
      )}
    </Section>
  );
}

export function CollaborationEditor({ draft, update }: SectionProps) {
  const value = draft.collaboration;
  const set = (patch: Partial<Collaboration>) => {
    if (value) update("collaboration", { ...value, ...patch });
  };

  return (
    <Section
      title="Collaboration"
      description="Team collaboration figures. Optional."
      action={
        <Toggle
          label="Show"
          checked={value !== undefined}
          onChange={(on) =>
            update("collaboration", on ? blankCollaboration() : undefined)
          }
        />
      }
    >
      {value && (
        <>
          <TextArea
            label="Description"
            value={value.description}
            onChange={(description) => set({ description })}
          />
          <RepeatList
            label="Stats"
            items={value.stats}
            onChange={(stats) => set({ stats })}
            createItem={blankCollaborationStat}
            addLabel="Add stat"
            renderItem={(stat, setStat) => (
              <div className="grid gap-4 sm:grid-cols-3">
                <IconSelect
                  label="Icon"
                  value={stat.icon}
                  onChange={(icon) => setStat({ ...stat, icon })}
                />
                <TextField
                  label="Value"
                  value={stat.value}
                  onChange={(value) => setStat({ ...stat, value })}
                />
                <TextField
                  label="Label"
                  value={stat.label}
                  onChange={(label) => setStat({ ...stat, label })}
                />
              </div>
            )}
          />
        </>
      )}
    </Section>
  );
}

export function ImpactEditor({ draft, update }: SectionProps) {
  const value = draft.impact;
  const set = (patch: Partial<Impact>) => {
    if (value) update("impact", { ...value, ...patch });
  };

  return (
    <Section
      title="Impact"
      description="Result figures for the project. Optional."
      action={
        <Toggle
          label="Show"
          checked={value !== undefined}
          onChange={(on) => update("impact", on ? blankImpact() : undefined)}
        />
      }
    >
      {value && (
        <>
          <TextField
            label="Subtitle"
            value={value.subtitle}
            onChange={(subtitle) => set({ subtitle })}
          />
          <RepeatList
            label="Stats"
            items={value.stats}
            onChange={(stats) => set({ stats })}
            createItem={blankImpactStat}
            addLabel="Add stat"
            renderItem={(stat, setStat) => (
              <div className="grid gap-4 sm:grid-cols-3">
                <TextField
                  label="Value"
                  value={stat.value}
                  onChange={(value) => setStat({ ...stat, value })}
                />
                <TextField
                  label="Label"
                  value={stat.label}
                  onChange={(label) => setStat({ ...stat, label })}
                />
                <SelectField
                  label="Colour"
                  value={stat.tone}
                  options={TONES}
                  onChange={(tone) => setStat({ ...stat, tone })}
                />
              </div>
            )}
          />
        </>
      )}
    </Section>
  );
}

export function TestimonialEditor({ draft, update }: SectionProps) {
  const value = draft.testimonial;
  const set = (patch: Partial<Testimonial>) => {
    if (value) update("testimonial", { ...value, ...patch });
  };

  return (
    <Section
      title="Testimonial"
      description="A quote from the client. Optional."
      action={
        <Toggle
          label="Show"
          checked={value !== undefined}
          onChange={(on) =>
            update("testimonial", on ? blankTestimonial() : undefined)
          }
        />
      }
    >
      {value && (
        <>
          <TextArea
            label="Quote"
            value={value.quote}
            onChange={(quote) => set({ quote })}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Author"
              value={value.author}
              onChange={(author) => set({ author })}
            />
            <TextField
              label="Role"
              value={value.role}
              onChange={(role) => set({ role })}
            />
            <TextField
              label="Initial (shown in the avatar)"
              value={value.initial}
              onChange={(initial) => set({ initial })}
            />
            <NumberField
              label="Rating (0 to 5)"
              value={value.rating}
              min={0}
              onChange={(rating) => set({ rating })}
            />
          </div>
        </>
      )}
    </Section>
  );
}

export function TakeawaysEditor({ draft, update }: SectionProps) {
  const value = draft.takeaways;
  const set = (patch: Partial<Takeaways>) => {
    if (value) update("takeaways", { ...value, ...patch });
  };

  return (
    <Section
      title="Takeaways"
      description="Lessons from the project. Optional."
      action={
        <Toggle
          label="Show"
          checked={value !== undefined}
          onChange={(on) =>
            update("takeaways", on ? blankTakeaways() : undefined)
          }
        />
      }
    >
      {value && (
        <>
          <TextField
            label="Subtitle"
            value={value.subtitle}
            onChange={(subtitle) => set({ subtitle })}
          />
          <RepeatList
            label="Items"
            items={value.items}
            onChange={(items) => set({ items })}
            createItem={blankTakeawayItem}
            addLabel="Add takeaway"
            renderItem={(item, setItem) => (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <IconSelect
                    label="Icon"
                    value={item.icon}
                    onChange={(icon) => setItem({ ...item, icon })}
                  />
                  <TextField
                    label="Title"
                    value={item.title}
                    onChange={(title) => setItem({ ...item, title })}
                  />
                </div>
                <TextArea
                  label="Description"
                  value={item.description}
                  onChange={(description) => setItem({ ...item, description })}
                />
              </>
            )}
          />
        </>
      )}
    </Section>
  );
}
