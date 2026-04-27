
import type {
  FormationType,
  StrengthState,
} from "@/features/formations/types/formations";


export type FormationTemplate = {
  name: string;
  type: FormationType;
  strengthState: StrengthState | null;
};

type TemplateGroup = {
  title: string;
  description: string;
  templates: FormationTemplate[];
};

const TEMPLATE_GROUPS: TemplateGroup[] = [
  {
    title: "5v5",
    description: "Ordinarie femmor",
    templates: [
      { name: "Femma 1", type: "standard", strengthState: "5v5" },
      { name: "Femma 2", type: "standard", strengthState: "5v5" },
      { name: "Femma 3", type: "standard", strengthState: "5v5" },
    ],
  },
  {
    title: "5v4",
    description: "Powerplay",
    templates: [
      { name: "PP1", type: "powerplay", strengthState: "5v4" },
      { name: "PP2", type: "powerplay", strengthState: "5v4" },
      { name: "PP3", type: "powerplay", strengthState: "5v4" },
    ],
  },
  {
    title: "4v5",
    description: "Boxplay",
    templates: [
      { name: "BP1", type: "boxplay", strengthState: "4v5" },
      { name: "BP2", type: "boxplay", strengthState: "4v5" },
      { name: "BP3", type: "boxplay", strengthState: "4v5" },
    ],
  },
  {
    title: "Special",
    description: "Egen variant",
    templates: [
      { name: "4v4 1", type: "custom", strengthState: null },
      { name: "6v5 1", type: "powerplay", strengthState: "6v5" },
      { name: "Tom bur", type: "custom", strengthState: "empty_net" },
    ],
  },
];

type Props = {
  activeName?: string | null;
  onSelect: (template: FormationTemplate) => void;
};

export default function FormationTemplatePicker({
  activeName,
  onSelect,
}: Props) {
  return (
    <section className="fb-card p-4 sm:p-5">
      <div>
        <h2 className="text-lg font-semibold">Skapa från mall</h2>
        <p className="mt-1 text-sm fb-muted">
          Välj vilken uppställning du vill skapa och fyll sedan i spelarna.
        </p>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {TEMPLATE_GROUPS.map((group) => (
          <div
            key={group.title}
            className="rounded-2xl border border-white/10 bg-white/[0.035] p-3"
          >
            <div>
              <p className="text-sm font-semibold text-white">{group.title}</p>
              <p className="mt-0.5 text-xs fb-muted">{group.description}</p>
            </div>

            <div className="mt-3 grid gap-1.5">
              {group.templates.map((template) => {
                const isActive = activeName === template.name;

                return (
                  <button
                    key={`${group.title}-${template.name}`}
                    type="button"
                    onClick={() => onSelect(template)}
                    className={`rounded-xl border px-3 py-2 text-left text-sm font-semibold transition ${
                      isActive
                        ? "border-cyan-300/60 bg-cyan-300/15 text-white"
                        : "border-white/10 bg-white/[0.04] text-white/80 hover:border-cyan-300/35 hover:bg-cyan-300/10"
                    }`}
                  >
                    {template.name}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}