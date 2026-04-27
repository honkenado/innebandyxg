"use client";

import { useMemo, useState } from "react";
import { LINEUP_TEMPLATES } from "@/features/formations/lib/lineup-templates";
import { createDefaultFormationSlots } from "@/features/formations/lib/formation-presets";
import type {
  FormationSlot,
  SavedFormation,
} from "@/features/formations/types/formations";

type Player = {
  id: string;
  display_name: string;
  jersey_number: number | null;
  position?: string | null;
};

type LineupDraft = {
  templateKey: string;
  name: string;
  type: string;
  strengthState: string | null;
  slots: FormationSlot[];
};

export default function LineupBuilder({
  teamId,
  players,
  savedFormations,
}: {
  teamId: string;
  players: Player[];
  savedFormations: SavedFormation[];
}) {
  const [activeKey, setActiveKey] = useState(LINEUP_TEMPLATES[0].key);
  const [mobileOpenSection, setMobileOpenSection] = useState<
  "templates" | "positions" | "players"
>("templates");
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
const [saveMessage, setSaveMessage] = useState("");

const [drafts, setDrafts] = useState<LineupDraft[]>(() =>
  LINEUP_TEMPLATES.map((template) => {
    const saved = savedFormations.find(
      (formation) => formation.name === template.name
    );

    return {
      templateKey: template.key,
      name: template.name,
      type: template.type,
      strengthState: template.strengthState,
      slots:
        saved?.slots && saved.slots.length > 0
          ? saved.slots
          : createDefaultFormationSlots(template.type),
    };
  })
);
const [dirtyKeys, setDirtyKeys] = useState<string[]>([]);
const [savedAt, setSavedAt] = useState<string | null>(null);
  const activeDraft = useMemo(
    () => drafts.find((draft) => draft.templateKey === activeKey),
    [drafts, activeKey]
  );
  const selectedSlot =
  activeDraft?.slots.find((slot) => slot.id === selectedSlotId) ??
  activeDraft?.slots[0] ??
  null;

function setSlotPlayer(slotId: string, playerId: string) {
  setDrafts((current) =>
    current.map((draft) =>
      draft.templateKey !== activeKey
        ? draft
        : {
            ...draft,
            slots: draft.slots.map((slot) =>
              slot.id === slotId ? { ...slot, playerId } : slot
            ),
          }
    )
  );

  setDirtyKeys((current) =>
    current.includes(activeKey) ? current : [...current, activeKey]
  );
}
const activeTemplate = LINEUP_TEMPLATES.find(
  (template) => template.key === activeKey
);

const usedPlayerIdsInSameStrength = new Set(
  drafts
    .filter((draft) => {
      const template = LINEUP_TEMPLATES.find(
        (item) => item.key === draft.templateKey
      );

      return template?.strengthState === activeTemplate?.strengthState;
    })
    .flatMap((draft) => draft.slots.map((slot) => slot.playerId))
    .filter((value): value is string => Boolean(value))
);
async function saveAllLineups() {
  try {
    setSaving(true);
    setSaveMessage("");

    const res = await fetch("/api/formations/save-lineups", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        teamId,
        drafts,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      setSaveMessage(data.error || "Kunde inte spara.");
      return;
    }

    setDirtyKeys([]);
    setSaveMessage("Uppställningar sparade.");
  } catch {
    setSaveMessage("Något gick fel.");
  } finally {
    setSaving(false);
  }
}
  return (
    <section className="fb-card p-4 sm:p-5">
      <h2 className="text-xl font-semibold">Ny uppställningsbyggare</h2>
      <div className="mt-4 grid grid-cols-3 gap-1.5 lg:hidden">
  {[
    { key: "templates", label: "Mallar" },
    { key: "positions", label: "Positioner" },
    { key: "players", label: "Spelare" },
  ].map((item) => (
    <button
      key={item.key}
      type="button"
      onClick={() =>
        setMobileOpenSection(
          item.key as "templates" | "positions" | "players"
        )
      }
      className={`rounded-2xl border px-2 py-2 text-xs font-semibold transition ${
        mobileOpenSection === item.key
          ? "border-cyan-300/60 bg-cyan-300/15 text-white"
          : "border-white/10 bg-white/[0.04] text-white/65"
      }`}
    >
      {item.label}
    </button>
  ))}
</div>
      

      <div
  className={`mt-4 grid gap-2 sm:grid-cols-4 ${
    mobileOpenSection === "templates" ? "grid" : "hidden lg:grid"
  }`}
>
        {LINEUP_TEMPLATES.map((template) => (
          <button
            key={template.key}
            type="button"
            onClick={() => {
  setActiveKey(template.key);
  setMobileOpenSection("positions");
}}
            className={`rounded-2xl border px-3 py-3 text-left text-sm font-semibold transition ${
  activeKey === template.key
    ? "border-cyan-300/60 bg-cyan-300/15 text-white"
    : dirtyKeys.includes(template.key)
    ? "border-orange-300/40 bg-orange-400/10 text-orange-100"
    : "border-white/10 bg-white/[0.04] text-white/75"
}`}
          >
            {template.name}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
  <div
  className={`fb-soft p-4 ${
    mobileOpenSection === "positions" ? "block" : "hidden lg:block"
  }`}
>
    <p className="text-sm fb-muted">Positioner</p>

    <div className="mt-3 grid gap-2">
      {activeDraft?.slots.map((slot) => (
        <button
  key={slot.id}
  type="button"
  onClick={() => {
    setSelectedSlotId(slot.id);
    setMobileOpenSection("players");
  }}
  className={`rounded-xl border px-3 py-3 text-left text-sm transition ${
    selectedSlot?.id === slot.id
      ? "border-cyan-300/70 bg-cyan-300/15"
      : slot.playerId
      ? "border-emerald-300/35 bg-emerald-400/10"
      : "border-white/10 bg-white/[0.04]"
  }`}
>
  {(() => {
    const player = players.find((item) => item.id === slot.playerId);

    return (
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-white/55">
            {slot.roleKey.replaceAll("_", " ")}
          </p>

          <p
            title={player?.display_name}
            className={`mt-1 truncate text-sm font-semibold ${
              player ? "text-white" : "text-white/45"
            }`}
          >
            {player
              ? `${player.jersey_number ? `#${player.jersey_number} ` : ""}${
                  player.display_name
                }`
              : "Ingen spelare vald"}
          </p>
        </div>

        {player && (
          <span className="shrink-0 rounded-full bg-emerald-400/15 px-2 py-1 text-[10px] font-bold uppercase text-emerald-100">
            Fylld
          </span>
        )}
      </div>
    );
  })()}
</button>
      ))}
    </div>
  </div>

  <div
  className={`fb-soft p-4 ${
    mobileOpenSection === "players" ? "block" : "hidden lg:block"
  }`}
>
    <p className="text-sm fb-muted">Välj spelare</p>

    <h3 className="mt-1 font-semibold">
      {selectedSlot?.roleKey ?? "Ingen position vald"}
    </h3>

    <div className="mt-3 grid gap-2 sm:grid-cols-2">
      {players.map((player) => {
  const isUsed =
    usedPlayerIdsInSameStrength.has(player.id) &&
    selectedSlot?.playerId !== player.id;

  const isSelected = selectedSlot?.playerId === player.id;

  return (
    <button
      key={player.id}
      type="button"
      onClick={() => {
        if (!selectedSlot || isUsed) return;
        setSlotPlayer(selectedSlot.id, player.id);
setMobileOpenSection("positions");
      }}
      disabled={!selectedSlot || isUsed}
      className={`rounded-xl border px-3 py-2 text-left text-sm transition disabled:cursor-not-allowed disabled:opacity-40 ${
        isSelected
          ? "border-cyan-300/60 bg-cyan-300/15 text-white"
          : isUsed
          ? "border-white/5 bg-white/[0.02] text-white/45"
          : "border-white/10 bg-white/[0.04] text-white hover:border-cyan-300/35 hover:bg-white/[0.06]"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate">
          {player.jersey_number ? `#${player.jersey_number} ` : ""}
          {player.display_name}
        </span>

        {isSelected && (
          <span className="text-[10px] font-semibold uppercase text-cyan-200">
            vald
          </span>
        )}

        {isUsed && (
          <span className="text-[10px] font-semibold uppercase text-white/45">
            använd
          </span>
        )}
      </div>
    </button>
  );
})}
    </div>
  </div>
</div>
<div className="mt-5">
  <button
    type="button"
    onClick={saveAllLineups}
    disabled={saving}
    className="fb-btn fb-btn-primary w-full justify-center"
  >
    {saving ? "Sparar..." : "Spara alla uppställningar"}
  </button>

  {saveMessage && (
    <p className="mt-2 text-sm fb-muted">{saveMessage}</p>
  )}
</div>
    </section>
  );
}