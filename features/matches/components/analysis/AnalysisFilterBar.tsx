type FilterOption = {
  value: string;
  label: string;
};

type Props = {
  teamName: string;
  awayName: string;

  teamFilter: string;
  periodFilter: string;
  strengthFilter: string;
  resultFilter: string;
  situationFilter: string;

  situationOptions: FilterOption[];

  onTeamFilterChange: (value: string) => void;
  onPeriodFilterChange: (value: string) => void;
  onStrengthFilterChange: (value: string) => void;
  onResultFilterChange: (value: string) => void;
  onSituationFilterChange: (value: string) => void;
};

export default function AnalysisFilterBar({
  teamName,
  awayName,
  teamFilter,
  periodFilter,
  strengthFilter,
  resultFilter,
  situationFilter,
  situationOptions,
  onTeamFilterChange,
  onPeriodFilterChange,
  onStrengthFilterChange,
  onResultFilterChange,
  onSituationFilterChange,
}: Props) {
  return (
    <div className="grid grid-cols-2 gap-2 md:flex md:flex-wrap">
      <FilterSelect
        label="Lag"
        value={teamFilter}
        onChange={onTeamFilterChange}
        options={[
          { value: "all", label: "Alla" },
          { value: "home", label: teamName },
          { value: "away", label: awayName },
        ]}
      />

      <FilterSelect
        label="Period"
        value={periodFilter}
        onChange={onPeriodFilterChange}
        options={[
          { value: "all", label: "Alla" },
          { value: "1", label: "P1" },
          { value: "2", label: "P2" },
          { value: "3", label: "P3" },
          { value: "4", label: "ÖT" },
        ]}
      />

      <FilterSelect
        label="Styrka"
        value={strengthFilter}
        onChange={onStrengthFilterChange}
        options={[
          { value: "all", label: "Alla" },
          { value: "even_strength", label: "5v5" },
          { value: "power_play", label: "PP" },
          { value: "box_play", label: "BP" },
{ value: "four_on_four", label: "4v4" },
        ]}
      />

      <FilterSelect
        label="Avslut"
        value={resultFilter}
        onChange={onResultFilterChange}
        options={[
          { value: "all", label: "Alla" },
          { value: "goal", label: "Mål" },
          { value: "saved", label: "Räddning" },
          { value: "missed", label: "Utanför" },
          { value: "blocked", label: "Blockat" },
        ]}
      />

      <div className="col-span-2 md:min-w-[220px]">
        <FilterSelect
          label="Situation"
          value={situationFilter}
          onChange={onSituationFilterChange}
          options={[{ value: "all", label: "Alla" }, ...situationOptions]}
        />
      </div>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: FilterOption[];
}) {
  return (
    <label className="block md:min-w-[130px]">
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#dbe8ff]/42">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="fb-select text-sm"
      >
        {options.map((option) => (
          <option key={`${label}-${option.value}`} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}