export function formatAnalysisStrength(strength: string) {
  switch (strength) {
    case "even_strength":
      return "5v5";
    case "power_play":
      return "PP";
    case "box_play":
      return "BP";
    case "four_on_four":
      return "4v4";
    default:
      return strength;
  }
}
export function passesAnalysisTeamFilter(
  teamSide: "home" | "away" | null,
  filter: "all" | "home" | "away"
) {
  if (filter === "all") return true;
  return teamSide === filter;
}

export function passesAnalysisPeriodFilter(
  period: number,
  filter: "all" | "1" | "2" | "3" | "4"
) {
  if (filter === "all") return true;
  return String(period) === filter;
}
type AnalysisShotLike = {
  shot_result: string;
};

type AnalysisEventLike = {
  xg_value: number;
};

export function getAnalysisSummary(
  filteredEvents: AnalysisEventLike[],
  filteredShots: AnalysisShotLike[]
) {
  const xg = filteredEvents.reduce((sum, event) => sum + Number(event.xg_value), 0);
  const totalShots = filteredShots.length;
  const goals = filteredShots.filter((shot) => shot.shot_result === "goal").length;
  const onTarget = filteredShots.filter(
    (shot) => shot.shot_result === "goal" || shot.shot_result === "saved"
  ).length;
  const missed = filteredShots.filter((shot) => shot.shot_result === "missed").length;
  const blocked = filteredShots.filter((shot) => shot.shot_result === "blocked").length;

  return {
    xg,
    totalShots,
    goals,
    onTarget,
    missed,
    blocked,
    xgPerShot: totalShots > 0 ? xg / totalShots : 0,
    goalsMinusXg: goals - xg,
    shotOnTargetRate: totalShots > 0 ? (onTarget / totalShots) * 100 : 0,
    goalRate: totalShots > 0 ? (goals / totalShots) * 100 : 0,
  };
}
type AnalysisTeamEventLike = {
  team_side: "home" | "away" | null;
  xg_value: number;
};

type AnalysisTeamShotLike = {
  team_side: "home" | "away" | null;
  shot_result: string;
};

export function getAnalysisTeamBreakdown(
  filteredEvents: AnalysisTeamEventLike[],
  filteredShots: AnalysisTeamShotLike[]
) {
  const build = (side: "home" | "away") => {
    const sideEvents = filteredEvents.filter((event) => event.team_side === side);
    const sideShots = filteredShots.filter((shot) => shot.team_side === side);

    const xg = sideEvents.reduce((sum, event) => sum + Number(event.xg_value), 0);
    const shots = sideShots.length;
    const goals = sideShots.filter((shot) => shot.shot_result === "goal").length;
    const onTarget = sideShots.filter(
      (shot) => shot.shot_result === "goal" || shot.shot_result === "saved"
    ).length;

    return {
      xg,
      shots,
      goals,
      onTarget,
      xgPerShot: shots > 0 ? xg / shots : 0,
      shotAccuracy: shots > 0 ? (onTarget / shots) * 100 : 0,
    };
  };

  return {
    home: build("home"),
    away: build("away"),
  };
}
type AnalysisPeriodEventLike = {
  period: number;
  xg_value: number;
};

type AnalysisPeriodShotLike = {
  period: number;
  shot_result: string;
};

export function getAnalysisPeriodBreakdown(
  filteredEvents: AnalysisPeriodEventLike[],
  filteredShots: AnalysisPeriodShotLike[]
) {
  return [1, 2, 3, 4].map((period) => {
    const periodEvents = filteredEvents.filter((event) => event.period === period);
    const periodShots = filteredShots.filter((shot) => shot.period === period);

    return {
      period,
      xg: periodEvents.reduce((sum, event) => sum + Number(event.xg_value), 0),
      shots: periodShots.length,
      goals: periodShots.filter((shot) => shot.shot_result === "goal").length,
    };
  });
}
type AnalysisStrengthShotLike = {
  strength_state: "even_strength" | "power_play" | "box_play" | string | null;
  situation_event_id: string | null;
  shot_result: string;
};

type AnalysisStrengthEventLike = {
  id: string;
  xg_value: number;
};

export function getAnalysisStrengthBreakdown(
  filteredEvents: AnalysisStrengthEventLike[],
  filteredShots: AnalysisStrengthShotLike[]
) {
  const strengths = [
  "even_strength",
  "power_play",
  "box_play",
  "four_on_four"
];

  return strengths.map((strength) => {
    const strengthShots = filteredShots.filter(
      (shot) => shot.strength_state === strength
    );

    const linkedSituationIds = new Set(
      strengthShots
        .map((shot) => shot.situation_event_id)
        .filter((value): value is string => Boolean(value))
    );

    const strengthEvents = filteredEvents.filter((event) =>
      linkedSituationIds.has(event.id)
    );

    return {
      strength,
      xg: strengthEvents.reduce((sum, event) => sum + Number(event.xg_value), 0),
      shots: strengthShots.length,
      goals: strengthShots.filter((shot) => shot.shot_result === "goal").length,
    };
  });
}
type AnalysisSituationEventLike = {
  id: string;
  situation_type_key: string;
  xg_value: number;
};

type AnalysisSituationShotLike = {
  situation_event_id: string | null;
  shot_result: string;
};

type AnalysisSituationTypeLike = {
  key: string;
  label: string;
};

export function getAnalysisSituationSummary(
  filteredEvents: AnalysisSituationEventLike[],
  filteredShots: AnalysisSituationShotLike[],
  situationTypes: AnalysisSituationTypeLike[]
) {
  return situationTypes
    .map((type) => {
      const typeEvents = filteredEvents.filter(
        (event) => event.situation_type_key === type.key
      );

      const ids = new Set(typeEvents.map((event) => event.id));

      const typeShots = filteredShots.filter(
        (shot) =>
          shot.situation_event_id &&
          ids.has(shot.situation_event_id)
      );

      const xg = typeEvents.reduce(
        (sum, event) => sum + Number(event.xg_value),
        0
      );

      const goals = typeShots.filter(
        (shot) => shot.shot_result === "goal"
      ).length;

      const shots = typeShots.length;

      return {
        key: type.key,
        label: type.label,
        events: typeEvents.length,
        shots,
        goals,
        xg,
        xgPerEvent: typeEvents.length > 0 ? xg / typeEvents.length : 0,
        xgPerShot: shots > 0 ? xg / shots : 0,
        shotShare: filteredShots.length > 0
          ? (shots / filteredShots.length) * 100
          : 0,
      };
    })
    .filter((row) => row.events > 0 || row.shots > 0)
    .sort((a, b) => b.xg - a.xg);
}