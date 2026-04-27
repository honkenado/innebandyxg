export type ShotZone = "A" | "B" | "C" | "D";

export function getShotZone(x: number, y: number): ShotZone {
  if (x >= 30 && x <= 70 && y >= 16 && y <= 50) {
    return "A";
  }

  const leftC = x >= 0 && x <= 22 && y >= 20 && y <= 78;
  const rightC = x >= 78 && x <= 100 && y >= 20 && y <= 78;

  if (leftC || rightC) {
    return "C";
  }

  if (x >= 24 && x <= 76 && y >= 16 && y <= 70) {
    return "B";
  }

  return "D";
}

export function getShotZoneLabel(zone: ShotZone) {
  switch (zone) {
    case "A":
      return "A-zon";
    case "B":
      return "B-zon";
    case "C":
      return "C-zon";
    case "D":
      return "D-zon";
    default:
      return "Okänd zon";
  }
}

export function getShotZoneBadgeClass(zone: ShotZone) {
  switch (zone) {
    case "A":
      return "border-red-300/30 bg-red-500/15 text-red-100";
    case "B":
      return "border-orange-300/30 bg-orange-500/15 text-orange-100";
    case "C":
      return "border-yellow-300/30 bg-yellow-500/15 text-yellow-100";
    case "D":
      return "border-cyan-300/30 bg-cyan-500/15 text-cyan-100";
    default:
      return "border-white/10 bg-white/5 text-white";
  }
}

export function getShotZoneOverlayClass(zone: ShotZone) {
  switch (zone) {
    case "A":
      return "bg-red-500/32";
    case "B":
      return "bg-orange-500/28";
    case "C":
      return "bg-yellow-400/28";
    case "D":
      return "bg-cyan-500/12";
    default:
      return "bg-white/5";
  }
}

export function getDisplayShotZone(
  x: number,
  y: number,
  result?: string | null
): ShotZone {
  const baseZone = getShotZone(x, y);

  if (baseZone === "A" && result === "blocked") {
    return "B";
  }

  return baseZone;
}