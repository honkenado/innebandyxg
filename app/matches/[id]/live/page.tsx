"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  formatLiveFormationMeta,
  truncateFormationName,
} from "@/features/matches/lib/live-formatters";
import { resolveFourOnFour as resolveFourOnFourApi } from "@/features/matches/api/resolve-four-on-four";
import LiveActiveFormationBar from "@/features/matches/components/live/LiveActiveFormationBar";
import { getFirstFormationForMode } from "@/features/matches/lib/live-formations";
import { createClient } from "@/lib/supabase/client";
import { useLiveUi } from "@/features/matches/hooks/use-live-ui";
import {
  getAwayBaseTypes,
  getAwayXg,
  getCurrentStrengthStateForTeam,
  getHomeBaseTypes,
  getHomeXg,
  getLatestSituationEvent,
  getLiveAwayName,
  getLiveTeamName,
} from "@/features/matches/lib/live-derived";
import { truncateTeam } from "@/features/matches/lib/match-formatters";

import { loadLiveMatchData } from "@/features/matches/api/load-live-match-data";
import { deleteShotEvent } from "@/features/matches/api/delete-shot-event";
import { deleteSituationEvent } from "@/features/matches/api/delete-situation-event";
import { deleteLatestLiveEvent } from "@/features/matches/api/delete-latest-live-event";
import { setEvenStrength as setEvenStrengthApi } from "@/features/matches/api/set-even-strength";
import { activatePowerPlay as activatePowerPlayApi } from "@/features/matches/api/activate-power-play";
import { activateFourOnFour as activateFourOnFourApi } from "@/features/matches/api/activate-four-on-four";
import { saveDesktopShot as saveDesktopShotApi } from "@/features/matches/api/save-desktop-shot";

import MobileLiveView from "@/features/matches/components/live/MobileLiveView";
import DesktopLiveView from "@/features/matches/components/live/DesktopLiveView";

import LiveTransitionChoiceSheet from "./components/LiveTransitionChoiceSheet";
import LivePostSituationSheet from "./components/LivePostSituationSheet";
import LiveEventLogSheet from "./components/LiveEventLogSheet";
import {
  formatStrengthLabel,
  getAnalysisTeamName,
  shortenAnalysisLabel,
} from "@/features/matches/lib/analysis-formatters";
import {
  getSituationLabel,
  isTransitionSituation,
  shortenLabel,
} from "./lib/live-utils";

import type {
  CompactSituationType,
  MatchData,
  MatchStrengthStateRow,
  Player,
  PostSituationState,
  ShotEventRow,
  SituationEventRow,
  SituationTypeRow,
  TransitionChoiceState,
} from "./lib/live-types";
type LiveMatchFormation = {
  id: string;
  label: string | null;
  is_active: boolean;
  formation_id: string | null;
  formation_name: string | null;
  formation_type: string | null;
  strength_state: string | null;
};
type LiveFormationPlayer = {
  id: string;
  player_id: string;
  formation_id: string;
};

export default function LiveMatchPage() {
  const params = useParams();
  const router = useRouter();
  const matchId = params.id as string;
    const supabase = createClient();

  const zoneRef = useRef<HTMLDivElement | null>(null);

  const [match, setMatch] = useState<MatchData | null>(null);
  const [events, setEvents] = useState<SituationEventRow[]>([]);
  const [shots, setShots] = useState<ShotEventRow[]>([]);
  const [situationTypes, setSituationTypes] = useState<SituationTypeRow[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [matchFormations, setMatchFormations] = useState<LiveMatchFormation[]>([]);
const [updatingFormationId, setUpdatingFormationId] = useState<string | null>(null);
const [activeFormationPlayerIds, setActiveFormationPlayerIds] = useState<string[]>([]);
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
      const { data: formationRows, error: formationError } = await supabase
  .from("match_formations")
  .select(`
    id,
    label,
    is_active,
    formation_id,
    formations (
      name,
      type,
      strength_state
    )
  `)
  .eq("match_id", matchId)
  .eq("team_side", "home")
  .order("sort_order", { ascending: true });

if (formationError) throw formationError;

setMatchFormations(
  (formationRows ?? []).map((row: any) => {
    const joined = Array.isArray(row.formations)
      ? row.formations[0] ?? null
      : row.formations;

    return {
      id: row.id,
      label: row.label,
      is_active: row.is_active,
      formation_id: row.formation_id,
      formation_name: joined?.name ?? null,
      formation_type: joined?.type ?? null,
      strength_state: joined?.strength_state ?? null,
    };
  })
);
const activeFormationRow = (formationRows ?? []).find(
  (row: any) => row.is_active
);

if (activeFormationRow?.formation_id) {
  const { data: formationPlayers, error: formationPlayersError } =
    await supabase
      .from("formation_players")
      .select("id, player_id, formation_id")
      .eq("formation_id", activeFormationRow.formation_id);

  if (formationPlayersError) throw formationPlayersError;

  setActiveFormationPlayerIds(
    ((formationPlayers ?? []) as LiveFormationPlayer[])
      .map((player) => player.player_id)
      .filter(Boolean)
  );
} else {
  setActiveFormationPlayerIds([]);
}
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte ladda livevyn."
      );
    } finally {
      setLoading(false);
    }
  }
  async function setActiveFormation(matchFormationId: string) {
    setUpdatingFormationId(matchFormationId);
    setErrorMessage("");

    try {
      const { error: clearError } = await supabase
        .from("match_formations")
        .update({ is_active: false })
        .eq("match_id", matchId)
        .eq("team_side", "home");

      if (clearError) throw clearError;

      const { error: activeError } = await supabase
        .from("match_formations")
        .update({ is_active: true })
        .eq("id", matchFormationId);

      if (activeError) throw activeError;

      await loadData();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte byta aktiv femma."
      );
    } finally {
      setUpdatingFormationId(null);
    }
  }
  function clearTransientUi() {
    setPostSituation(null);
    setTransitionChoice(null);
    setDesktopDraft(null);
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
await autoActivateFormationForCurrentState(
  "even_strength",
  "even_strength"
);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte återställa till 5v5."
      );
    } finally {
      setStrengthUpdating(false);
    }
  }
  async function autoActivateFormationForCurrentState(
  nextHomeState: string,
  nextAwayState: string
) {
  const nextFormation = getFirstFormationForMode(
    matchFormations,
    nextHomeState,
    nextAwayState
  );

  if (!nextFormation) return;

  if (nextFormation.is_active) return;

  await setActiveFormation(nextFormation.id);
}
async function resolveFourOnFour(nextPowerPlaySide: "home" | "away") {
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

    await resolveFourOnFourApi({
      supabase,
      matchId: match.id,
      userId: user.id,
      period,
      strengthStates,
      nextPowerPlaySide,
    });

    clearTransientUi();
await loadData();
await autoActivateFormationForCurrentState(
  nextPowerPlaySide === "home" ? "power_play" : "box_play",
  nextPowerPlaySide === "away" ? "power_play" : "box_play"
);
  } catch (err) {
    setErrorMessage(
      err instanceof Error ? err.message : "Kunde inte avsluta 4v4."
    );
  } finally {
    setStrengthUpdating(false);
  }
}
async function activateFourOnFour() {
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

    await activateFourOnFourApi({
      supabase,
      matchId: match.id,
      userId: user.id,
      period,
      strengthStates,
    });

    clearTransientUi();
    await loadData();
    await autoActivateFormationForCurrentState(
      "four_on_four",
      "four_on_four"
    );
  } catch (err) {
    setErrorMessage(
      err instanceof Error ? err.message : "Kunde inte starta 4v4."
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
await autoActivateFormationForCurrentState(
  teamSide === "home" ? "power_play" : "box_play",
  teamSide === "away" ? "power_play" : "box_play"
);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Kunde inte starta PP/BP."
      );
    } finally {
      setStrengthUpdating(false);
    }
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

  const homeXg = useMemo(() => getHomeXg(events), [events]);
const awayXg = useMemo(() => getAwayXg(events), [events]);
const latest = useMemo(() => getLatestSituationEvent(events), [events]);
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

  function goToShotStep(resultPreset?: "goal") {
    if (!postSituation) return;

    const search = new URLSearchParams({
      teamSide: postSituation.teamSide,
      period: String(period),
    });

    if (postSituation.situationId) {
      search.set("situationId", postSituation.situationId);
    }

    if (postSituation.shotOnly) {
      search.set("shotOnly", "true");
    }

    if (resultPreset || postSituation.resultPreset) {
      search.set("resultPreset", resultPreset ?? postSituation.resultPreset!);
    }

    router.push(`/matches/${matchId}/shots/new?${search.toString()}`);
  }

  function goToDirectGoalFromTransition(choice: NonNullable<TransitionChoiceState>) {
    router.push(
      `/matches/${matchId}/shots/new?teamSide=${choice.teamSide}&period=${period}&situationId=${choice.situationId}&resultPreset=goal`
    );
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
const teamName = useMemo(() => getLiveTeamName(match), [match]);
const awayName = useMemo(() => getLiveAwayName(match), [match]);
  

 const homeState = useMemo(
  () => getCurrentStrengthStateForTeam(strengthStates, "home"),
  [strengthStates]
);

const awayState = useMemo(
  () => getCurrentStrengthStateForTeam(strengthStates, "away"),
  [strengthStates]
);
const homeBaseTypes = useMemo(
  () => getHomeBaseTypes(situationTypes, homeState),
  [situationTypes, homeState]
);

const awayBaseTypes = useMemo(
  () => getAwayBaseTypes(situationTypes, awayState),
  [situationTypes, awayState]
);

  const livePanelClass =
    "rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,31,54,0.92)_0%,rgba(10,18,34,0.92)_100%)] shadow-[0_18px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl";
  const liveSoftPanelClass =
    "rounded-[24px] border border-white/10 bg-white/[0.04] shadow-[0_10px_30px_rgba(0,0,0,0.22)] backdrop-blur-xl";
  const mutedTextClass = "text-[#dbe8ff]/62";
  const labelTextClass = "text-[11px] font-semibold uppercase tracking-[0.18em] text-[#dbe8ff]/42";

  if (loading) {
    return (
      <main className="min-h-screen bg-[#07111f] text-[#f8fbff]">
        <div className="mx-auto flex min-h-screen max-w-5xl items-center justify-center px-4 py-10">
          <div className="w-full max-w-md rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(17,30,54,0.94)_0%,rgba(8,16,31,0.94)_100%)] px-6 py-8 text-center shadow-[0_24px_80px_rgba(0,0,0,0.4)]">
            <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-2 border-cyan-400/25 border-t-cyan-300" />
            <p className="text-sm font-medium text-[#dbe8ff]/80">Laddar livevyn...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#07111f] text-[#f8fbff]">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-[-120px] top-[-120px] h-[340px] w-[340px] rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="absolute right-[-100px] top-[15%] h-[280px] w-[280px] rounded-full bg-fuchsia-500/10 blur-3xl" />
        <div className="absolute bottom-[-120px] left-[10%] h-[260px] w-[260px] rounded-full bg-lime-400/10 blur-3xl" />
        <div className="absolute bottom-[8%] right-[12%] h-[220px] w-[220px] rounded-full bg-orange-400/10 blur-3xl" />
      </div>
      <LiveActiveFormationBar
  formations={matchFormations}
  homeState={homeState}
  awayState={awayState}
  updatingFormationId={updatingFormationId}
  onSetActive={setActiveFormation}
/>
<MobileLiveView
  matchId={matchId}
  teamName={teamName}
  awayName={awayName}
  homeXg={homeXg}
  awayXg={awayXg}
  homeState={homeState}
  awayState={awayState}
  period={period}
  setPeriod={setPeriod}
  strengthUpdating={strengthUpdating}
  setEvenStrength={setEvenStrength}
  setIsEventLogOpen={setIsEventLogOpen}
  deleteLatestEvent={deleteLatestEvent}
  eventsCount={events.length}
  deletingLatest={deletingLatest}
  latest={latest}
  situationTypes={situationTypes}
  homeBaseTypes={homeBaseTypes}
  awayBaseTypes={awayBaseTypes}
  addSituation={addSituation}
  savingKey={savingKey}
  startShotOnlyFlow={startShotOnlyFlow}
  truncateTeam={truncateTeam}
  shortenLabel={shortenLabel}
  getSituationLabel={getSituationLabel}
  livePanelClass={livePanelClass}
  liveSoftPanelClass={liveSoftPanelClass}
  labelTextClass={labelTextClass}
  mutedTextClass={mutedTextClass}
  errorMessage={errorMessage}
  resolveFourOnFour={resolveFourOnFour}
  activateFourOnFour={activateFourOnFour}
/>

<DesktopLiveView
  matchId={matchId}
  teamName={teamName}
  awayName={awayName}
  homeXg={homeXg}
  awayXg={awayXg}
  activeFormationPlayerIds={activeFormationPlayerIds}
  homeState={homeState}
  awayState={awayState}
  period={period}
  setPeriod={setPeriod}
  strengthUpdating={strengthUpdating}
  setEvenStrength={setEvenStrength}
  setIsEventLogOpen={setIsEventLogOpen}
  deleteLatestEvent={deleteLatestEvent}
  eventsCount={events.length}
  deletingLatest={deletingLatest}
  homeBaseTypes={homeBaseTypes}
  awayBaseTypes={awayBaseTypes}
  addSituation={addSituation}
  savingKey={savingKey}
  startShotOnlyFlow={startShotOnlyFlow}
  players={players}
  transitionChoice={transitionChoice}
  desktopDraft={desktopDraft}
  getCurrentStrengthState={getCurrentStrengthState}
  setTransitionChoice={setTransitionChoice}
  openShotFlowFromTransition={openShotFlowFromTransition}
  setDesktopGoalDraftFromTransition={setDesktopGoalDraftFromTransition}
  setDesktopDraft={setDesktopDraft}
  zoneRef={zoneRef}
  latest={latest}
  situationTypes={situationTypes}
  savingDesktopShot={savingDesktopShot}
  handleDesktopZoneClick={handleDesktopZoneClick}
  clearTransientUi={clearTransientUi}
  saveDesktopShot={saveDesktopShot}
  truncateTeam={truncateTeam}
  livePanelClass={livePanelClass}
  labelTextClass={labelTextClass}
  resolveFourOnFour={resolveFourOnFour}
  activateFourOnFour={activateFourOnFour}
/>
      
      <LiveTransitionChoiceSheet
        isOpen={!!transitionChoice}
        awayName={awayName}
        teamName={teamName}
        matchId={matchId}
        period={period}
        transitionChoice={transitionChoice}
        onClose={() => setTransitionChoice(null)}
        onLogShot={() =>
          transitionChoice && openShotFlowFromTransition(transitionChoice)
        }
        onLogDirectGoal={() =>
          transitionChoice && goToDirectGoalFromTransition(transitionChoice)
        }
      />

      <LivePostSituationSheet
        isOpen={!!postSituation && !transitionChoice}
        awayName={awayName}
        teamName={teamName}
        postSituation={postSituation}
        onClose={() => setPostSituation(null)}
        onLogShot={() => goToShotStep()}
        onLogDirectGoal={() => goToShotStep("goal")}
      />

      <LiveEventLogSheet
        isOpen={isEventLogOpen}
        events={events}
        shots={shots}
        situationTypes={situationTypes}
        teamName={teamName}
        awayName={awayName}
        deletingItemId={deletingItemId}
        onClose={() => setIsEventLogOpen(false)}
        onDeleteSituation={deleteSituationById}
        onDeleteShot={deleteShotById}
      />

      
    </main>
  );
}
