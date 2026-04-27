"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useLiveUi } from "@/features/matches/hooks/use-live-ui";
import { loadLiveMatchData } from "@/features/matches/api/load-live-match-data";
import { deleteShotEvent } from "@/features/matches/api/delete-shot-event";
import { deleteSituationEvent } from "@/features/matches/api/delete-situation-event";
import { deleteLatestLiveEvent } from "@/features/matches/api/delete-latest-live-event";
import { setEvenStrength as setEvenStrengthApi } from "@/features/matches/api/set-even-strength";
import { activatePowerPlay as activatePowerPlayApi } from "@/features/matches/api/activate-power-play";
import { saveDesktopShot as saveDesktopShotApi } from "@/features/matches/api/save-desktop-shot";

import {
  compactTypesForTeam,
  isTransitionSituation,
  shortenLabel,
} from "@/app/matches/[id]/live/lib/live-utils";

import type {
  CompactSituationType,
  DesktopShotDraft,
  MatchData,
  MatchStrengthStateRow,
  Player,
  PostSituationState,
  ShotEventRow,
  SituationEventRow,
  SituationTypeRow,
  TransitionChoiceState,
} from "@/app/matches/[id]/live/lib/live-types";

export function useLiveMatch(matchId: string) {
  const supabase = createClient();
  const zoneRef = useRef<HTMLDivElement | null>(null);

  const [match, setMatch] = useState<MatchData | null>(null);
  const [events, setEvents] = useState<SituationEventRow[]>([]);
  const [shots, setShots] = useState<ShotEventRow[]>([]);
  const [situationTypes, setSituationTypes] = useState<SituationTypeRow[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [strengthStates, setStrengthStates] = useState<MatchStrengthStateRow[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [deletingLatest, setDeletingLatest] = useState(false);
  const [deletingItemId, setDeletingItemId] = useState<string | null>(null);
  const [savingDesktopShot, setSavingDesktopShot] = useState(false);
  const [strengthUpdating, setStrengthUpdating] = useState(false);
  const [postSituation, setPostSituation] = useState<PostSituationState>(null);

  const {
    period,
    setPeriod,
    isEventLogOpen,
    setIsEventLogOpen,
    savingKey,
    setSavingKey,
    errorMessage,
    setErrorMessage,
    transitionChoice,
    setTransitionChoice,
    desktopDraft,
    setDesktopDraft,
  } = useLiveUi();

  useEffect(() => {
    void loadData();
  }, [matchId]);

  async function loadData() {
    setLoading(true);
    setErrorMessage("");

    try {
      const data = await loadLiveMatchData(supabase, matchId);

      setMatch(data.match);
      setEvents(data.events);
      setShots(data.shots);
      setSituationTypes(data.situationTypes);
      setPlayers(data.players);
      setStrengthStates(data.strengthStates);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte ladda livevyn."
      );
    } finally {
      setLoading(false);
    }
  }

  function clearTransientUi() {
    setPostSituation(null);
    setTransitionChoice(null);
    setDesktopDraft(null);
  }

  function getCurrentStrengthState(teamSide: "home" | "away") {
    const found = strengthStates.find(
      (s) => s.team_side === teamSide && s.is_active
    );
    return found?.state_type ?? "even_strength";
  }

  function canOpenShotFlowForSituation(typeKey: string) {
    return !["power_play", "penalty"].includes(typeKey);
  }

  async function setEvenStrength() {
    if (!match) return;

    setStrengthUpdating(true);
    setErrorMessage("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error("Du måste vara inloggad.");

      await setEvenStrengthApi({
        supabase,
        matchId: match.id,
        userId: user.id,
        period,
        strengthStates,
      });

      clearTransientUi();
      await loadData();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte återställa till 5v5."
      );
    } finally {
      setStrengthUpdating(false);
    }
  }

  async function activatePowerPlay(teamSide: "home" | "away") {
    if (!match) return;

    setStrengthUpdating(true);
    setErrorMessage("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error("Du måste vara inloggad.");

      await activatePowerPlayApi({
        supabase,
        matchId: match.id,
        userId: user.id,
        teamSide,
        period,
        strengthStates,
      });

      await loadData();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte starta PP/BP."
      );
    } finally {
      setStrengthUpdating(false);
    }
  }

  async function addSituation(
    teamSide: "home" | "away",
    type: SituationTypeRow | CompactSituationType
  ) {
    if (!match) return;

    const key = `${teamSide}-${type.key}`;
    setSavingKey(key);
    setErrorMessage("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error("Du måste vara inloggad.");

      const currentState = getCurrentStrengthState(teamSide);

      if (currentState === "power_play" && type.key !== "power_play") {
        throw new Error("Lag i PP ska logga skott/mål, inte nya xG-situationer.");
      }

      const { data, error } = await supabase
        .from("situation_events")
        .insert({
          match_id: match.id,
          team_id: match.team_id,
          player_id: null,
          period,
          match_second: 0,
          start_x: null,
          start_y: null,
          situation_type_key: type.key,
          xg_value: type.xg_value,
          outcome: null,
          notes: null,
          created_by: user.id,
          team_side: teamSide,
        })
        .select("id")
        .single();

      if (error) throw error;

      if (type.key === "power_play") {
        await activatePowerPlay(teamSide);
        clearTransientUi();
        return;
      }

      if (!canOpenShotFlowForSituation(type.key)) {
        await loadData();
        clearTransientUi();
        return;
      }

      await loadData();

      if (isTransitionSituation(type)) {
        setPostSituation(null);
        setDesktopDraft(null);
        setTransitionChoice({
          situationId: data.id,
          teamSide,
          situationLabel: shortenLabel(type.label),
          xgValue: Number(type.xg_value),
        });
        return;
      }

      const nextPost: PostSituationState = {
        situationId: data.id,
        teamSide,
        situationLabel: shortenLabel(type.label),
        xgValue: Number(type.xg_value),
      };

      setTransitionChoice(null);
      setPostSituation(nextPost);

      setDesktopDraft({
        situationId: data.id,
        teamSide,
        situationLabel: shortenLabel(type.label),
        shotResult: "saved",
        playerId: "",
        shotType: "",
        notes: "",
        x: null,
        y: null,
        shotOnly: false,
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte logga situationen."
      );
    } finally {
      setSavingKey(null);
    }
  }

  function startShotOnlyFlow(teamSide: "home" | "away", preset?: "goal") {
    const label = preset === "goal" ? "PP-mål" : "PP-skott";

    setTransitionChoice(null);
    setPostSituation({
      situationId: null,
      teamSide,
      situationLabel: label,
      xgValue: 0,
      shotOnly: true,
      resultPreset: preset,
    });

    setDesktopDraft({
      situationId: null,
      teamSide,
      situationLabel: label,
      shotResult: preset === "goal" ? "goal" : "saved",
      playerId: "",
      shotType: "",
      notes: "",
      x: null,
      y: null,
      shotOnly: true,
    });
  }

  function openShotFlowFromTransition(choice: NonNullable<TransitionChoiceState>) {
    setTransitionChoice(null);

    const nextPost: PostSituationState = {
      situationId: choice.situationId,
      teamSide: choice.teamSide,
      situationLabel: choice.situationLabel,
      xgValue: choice.xgValue,
    };

    setPostSituation(nextPost);

    setDesktopDraft({
      situationId: choice.situationId,
      teamSide: choice.teamSide,
      situationLabel: choice.situationLabel,
      shotResult: "saved",
      playerId: "",
      shotType: "",
      notes: "",
      x: null,
      y: null,
      shotOnly: false,
    });
  }

  function setDesktopGoalDraftFromTransition(
    choice: NonNullable<TransitionChoiceState>
  ) {
    setDesktopDraft({
      situationId: choice.situationId,
      teamSide: choice.teamSide,
      situationLabel: choice.situationLabel,
      shotResult: "goal",
      playerId: "",
      shotType: "",
      notes: "",
      x: null,
      y: null,
      shotOnly: false,
    });
  }

  async function deleteLatestEvent() {
    if (events.length === 0) return;

    setDeletingLatest(true);
    setErrorMessage("");

    try {
      await deleteLatestLiveEvent(supabase, events, shots);

      clearTransientUi();
      await loadData();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte ångra senaste."
      );
    } finally {
      setDeletingLatest(false);
    }
  }

  async function deleteSituationById(eventId: string) {
    setDeletingItemId(eventId);
    setErrorMessage("");

    try {
      await deleteSituationEvent(supabase, eventId, shots);

      clearTransientUi();
      await loadData();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte radera situationen."
      );
    } finally {
      setDeletingItemId(null);
    }
  }

  async function deleteShotById(shotId: string) {
    setDeletingItemId(shotId);
    setErrorMessage("");

    try {
      await deleteShotEvent(supabase, shotId);

      clearTransientUi();
      await loadData();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte radera skottet."
      );
    } finally {
      setDeletingItemId(null);
    }
  }

  function handleDesktopZoneClick(clientX: number, clientY: number) {
    const el = zoneRef.current;
    if (!el || !desktopDraft) return;

    const rect = el.getBoundingClientRect();
    const rawX = ((clientX - rect.left) / rect.width) * 100;
    const rawY = ((clientY - rect.top) / rect.height) * 100;

    const nextX = Math.max(0, Math.min(100, rawX));
    const nextY = Math.max(0, Math.min(100, rawY));

    setDesktopDraft((prev) =>
      prev
        ? {
            ...prev,
            x: Number(nextX.toFixed(2)),
            y: Number(nextY.toFixed(2)),
          }
        : prev
    );
  }

  async function saveDesktopShot() {
    if (!match || !desktopDraft) return;

    setSavingDesktopShot(true);
    setErrorMessage("");

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error("Du måste vara inloggad.");

      const shooterStrengthState = getCurrentStrengthState(desktopDraft.teamSide);

      await saveDesktopShotApi({
        supabase,
        match,
        userId: user.id,
        period,
        desktopDraft,
        shooterStrengthState,
      });

      if (
        desktopDraft.shotResult === "goal" &&
        shooterStrengthState === "power_play"
      ) {
        await setEvenStrength();
      } else {
        clearTransientUi();
        await loadData();
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte spara skottet."
      );
    } finally {
      setSavingDesktopShot(false);
    }
  }

  const homeXg = useMemo(
    () =>
      events
        .filter((event) => event.team_side === "home")
        .reduce((sum, event) => sum + Number(event.xg_value), 0),
    [events]
  );

  const awayXg = useMemo(
    () =>
      events
        .filter((event) => event.team_side === "away")
        .reduce((sum, event) => sum + Number(event.xg_value), 0),
    [events]
  );

  const teamName = match?.teams
    ? Array.isArray(match.teams)
      ? (match.teams[0]?.name ?? "Hemma")
      : match.teams.name
    : "Hemma";

  const awayName = match?.opponent_name ?? "Borta";
  const latest = events[0] ?? null;

  const homeState = getCurrentStrengthState("home");
  const awayState = getCurrentStrengthState("away");

  const homeBaseTypes = compactTypesForTeam("home", situationTypes, homeState);
  const awayBaseTypes = compactTypesForTeam("away", situationTypes, awayState);

  return {
    supabase,
    zoneRef,

    match,
    events,
    shots,
    situationTypes,
    players,
    strengthStates,

    loading,
    deletingLatest,
    deletingItemId,
    savingDesktopShot,
    strengthUpdating,
    postSituation,
    setPostSituation,

    period,
    setPeriod,
    isEventLogOpen,
    setIsEventLogOpen,
    savingKey,
    errorMessage,
    transitionChoice,
    setTransitionChoice,
    desktopDraft,
    setDesktopDraft,

    loadData,
    clearTransientUi,
    getCurrentStrengthState,
    addSituation,
    startShotOnlyFlow,
    openShotFlowFromTransition,
    setDesktopGoalDraftFromTransition,
    deleteLatestEvent,
    deleteSituationById,
    deleteShotById,
    handleDesktopZoneClick,
    saveDesktopShot,
    setEvenStrength,

    homeXg,
    awayXg,
    teamName,
    awayName,
    latest,
    homeState,
    awayState,
    homeBaseTypes,
    awayBaseTypes,
  };
}