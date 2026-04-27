type Props = {
  label: string;
  onShot: () => void;
  onGoal: () => void;
};

export default function PpActionCard({ label, onShot, onGoal }: Props) {
  return (
    <div className="rounded-[24px] border border-cyan-300/15 bg-[linear-gradient(180deg,rgba(0,194,255,0.1)_0%,rgba(255,255,255,0.03)_100%)] p-3 shadow-[0_12px_28px_rgba(0,0,0,0.18)]">
      <div className="text-sm font-semibold text-white">{label}</div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          onClick={onShot}
          className="rounded-2xl border border-cyan-300/35 bg-[linear-gradient(180deg,rgba(68,214,255,1)_0%,rgba(0,194,255,1)_100%)] px-3 py-3 text-sm font-semibold text-[#04111d] shadow-[0_0_24px_rgba(0,194,255,0.22)] transition hover:brightness-105"
        >
          PP-skott
        </button>
        <button
          onClick={onGoal}
          className="rounded-2xl border border-lime-300/35 bg-[linear-gradient(180deg,rgba(210,255,86,1)_0%,rgba(183,255,0,1)_100%)] px-3 py-3 text-sm font-semibold text-[#101900] shadow-[0_0_24px_rgba(183,255,0,0.2)] transition hover:brightness-105"
        >
          PP-mål
        </button>
      </div>
    </div>
  );
}