"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  FORMATION_TYPE_OPTIONS,
  STRENGTH_STATE_OPTIONS,
  createDefaultFormationSlots,
} from "@/features/formations/lib/formation-presets";
import type {
  FormationSlot,
  FormationType,
  StrengthState,
} from "@/features/formations/types/formations";

type MatchPlayer = {
  id: string;
  player_name: string;
  jersey_number: number | null;
  position: string | null;
  team_side: "home" | "away";
};

type Props = {
  matchId: string;
  players: MatchPlayer[];
};

export default function MatchFormationCreator({ matchId, players }: Props) {
  const router = useRouter();
  const supabase = createClient();

  const [name, setName] = useState("Femma 1");
  const [type, setType] = useState<FormationType>("standard");
  const [strengthState, setStrengthState] = useState<StrengthState | null>("5v5");
  const [slots, setSlots] = useState<FormationSlot[]>(
    createDefaultFormationSlots("standard")
  );
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const homePlayers = useMemo(
    () =>
      players
        .filter((player) => player.team_side === "home")
        .sort((a, b) => {
          const aNumber = a.jersey_number ?? 999;
          const bNumber = b.jersey_number ?? 999;

          if (aNumber !== bNumber) return aNumber - bNumber;
          return a.player_name.localeCompare(b.player_name, "sv");
        }),
    [players]
  );

  function handleTypeChange(nextType: FormationType) {
    setType(nextType);

    if (nextType === "standard") {
      setName("Femma 1");
      setStrengthState("5v5");
    }

    if (nextType === "powerplay") {
      setName("PP1");
      setStrengthState("5v4");
    }

    if (nextType === "boxplay") {
      setName("BP1");
      setStrengthState("4v5");
    }

    if (nextType === "custom") {
      setName("Specialformation");
      setStrengthState(null);
    }

    setSlots(createDefaultFormationSlots(nextType));
  }

  function setSlotPlayer(slotId: string, matchPlayerId: string) {
    setSlots((current) =>
      current.map((slot) =>
        slot.id === slotId
          ? {
              ...slot,
              playerId: matchPlayerId || null,
            }
          : slot
      )
    );
  }

  async function save() {
    setSaving(true);
    setMessage(null);

    try {
      const trimmedName = name.trim();

      if (!trimmedName) {
        throw new Error("Formationen behöver ett namn.");
      }

      const { data: matchFormation, error: matchFormationError } =
        await supabase
          .from("match_formations")
          .insert({
            match_id: matchId,
            formation_id: null,
            label: trimmedName,
            team_side: "home",
            is_active: false,
            sort_order: 0,
          })
          .select("id")
          .single();

      if (matchFormationError) throw matchFormationError;

      const filledSlots = slots
        .filter((slot) => slot.playerId)
        .map((slot, index) => ({
          match_formation_id: matchFormation.id,
          match_player_id: slot.playerId,
          role_key: slot.roleKey,
          x: slot.x,
          y: slot.y,
          sort_order: index,
        }));

      if (filledSlots.length > 0) {
        const { error: slotsError } = await supabase
          .from("match_formation_players")
          .insert(filledSlots);

        if (slotsError) throw slotsError;
      }

      setMessage("Matchformationen är sparad.");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Kunde inte spara matchformationen."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="fb-card p-4 sm:p-5">
      <div>
        <h2 className="text-xl font-semibold">Skapa matchformation</h2>
        <p className="mt-1 text-sm fb-muted">
          Bygg en formation direkt från matchtruppen. Fungerar även med
          tillfälliga spelare.
        </p>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="space-y-4">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-white/75">
              Namn
            </span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="fb-input"
              placeholder="Femma 1, PP1, BP1..."
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-white/75">
              Typ
            </span>
            <select
              value={type}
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
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-white/75">
              Spelform
            </span>
            <select
              value={strengthState ?? ""}
              onChange={(event) =>
                setStrengthState(
                  event.target.value
                    ? (event.target.value as StrengthState)
                    : null
                )
              }
              className="fb-input"
            >
              <option value="">Ej satt</option>
              {STRENGTH_STATE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="fb-btn fb-btn-primary w-full justify-center text-sm disabled:opacity-50"
          >
            {saving ? "Sparar..." : "Spara matchformation"}
          </button>

          {message && (
            <div className="fb-soft p-3 text-sm text-white/80">{message}</div>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {slots.map((slot) => (
            <label
              key={slot.id}
              className="rounded-2xl border border-white/10 bg-white/[0.04] p-3"
            >
              <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-white/45">
                {slot.roleKey.replaceAll("_", " ")}
              </span>

              <select
                value={slot.playerId ?? ""}
                onChange={(event) => setSlotPlayer(slot.id, event.target.value)}
                className="fb-input"
              >
                <option value="">Välj spelare</option>
                {homePlayers.map((player) => (
                  <option key={player.id} value={player.id}>
                    {player.jersey_number ? `#${player.jersey_number} ` : ""}
                    {player.player_name}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </div>
    </section>
  );
}