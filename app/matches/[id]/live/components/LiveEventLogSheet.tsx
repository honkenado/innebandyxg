import { formatStrengthState } from "@/features/matches/lib/strength-state";

import { getSituationLabel, shortenLabel } from "../lib/live-utils";
import type {
  ShotEventRow,
  SituationEventRow,
  SituationTypeRow,
} from "../lib/live-types";

type Props = {
  isOpen: boolean;
  events: SituationEventRow[];
  shots: ShotEventRow[];
  situationTypes: SituationTypeRow[];
  teamName: string;
  awayName: string;
  deletingItemId: string | null;
  onClose: () => void;
  onDeleteSituation: (eventId: string) => void;
  onDeleteShot: (shotId: string) => void;
};

type LogRow =
  | {
      kind: "situation";
      id: string;
      createdAt: string;
      teamLabel: string;
      title: string;
      subtitle: string[];
      notes: string | null;
      deleteLabel: string;
    }
  | {
      kind: "shot";
      id: string;
      createdAt: string;
      teamLabel: string;
      title: string;
      subtitle: string[];
      notes: string | null;
      deleteLabel: string;
    };

export default function LiveEventLogSheet({
  isOpen,
  events,
  shots,
  situationTypes,
  teamName,
  awayName,
  deletingItemId,
  onClose,
  onDeleteSituation,
  onDeleteShot,
}: Props) {
  if (!isOpen) return null;

  const eventsById = new Map(events.map((event) => [event.id, event]));

  const logRows: LogRow[] = [
    ...events.map<LogRow>((event) => {
      const teamLabel = event.team_side === "away" ? awayName : teamName;
      const situationLabel = shortenLabel(
        getSituationLabel(event.situation_type_key, situationTypes)
      );

      return {
        kind: "situation",
        id: event.id,
        createdAt: event.created_at,
        teamLabel,
        title: `${teamLabel} – ${situationLabel}`,
        subtitle: [
          "Situation",
          `Period ${event.period}`,
          `+${Number(event.xg_value).toFixed(2)} xG`,
        ],
        notes: event.notes,
        deleteLabel: "Radera",
      };
    }),
    ...shots.map<LogRow>((shot) => {
      const teamLabel = shot.team_side === "away" ? awayName : teamName;
      const linkedSituation = shot.situation_event_id
        ? eventsById.get(shot.situation_event_id)
        : null;

      const baseLabel = linkedSituation
        ? shortenLabel(
            getSituationLabel(linkedSituation.situation_type_key, situationTypes)
          )
        : shot.strength_state === "power_play"
          ? "PP-skott"
          : "Skott";

      const shotResultLabel = formatShotResult(shot.shot_result);
      const shotTypeLabel = shot.shot_type?.trim() || null;

      return {
        kind: "shot",
        id: shot.id,
        createdAt: shot.created_at,
        teamLabel,
        title: `${teamLabel} – ${baseLabel} • ${shotResultLabel}`,
        subtitle: [
          "Skott",
          `Period ${shot.period}`,
          formatStrengthState(shot.strength_state ?? "even_strength"),
          shotTypeLabel ?? "Ingen skottyp",
          shot.x !== null && shot.y !== null
            ? `X ${shot.x.toFixed(1)} / Y ${shot.y.toFixed(1)}`
            : "Ingen position",
        ],
        notes: shot.notes,
        deleteLabel: "Radera",
      };
    }),
  ].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-[#020817]/70 backdrop-blur-md"
        onClick={onClose}
      />

      <div className="fixed inset-x-0 bottom-0 z-50 max-h-[80vh] overflow-hidden rounded-t-[2rem] border-t border-white/10 bg-[linear-gradient(180deg,rgba(11,24,48,0.98)_0%,rgba(7,17,31,0.98)_100%)] shadow-2xl lg:left-auto lg:right-6 lg:top-24 lg:bottom-6 lg:w-[460px] lg:max-h-none lg:rounded-[2rem] lg:border lg:border-white/10">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#dbe8ff]/42">
              Loggar
            </p>
            <h3 className="text-lg font-semibold text-white">Senaste händelser</h3>
          </div>

          <button
            onClick={onClose}
            className="rounded-2xl border border-white/10 bg-white/[0.05] px-3 py-2 text-sm text-white/80 transition hover:border-cyan-300/30 hover:bg-cyan-400/10 hover:text-white"
          >
            Stäng
          </button>
        </div>

        <div className="max-h-[calc(80vh-88px)] overflow-y-auto px-4 py-4 lg:max-h-[calc(100%-88px)]">
          {logRows.length === 0 ? (
            <div className="rounded-[24px] border border-dashed border-white/10 bg-black/15 p-4 text-sm text-[#dbe8ff]/55">
              Inga loggar ännu.
            </div>
          ) : (
            <div className="grid gap-3">
              {logRows.map((row) => (
                <div
                  key={`${row.kind}-${row.id}`}
                  className="rounded-[24px] border border-white/10 bg-white/[0.04] p-3 shadow-[0_12px_24px_rgba(0,0,0,0.16)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {row.title}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-2 text-xs text-white/50">
                        {row.subtitle.map((item) => (
                          <span
                            key={`${row.kind}-${row.id}-${item}`}
                            className={
                              item === "Situation"
                                ? "rounded-full border border-cyan-300/15 bg-cyan-400/10 px-2.5 py-1 text-cyan-100"
                                : item === "Skott"
                                  ? "rounded-full border border-lime-300/15 bg-lime-400/10 px-2.5 py-1 text-lime-100"
                                  : "rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[#dbe8ff]/62"
                            }
                          >
                            {item}
                          </span>
                        ))}
                      </div>

                      {row.notes ? (
                        <p className="mt-3 text-xs leading-5 text-[#dbe8ff]/60">
                          {row.notes}
                        </p>
                      ) : null}
                    </div>

                    <button
                      onClick={() =>
                        row.kind === "situation"
                          ? onDeleteSituation(row.id)
                          : onDeleteShot(row.id)
                      }
                      disabled={deletingItemId === row.id}
                      className="shrink-0 rounded-2xl border border-red-400/25 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-100 transition hover:border-red-300/35 hover:bg-red-500/15 disabled:opacity-50"
                    >
                      {deletingItemId === row.id ? "Raderar..." : row.deleteLabel}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function formatShotResult(result: ShotEventRow["shot_result"]) {
  switch (result) {
    case "goal":
      return "Mål";
    case "saved":
      return "Räddning";
    case "missed":
      return "Utanför";
    case "blocked":
      return "Blockat";
    default:
      return "Skott";
  }
}