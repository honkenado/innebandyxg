"use client";

import type { RefObject } from "react";
import {
  getSituationLabel,
  shortenLabel,
} from "../lib/live-utils";
import { formatStrengthState } from "@/features/matches/lib/strength-state";
import {
  getDisplayShotZone,
  getShotZoneBadgeClass,
  getShotZoneLabel,
} from "../lib/shot-zones";
import type {
  DesktopShotDraft,
  SituationEventRow,
  SituationTypeRow,
} from "../lib/live-types";
import type { LiveStrengthState } from "@/features/matches/types/live-view.types";

type Props = {
  zoneRef: RefObject<HTMLDivElement | null>;
  desktopDraft: DesktopShotDraft | null;
  latest: SituationEventRow | null;
  awayName: string;
  teamName: string;
  situationTypes: SituationTypeRow[];
  savingDesktopShot: boolean;
  getCurrentStrengthState: (
    teamSide: "home" | "away"
  ) => LiveStrengthState;
  onZoneClick: (clientX: number, clientY: number) => void;
  onCancel: () => void;
  onSave: () => void;
};

export default function DesktopShotMapPanel({
  zoneRef,
  desktopDraft,
  latest,
  awayName,
  teamName,
  situationTypes,
  savingDesktopShot,
  getCurrentStrengthState,
  onZoneClick,
  onCancel,
  onSave,
}: Props) {
  function handleTouch(e: React.TouchEvent<HTMLDivElement>) {
    const touch = e.touches[0] ?? e.changedTouches[0];
    if (!touch) return;
    onZoneClick(touch.clientX, touch.clientY);
  }

  let selectedZone: "A" | "B" | "C" | "D" | null = null;

if (desktopDraft && desktopDraft.x !== null && desktopDraft.y !== null) {
  selectedZone = getDisplayShotZone(
    desktopDraft.x,
    desktopDraft.y,
    desktopDraft.shotResult
  );
}

  return (
    <section className="min-h-0 overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,31,54,0.92)_0%,rgba(10,18,34,0.92)_100%)] p-5 shadow-[0_18px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#dbe8ff]/42">
            Högerpanel
          </p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-white">
            Skottposition
          </h2>
        </div>

        {desktopDraft && (
          <div className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-200">
            Aktiv
          </div>
        )}
      </div>

      {!desktopDraft ? (
        <div className="mt-4 rounded-[24px] border border-dashed border-white/10 bg-black/15 p-5 text-sm text-[#dbe8ff]/58">
          När en skottrelevant post är aktiv visas skottposition här.
        </div>
      ) : (
        <div className="mt-4 flex h-[calc(100%-4.5rem)] flex-col gap-4">
          <div
            ref={zoneRef}
            onClick={(e) => onZoneClick(e.clientX, e.clientY)}
            onTouchStart={handleTouch}
            onTouchMove={handleTouch}
            className="relative flex-1 cursor-crosshair touch-none overflow-hidden rounded-[2rem] border border-cyan-300/30 bg-[#78A7D1] shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_24px_50px_rgba(0,0,0,0.22)]"
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.12),transparent_40%)]" />

            {/* C-zon vänster */}
            <div className="pointer-events-none absolute left-0 top-[20%] h-[58%] w-[22%] rounded-r-[38%] border-r border-y border-white/20 bg-yellow-400/28" />

            {/* C-zon höger */}
            <div className="pointer-events-none absolute right-0 top-[20%] h-[58%] w-[22%] rounded-l-[38%] border-l border-y border-white/20 bg-yellow-400/28" />

            {/* B-zon */}
            <div className="pointer-events-none absolute left-[24%] top-[16%] h-[54%] w-[52%] rounded-b-[38%] rounded-t-[18%] border border-white/20 bg-orange-500/28" />

            {/* A-zon */}
            <div className="pointer-events-none absolute left-[30%] top-[16%] h-[34%] w-[40%] rounded-b-[34%] rounded-t-[16%] border border-white/20 bg-red-500/32" />

            {/* Målområde */}
            <div className="pointer-events-none absolute left-1/2 top-[14%] h-[22%] w-[30%] -translate-x-1/2 border-2 border-white/80 bg-[#0B67A4]" />
            <div className="pointer-events-none absolute left-1/2 top-[17.5%] h-[5.5%] w-[14%] -translate-x-1/2 border-2 border-white/80 bg-[#9BBBE0]" />

            <div className="pointer-events-none absolute left-[8%] top-[15%] text-3xl text-white/90">
              +
            </div>
            <div className="pointer-events-none absolute right-[8%] top-[15%] text-3xl text-white/90">
              +
            </div>

            {desktopDraft.x !== null && desktopDraft.y !== null && (
              <div
                className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#04111d] shadow-[0_0_0_4px_rgba(0,194,255,0.18),0_6px_18px_rgba(0,0,0,0.35)]"
                style={{
                  left: `${desktopDraft.x}%`,
                  top: `${desktopDraft.y}%`,
                }}
              />
            )}

            {/* Zonetiketter */}
            <div className="pointer-events-none absolute left-1/2 top-[29%] -translate-x-1/2 text-[42px] font-extrabold text-white/92">
              A
            </div>
            <div className="pointer-events-none absolute left-1/2 top-[57%] -translate-x-1/2 text-[38px] font-extrabold text-white/88">
              B
            </div>
            <div className="pointer-events-none absolute left-[15%] top-[48%] -translate-x-1/2 text-[34px] font-extrabold text-white/88">
              C
            </div>
            <div className="pointer-events-none absolute right-[15%] top-[48%] translate-x-1/2 text-[34px] font-extrabold text-white/88">
              C
            </div>
            <div className="pointer-events-none absolute left-1/2 bottom-[12%] -translate-x-1/2 text-[36px] font-extrabold text-white/80">
              D
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <div className="rounded-[20px] border border-white/10 bg-black/20 px-3 py-3 text-sm text-[#dbe8ff]/65">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#dbe8ff]/42">
                X
              </span>
              <span className="mt-1 block font-medium text-white">
                {desktopDraft.x ?? "—"}
              </span>
            </div>

            <div className="rounded-[20px] border border-white/10 bg-black/20 px-3 py-3 text-sm text-[#dbe8ff]/65">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#dbe8ff]/42">
                Y
              </span>
              <span className="mt-1 block font-medium text-white">
                {desktopDraft.y ?? "—"}
              </span>
            </div>

            <div className="rounded-[20px] border border-white/10 bg-black/20 px-3 py-3 text-sm text-[#dbe8ff]/65">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#dbe8ff]/42">
                Styrka
              </span>
              <span className="mt-1 block truncate font-medium text-white">
                {formatStrengthState(
                  getCurrentStrengthState(desktopDraft.teamSide)
                )}
              </span>
            </div>

            <div
              className={`rounded-[20px] border px-3 py-3 text-sm ${
                selectedZone
                  ? getShotZoneBadgeClass(selectedZone)
                  : "border-white/10 bg-black/20 text-[#dbe8ff]/65"
              }`}
            >
              <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] opacity-70">
                Zon
              </span>
              <span className="mt-1 block font-semibold">
                {selectedZone ? getShotZoneLabel(selectedZone) : "—"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onCancel}
              className="rounded-[22px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-medium text-white transition hover:border-white/20 hover:bg-white/[0.08]"
            >
              Avbryt
            </button>

            <button
              onClick={onSave}
              disabled={savingDesktopShot}
              className="flex-1 rounded-[22px] border border-cyan-300/35 bg-[linear-gradient(180deg,rgba(68,214,255,1)_0%,rgba(0,194,255,1)_100%)] px-4 py-3 text-sm font-semibold text-[#04111d] shadow-[0_0_28px_rgba(0,194,255,0.24)] transition hover:brightness-105 disabled:opacity-60"
            >
              {savingDesktopShot ? "Sparar..." : "Spara skott"}
            </button>
          </div>

          <div className="rounded-[24px] border border-white/10 bg-black/20 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#dbe8ff]/42">
              Senaste händelse
            </p>

            {latest ? (
              <div className="mt-3 flex items-center justify-between gap-3 rounded-[20px] border border-white/10 bg-white/[0.04] px-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm text-white/85">
                    {latest.team_side === "away" ? awayName : teamName} –{" "}
                    {shortenLabel(
                      getSituationLabel(
                        latest.situation_type_key,
                        situationTypes
                      )
                    )}
                  </p>
                  <p className="text-xs text-[#dbe8ff]/45">Period {latest.period}</p>
                </div>

                <div className="rounded-2xl border border-cyan-300/20 bg-cyan-400/10 px-3 py-1.5 text-sm font-semibold text-cyan-100">
                  +{Number(latest.xg_value).toFixed(2)}
                </div>
              </div>
            ) : (
              <p className="mt-3 text-sm text-[#dbe8ff]/55">Inget loggat ännu.</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}