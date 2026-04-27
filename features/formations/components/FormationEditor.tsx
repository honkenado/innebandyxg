"use client";
import FormationTemplatePicker from "@/features/formations/components/FormationTemplatePicker";
import type { FormationTemplate } from "@/features/formations/components/FormationTemplatePicker";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import FormationBoard from "@/features/formations/components/FormationBoard";
import {
  FORMATION_TYPE_OPTIONS,
  STRENGTH_STATE_OPTIONS,
  createDefaultFormationSlots,
  getFormationTypeFromStrengthState,
} from "@/features/formations/lib/formation-presets";
import {
  getFormationRoleFullLabel,
  getFormationTypeLabel,
  getPlayerName,
  getStrengthStateLabel,
  sortFormationSlots,
} from "@/features/formations/lib/formation-utils";
import {
  FormationDraft,
  FormationPlayer,
  FormationSlot,
  FormationType,
  SavedFormation,
  StrengthState,
} from "@/features/formations/types/formations";

type FormationEditorProps = {
  teamId: string;
  players: FormationPlayer[];
  formations: SavedFormation[];
};

export default function FormationEditor({
  teamId,
  players,
  formations,
}: FormationEditorProps) {
  const router = useRouter();
  const supabase = createClient();

 const [draft, setDraft] = useState<FormationDraft>(() =>
  createEmptyDraft(teamId, "standard")
);
const [selectedSlotId, setSelectedSlotId] = useState<string | null>(
  draft.slots[0]?.id ?? null
);
const [saving, setSaving] = useState(false);
const [deleting, setDeleting] = useState(false);
const [message, setMessage] = useState<string | null>(null);
const [showMobileDetails, setShowMobileDetails] = useState(false);

  const activePlayers = useMemo(
    () =>
      players
        .filter((player) => player.is_active)
        .sort((a, b) => {
          const numberA = a.jersey_number ?? 999;
          const numberB = b.jersey_number ?? 999;

          if (numberA !== numberB) return numberA - numberB;
          return a.display_name.localeCompare(b.display_name, "sv");
        }),
    [players]
  );

  const selectedSlot = draft.slots.find((slot) => slot.id === selectedSlotId);
  const usedPlayerIds = new Set(
  draft.slots
    .map((slot) => slot.playerId)
    .filter((value): value is string => Boolean(value))
);
  const selectedPlayerName = selectedSlot
    ? getPlayerName(players, selectedSlot.playerId)
    : null;

  function startNewFormation(type: FormationType = "standard") {
    const nextDraft = createEmptyDraft(teamId, type);
    setDraft(nextDraft);
    setSelectedSlotId(nextDraft.slots[0]?.id ?? null);
    setMessage(null);
  }
function applyTemplate(template: FormationTemplate) {
  const nextSlots = createDefaultFormationSlots(template.type);

  setDraft({
    id: null,
    teamId,
    name: template.name,
    description: "",
    type: template.type,
    strengthState: template.strengthState,
    sortOrder: 0,
    slots: nextSlots,
  });

  setSelectedSlotId(nextSlots[0]?.id ?? null);
  setMessage(null);
}
  function loadFormation(formation: SavedFormation) {
    const slots =
      formation.slots.length > 0
        ? formation.slots
        : createDefaultFormationSlots(formation.type);

    setDraft({
      id: formation.id,
      teamId: formation.teamId,
      name: formation.name,
      description: formation.description ?? "",
      type: formation.type,
      strengthState: formation.strengthState,
      sortOrder: formation.sortOrder,
      slots,
    });
    setSelectedSlotId(slots[0]?.id ?? null);
    setMessage(null);
  }

  function updateDraft(partial: Partial<FormationDraft>) {
    setDraft((current) => ({
      ...current,
      ...partial,
    }));
  }

  function handleTypeChange(type: FormationType) {
    const shouldResetSlots = draft.id === null;

    setDraft((current) => ({
      ...current,
      type,
      strengthState:
        type === "standard"
          ? "5v5"
          : type === "powerplay"
          ? "5v4"
          : type === "boxplay"
          ? "4v5"
          : current.strengthState,
      slots: shouldResetSlots ? createDefaultFormationSlots(type) : current.slots,
    }));

    if (shouldResetSlots) {
      const nextSlots = createDefaultFormationSlots(type);
      setSelectedSlotId(nextSlots[0]?.id ?? null);
    }
  }

  function moveSlot(slotId: string, x: number, y: number) {
    setDraft((current) => ({
      ...current,
      slots: current.slots.map((slot) =>
        slot.id === slotId ? { ...slot, x, y } : slot
      ),
    }));
  }

  function setSlotPlayer(slotId: string, playerId: string | null) {
    setDraft((current) => ({
      ...current,
      slots: current.slots.map((slot) =>
        slot.id === slotId ? { ...slot, playerId } : slot
      ),
    }));
  }

  async function saveFormation() {
    setSaving(true);
    setMessage(null);

    try {
      const name = draft.name.trim();

      if (!name) {
        throw new Error("Formationen behöver ett namn.");
      }

      const formationPayload = {
        team_id: teamId,
        name,
        description: draft.description.trim() || null,
        type: draft.type,
        strength_state: draft.strengthState,
        sort_order: draft.sortOrder,
        updated_at: new Date().toISOString(),
      };

      const formationResult = draft.id
        ? await supabase
            .from("formations")
            .update(formationPayload)
            .eq("id", draft.id)
            .eq("team_id", teamId)
            .select("id")
            .single()
        : await supabase
            .from("formations")
            .insert(formationPayload)
            .select("id")
            .single();

      if (formationResult.error) {
        throw formationResult.error;
      }

      const formationId = formationResult.data.id as string;

      const { error: deleteSlotsError } = await supabase
        .from("formation_players")
        .delete()
        .eq("formation_id", formationId);

      if (deleteSlotsError) {
        throw deleteSlotsError;
      }

      const filledSlots = sortFormationSlots(draft.slots)
        .filter((slot) => slot.playerId)
        .map((slot, index) => ({
          formation_id: formationId,
          player_id: slot.playerId,
          role_key: slot.roleKey,
          x: slot.x,
          y: slot.y,
          sort_order: index,
        }));

      if (filledSlots.length > 0) {
        const { error: insertSlotsError } = await supabase
          .from("formation_players")
          .insert(filledSlots);

        if (insertSlotsError) {
          throw insertSlotsError;
        }
      }

      setDraft((current) => ({
        ...current,
        id: formationId,
        name,
      }));

      setMessage("Formationen är sparad.");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Kunde inte spara formationen."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteFormation() {
    if (!draft.id) return;

    const confirmed = window.confirm(
      "Vill du ta bort formationen? Detta går inte att ångra."
    );

    if (!confirmed) return;

    setDeleting(true);
    setMessage(null);

    try {
      const { error } = await supabase
        .from("formations")
        .delete()
        .eq("id", draft.id)
        .eq("team_id", teamId);

      if (error) throw error;

      startNewFormation();
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Kunde inte ta bort formationen."
      );
    } finally {
      setDeleting(false);
    }
  }

  
    return (
  <div className="mt-6 grid gap-4">
    <FormationTemplatePicker
      activeName={draft.name}
      onSelect={applyTemplate}
    />

    <div className="grid gap-4 xl:grid-cols-[340px_minmax(0,1fr)] xl:gap-6">
      <aside className="space-y-4 xl:sticky xl:top-6 xl:self-start">
        <section className="fb-card p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Formationer</h2>
              <p className="mt-1 text-sm fb-muted">
                Välj befintlig eller skapa ny.
              </p>
            </div>

            <button
              type="button"
              onClick={() => startNewFormation()}
              className="fb-btn fb-btn-primary px-3 py-2 text-xs"
            >
              Ny
            </button>
          </div>

          <div className="mt-4 grid gap-2">
            {formations.length === 0 ? (
              <div className="fb-soft p-3 text-sm fb-muted">
                Inga formationer sparade ännu.
              </div>
            ) : (
              formations.map((formation) => (
                <button
                  key={formation.id}
                  type="button"
                  onClick={() => loadFormation(formation)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    draft.id === formation.id
                      ? "border-cyan-300/60 bg-cyan-300/10"
                      : "border-white/10 bg-white/[0.04] hover:border-white/20 hover:bg-white/[0.07]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-white">
                        {formation.name}
                      </p>
                      <p className="mt-1 text-xs fb-muted">
                        {getFormationTypeLabel(formation.type)} ·{" "}
                        {getStrengthStateLabel(formation.strengthState)}
                      </p>
                    </div>

                    <span className="fb-badge fb-badge-blue">
                      {formation.slots.filter((slot) => slot.playerId).length}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </section>

        <section className="fb-card p-4 sm:p-5">
  <button
    type="button"
    onClick={() => setShowMobileDetails((value) => !value)}
    className="flex w-full items-center justify-between gap-3 text-left xl:pointer-events-none"
  >
    <h2 className="text-lg font-semibold">Detaljer</h2>

    <span className="text-sm text-cyan-200 xl:hidden">
      {showMobileDetails ? "Dölj" : "Visa"}
    </span>
  </button>

  <div className={`${showMobileDetails ? "block" : "hidden"} xl:block`}>
    <div className="mt-4 grid gap-4">
            <Field label="Namn">
              <input
                value={draft.name}
                onChange={(event) => updateDraft({ name: event.target.value })}
                className="fb-input"
                placeholder="Femman 1, PP1, Boxplay 1..."
              />
            </Field>

            <Field label="Typ">
              <select
                value={draft.type}
                onChange={(event) =>
                  handleTypeChange(event.target.value as FormationType)
                }
                className="fb-input"
              >
                {FORMATION_TYPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Spelform">
              <select
                value={draft.strengthState ?? ""}
                onChange={(event) => {
  const nextStrengthState = event.target.value
    ? (event.target.value as StrengthState)
    : null;

  const nextType =
    getFormationTypeFromStrengthState(nextStrengthState);

  const nextSlots =
    createDefaultFormationSlots(nextType);

  updateDraft({
    strengthState: nextStrengthState,
    type: nextType,
    slots: nextSlots,
  });

  setSelectedSlotId(nextSlots[0]?.id ?? null);
}}
                className="fb-input"
              >
                <option value="">Ej satt</option>
                {STRENGTH_STATE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Beskrivning">
              <textarea
                value={draft.description}
                onChange={(event) =>
                  updateDraft({ description: event.target.value })
                }
                className="fb-input min-h-24 resize-y"
                placeholder="Valfri anteckning..."
              />
            </Field>
          </div>

          {message && (
            <div className="fb-soft mt-4 p-3 text-sm text-white/80">
              {message}
            </div>
          )}

          <div className="mt-5 grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
            <button
              type="button"
              onClick={saveFormation}
              disabled={saving}
              className="fb-btn fb-btn-primary justify-center text-sm disabled:opacity-50"
            >
              {saving ? "Sparar..." : "Spara formation"}
            </button>

            {draft.id && (
              <button
                type="button"
                onClick={deleteFormation}
                disabled={deleting}
                className="fb-btn justify-center border border-red-300/25 bg-red-500/10 text-sm text-red-100 disabled:opacity-50"
              >
                {deleting ? "Tar bort..." : "Ta bort"}
              </button>
            )}
            </div>
          </div>
        </section>
      </aside>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px] xl:gap-6">
        <FormationBoard
          slots={draft.slots}
          players={players}
          selectedSlotId={selectedSlotId}
          onSelectSlot={setSelectedSlotId}
          onMoveSlot={moveSlot}
        />

        <aside className="fb-card p-4 sm:p-5 lg:sticky lg:top-6 lg:self-start">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-white/40">
              Vald position
            </p>
            <h2 className="mt-2 text-xl font-semibold">
              {selectedSlot ? getFormationRoleFullLabel(selectedSlot.roleKey) : "Ingen vald"}
            </h2>
            <p className="mt-1 text-sm fb-muted">
              {selectedPlayerName ?? "Ingen spelare vald"}
            </p>
          </div>

          {selectedSlot ? (
            <div className="mt-5">
              <button
                type="button"
                onClick={() => setSlotPlayer(selectedSlot.id, null)}
                className="fb-btn mb-3 w-full justify-center text-sm"
              >
                Töm position
              </button>

              <div className="grid max-h-[260px] grid-cols-2 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
                {activePlayers.length === 0 ? (
                  <div className="fb-soft p-3 text-sm fb-muted">
                    Lägg till aktiva spelare i truppen först.
                  </div>
                ) : (
                  activePlayers.map((player) => {
  const isSelected = selectedSlot.playerId === player.id;
  const isUsedElsewhere =
    usedPlayerIds.has(player.id) && !isSelected;

  return (
    <button
      key={player.id}
      type="button"
      onClick={() => {
        if (isUsedElsewhere) return;
        setSlotPlayer(selectedSlot.id, player.id);
      }}
      disabled={isUsedElsewhere}
      className={`min-w-0 rounded-xl border px-2.5 py-2 text-left transition disabled:cursor-not-allowed disabled:opacity-45 ${
  isSelected
    ? "border-cyan-300/60 bg-cyan-300/10"
    : isUsedElsewhere
    ? "border-white/5 bg-white/[0.025]"
    : "border-white/10 bg-white/[0.04] hover:border-white/20 hover:bg-white/[0.07]"
}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p
  title={`${player.jersey_number ? `#${player.jersey_number} ` : ""}${player.display_name}`}
  className="truncate text-[11px] font-semibold text-white"
>
  {player.jersey_number ? `#${player.jersey_number} ` : ""}
  {player.display_name}
</p>

          <p className="truncate text-[9px] fb-muted">
            {player.position || "Position ej satt"}
          </p>
        </div>

        {isSelected && (
          <span className="shrink-0 rounded-full bg-cyan-400/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-cyan-100">
            vald
          </span>
        )}

        {isUsedElsewhere && (
          <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-white/50">
            använd
          </span>
        )}
      </div>
    </button>
  );
})
                )}
              </div>
            </div>
          ) : (
            <div className="fb-soft mt-5 p-3 text-sm fb-muted">
              Tryck på en position i planen.
            </div>
          )}
        </aside>
      </section>
    </div>
  </div>
  );
}

function createEmptyDraft(
  teamId: string,
  type: FormationType
): FormationDraft {
  return {
    id: null,
    teamId,
    name:
      type === "powerplay"
        ? "PP1"
        : type === "boxplay"
        ? "Boxplay 1"
        : "Femman 1",
    description: "",
    type,
    strengthState:
      type === "standard" ? "5v5" : type === "powerplay" ? "5v4" : "4v5",
    sortOrder: 0,
    slots: createDefaultFormationSlots(type),
  };
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-white/75">
        {label}
      </span>
      {children}
    </label>
  );
}