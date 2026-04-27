"use client";

import { PointerEvent, useRef, useState } from "react";
import {
  FormationPlayer,
  FormationSlot,
} from "@/features/formations/types/formations";
import {
  clampFormationCoordinate,
  getFormationRoleShortLabel,
  getPlayerName,
  getPlayerNumber,
  sortFormationSlots,
} from "@/features/formations/lib/formation-utils";

type FormationBoardProps = {
  slots: FormationSlot[];
  players: FormationPlayer[];
  selectedSlotId: string | null;
  onSelectSlot: (slotId: string) => void;
  onMoveSlot: (slotId: string, x: number, y: number) => void;
};

export default function FormationBoard({
  slots,
  players,
  selectedSlotId,
  onSelectSlot,
  onMoveSlot,
}: FormationBoardProps) {
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [draggingSlotId, setDraggingSlotId] = useState<string | null>(null);

  function getPointerPosition(event: PointerEvent<HTMLButtonElement>) {
    const board = boardRef.current;
    if (!board) return null;

    const rect = board.getBoundingClientRect();

    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    return {
      x: clampFormationCoordinate(x),
      y: clampFormationCoordinate(y),
    };
  }

  function handlePointerDown(
    event: PointerEvent<HTMLButtonElement>,
    slotId: string
  ) {
    onSelectSlot(slotId);
    setDraggingSlotId(slotId);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (!draggingSlotId) return;

    const position = getPointerPosition(event);
    if (!position) return;

    onMoveSlot(draggingSlotId, position.x, position.y);
  }

  function handlePointerUp(event: PointerEvent<HTMLButtonElement>) {
    setDraggingSlotId(null);

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  return (
    <div className="fb-panel p-3 sm:p-4">
      <div
        ref={boardRef}
        className="relative mx-auto aspect-[3/4] min-h-[360px] w-full max-w-[620px] overflow-hidden rounded-[1.75rem] border border-emerald-300/20 bg-[radial-gradient(circle_at_50%_18%,rgba(34,197,94,0.22),transparent_34%),linear-gradient(180deg,rgba(6,78,59,0.88),rgba(3,31,28,0.96))] shadow-[0_0_40px_rgba(16,185,129,0.12)] sm:aspect-[4/3] sm:min-h-[420px] xl:max-w-[680px]"
      >
        <div className="absolute inset-x-[8%] top-[8%] h-[20%] rounded-b-[2rem] border-x border-b border-white/20" />
        <div className="absolute inset-x-[18%] top-[8%] h-[9%] rounded-b-[1.5rem] border-x border-b border-white/20" />
        <div className="absolute left-1/2 top-[8%] h-[2.5%] w-[16%] -translate-x-1/2 rounded-b-full border-x border-b border-white/25" />

        <div className="absolute inset-x-[8%] bottom-[8%] h-[20%] rounded-t-[2rem] border-x border-t border-white/20" />
        <div className="absolute inset-x-[18%] bottom-[8%] h-[9%] rounded-t-[1.5rem] border-x border-t border-white/20" />
        <div className="absolute bottom-[8%] left-1/2 h-[2.5%] w-[16%] -translate-x-1/2 rounded-t-full border-x border-t border-white/25" />

        <div className="absolute left-0 right-0 top-1/2 border-t border-white/15" />
        <div className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15" />

        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(0deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:36px_36px]" />

        {sortFormationSlots(slots).map((slot) => {
          const playerName = getPlayerName(players, slot.playerId);
          const playerNumber = getPlayerNumber(players, slot.playerId);
          const isSelected = selectedSlotId === slot.id;

          return (
            <button
              key={slot.id}
              type="button"
              onPointerDown={(event) => handlePointerDown(event, slot.id)}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`absolute z-10 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 touch-none flex-col items-center justify-center rounded-2xl border px-2 text-center shadow-lg transition sm:h-24 sm:w-24 ${
                isSelected
                  ? "border-cyan-300 bg-cyan-300/20 ring-4 ring-cyan-300/15"
                  : playerName
                  ? "border-white/25 bg-slate-950/80 hover:border-white/45"
                  : "border-dashed border-white/25 bg-white/10 hover:bg-white/15"
              }`}
              style={{
                left: `${slot.x}%`,
                top: `${slot.y}%`,
              }}
              aria-label={`Välj position ${slot.roleKey}`}
            >
              <span className="text-[10px] font-semibold uppercase tracking-wide text-white/50">
                {getFormationRoleShortLabel(slot.roleKey)}
              </span>

              {playerName ? (
                <>
                  <span className="mt-1 line-clamp-2 text-xs font-semibold leading-tight text-white sm:text-sm">
                    {playerName}
                  </span>
                  {playerNumber !== null && (
                    <span className="mt-1 rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-white/80">
                      #{playerNumber}
                    </span>
                  )}
                </>
              ) : (
                <span className="mt-1 text-xs font-medium text-white/65">
                  Välj spelare
                </span>
              )}
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-xs fb-muted">
        Tips: dra positionerna på desktop. På mobil kan du också trycka på en
        position och välja spelare i listan.
      </p>
    </div>
  );
}