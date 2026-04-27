"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type ShotResult = "goal" | "saved" | "missed" | "blocked";
type TeamSide = "home" | "away";
type StrengthState =
  | "even_strength"
  | "power_play"
  | "box_play"
  | "four_on_four";

type Props = {
  matchId: string;
  teamId: string;
  homeLabel: string;
  awayLabel: string;
};

const ACTIONS: { label: string; result: ShotResult; className: string }[] = [
  {
    label: "Mål",
    result: "goal",
    className: "border-lime-300/30 bg-lime-400/15 text-lime-100",
  },
  {
    label: "På mål / räddning",
    result: "saved",
    className: "border-cyan-300/30 bg-cyan-400/15 text-cyan-100",
  },
  {
    label: "Utanför",
    result: "missed",
    className: "border-yellow-300/30 bg-yellow-400/15 text-yellow-100",
  },
  {
    label: "Blockerat",
    result: "blocked",
    className: "border-orange-300/30 bg-orange-400/15 text-orange-100",
  },
];

export default function SimpleLiveLogger({
  matchId,
  teamId,
  homeLabel,
  awayLabel,
}: Props) {
  const supabase = createClient();

  const [userId, setUserId] = useState<string | null>(null);
  const [period, setPeriod] = useState("1");
  const [teamSide, setTeamSide] = useState<TeamSide>("home");
  const [strengthState, setStrengthState] =
    useState<StrengthState>("even_strength");
  const [position, setPosition] = useState<{ x: number; y: number } | null>(
    null
  );
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      setUserId(user?.id ?? null);
    }

    void loadUser();
  }, [supabase]);

  function handleMapClick(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();

    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setPosition({
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
    });

    setMessage("");
  }

  async function logShot(result: ShotResult) {
    if (!position) {
      setMessage("Välj först skottposition på kartan.");
      return;
    }

    if (!userId) {
      setMessage("Kunde inte hitta inloggad användare.");
      return;
    }

    setSavingKey(result);
    setMessage("");

    const { error } = await supabase.from("shot_events").insert({
      match_id: matchId,
      team_id: teamId,
      created_by: userId,
      team_side: teamSide,
      period: Number(period),
      match_second: 0,
      x: position.x,
      y: position.y,
      shot_zone: null,
      shot_result: result,
      shot_type: "simple",
      notes: null,
      strength_state: strengthState,
      situation_event_id: null,
    });

    if (error) {
      setMessage(error.message);
    } else {
      const teamName = teamSide === "home" ? homeLabel : awayLabel;
      setMessage(`${teamName}: ${getResultLabel(result)} sparat.`);
      setPosition(null);
    }

    setSavingKey(null);
  }

  return (
    <section className="mt-2 grid gap-2 md:mt-6 md:gap-4">
      <div className="rounded-[22px] border border-white/10 bg-white/[0.035] px-2 pb-2 pt-3 shadow-inner shadow-white/[0.03] md:rounded-[24px] md:p-3">
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3">
          <div className="min-w-0">
            <label className="mb-1.5 block text-[11px] font-medium leading-normal text-white/70 md:text-sm">
              Period
            </label>

            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="fb-select h-10 w-full min-w-0 text-xs md:h-12 md:text-sm"
            >
              <option value="1">Period 1</option>
              <option value="2">Period 2</option>
              <option value="3">Period 3</option>
              <option value="4">Övertid</option>
            </select>
          </div>

          <div className="min-w-0">
            <label className="mb-1.5 block text-[11px] font-medium leading-normal text-white/70 md:text-sm">
              Spelform
            </label>

            <select
              value={strengthState}
              onChange={(e) =>
                setStrengthState(e.target.value as StrengthState)
              }
              className="fb-select h-10 w-full min-w-0 text-xs md:h-12 md:text-sm"
            >
              <option value="even_strength">5v5</option>
              <option value="power_play">Power play</option>
              <option value="box_play">Boxplay</option>
              <option value="four_on_four">4v4</option>
            </select>
          </div>

          <div className="col-span-2 min-w-0 md:col-span-1">
            <label className="mb-1.5 block text-[11px] font-medium leading-normal text-white/70 md:text-sm">
              Lag
            </label>

            <div className="grid grid-cols-2 gap-1 rounded-2xl border border-white/10 bg-white/[0.04] p-1">
              <button
                type="button"
                onClick={() => setTeamSide("home")}
                className={`min-w-0 truncate rounded-xl px-2 py-2 text-xs font-semibold md:px-3 md:py-3 md:text-sm ${
                  teamSide === "home"
                    ? "bg-cyan-300 text-slate-950"
                    : "text-white/65"
                }`}
              >
                {homeLabel}
              </button>

              <button
                type="button"
                onClick={() => setTeamSide("away")}
                className={`min-w-0 truncate rounded-xl px-2 py-2 text-xs font-semibold md:px-3 md:py-3 md:text-sm ${
                  teamSide === "away"
                    ? "bg-cyan-300 text-slate-950"
                    : "text-white/65"
                }`}
              >
                {awayLabel}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-[22px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,31,54,0.92)_0%,rgba(10,18,34,0.92)_100%)] p-3 md:rounded-[28px] md:p-4">
        <h2 className="text-base font-semibold text-white md:text-lg">
          Välj skottposition
        </h2>

        <p className="mt-1 text-xs text-[#dbe8ff]/55 md:text-sm">
          Klicka på planen där skottet kom ifrån.
        </p>

        <div
          onClick={handleMapClick}
          style={{ height: "clamp(235px, 36vh, 350px)" }}
          className="relative mx-auto mt-3 w-full max-w-[620px] cursor-crosshair overflow-hidden rounded-[18px] border border-cyan-200/40 bg-[#7fb0d6] md:mt-4 md:h-[460px] md:max-w-[680px] md:rounded-[24px]"
        >
          <div className="absolute inset-x-0 top-0 h-[20%] bg-[#86b8dc]" />
          <div className="absolute inset-x-0 bottom-0 h-[22%] bg-[#7fb0d6]" />

          <div className="absolute left-0 top-[20%] h-[58%] w-[20%] rounded-r-[40%] bg-lime-200/40" />
          <div className="absolute right-0 top-[20%] h-[58%] w-[20%] rounded-l-[40%] bg-lime-200/40" />

          <div className="absolute left-[24%] top-[18%] h-[52%] w-[52%] rounded-[34%] bg-stone-400/70" />
          <div className="absolute left-[30%] top-[18%] h-[31%] w-[40%] rounded-b-[34%] bg-red-400/65" />

          <div className="absolute left-[35%] top-[14%] h-[22%] w-[30%] border-2 border-white/90 bg-blue-700/80" />
          <div className="absolute left-[43%] top-[18%] h-[5%] w-[14%] border-2 border-white/90 bg-white/25" />

          <div className="absolute left-[48%] top-[30%] text-3xl font-black text-white md:text-4xl">
            A
          </div>
          <div className="absolute left-[49%] top-[56%] text-3xl font-black text-white md:text-4xl">
            B
          </div>
          <div className="absolute left-[14%] top-[46%] text-3xl font-black text-white md:text-4xl">
            C
          </div>
          <div className="absolute right-[14%] top-[46%] text-3xl font-black text-white md:text-4xl">
            C
          </div>
          <div className="absolute left-[49%] bottom-[12%] text-3xl font-black text-white md:text-4xl">
            D
          </div>

          {position ? (
            <span
              className="absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_20px_rgba(255,255,255,0.9)] ring-4 ring-cyan-300/60"
              style={{ left: `${position.x}%`, top: `${position.y}%` }}
            />
          ) : null}
        </div>

        <div className="mt-2 grid grid-cols-2 gap-2 md:mt-4 md:grid-cols-4 md:gap-3">
          {ACTIONS.map((action) => (
            <button
              key={action.result}
              type="button"
              disabled={savingKey !== null}
              onClick={() => logShot(action.result)}
              className={`min-h-[40px] rounded-[12px] border px-2 py-1.5 text-center text-[11px] font-semibold disabled:opacity-50 md:min-h-[76px] md:rounded-[22px] md:px-3 md:py-4 md:text-sm ${action.className}`}
            >
              {savingKey === action.result ? "Sparar..." : action.label}
            </button>
          ))}
        </div>
      </div>

      {message ? (
        <div className="rounded-[20px] border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white/75">
          {message}
        </div>
      ) : null}
    </section>
  );
}

function getResultLabel(result: ShotResult) {
  if (result === "goal") return "mål";
  if (result === "saved") return "skott på mål";
  if (result === "missed") return "skott utanför";
  return "blockerat skott";
}