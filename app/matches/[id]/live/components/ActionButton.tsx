type Props = {
  onClick: () => void;
  disabled: boolean;
  accent: "home" | "away";
  loading: boolean;
};

export default function ActionButton({
  onClick,
  disabled,
  accent,
  loading,
}: Props) {
  const cls =
    accent === "home"
      ? "border-lime-300/25 bg-[linear-gradient(180deg,rgba(183,255,0,0.2)_0%,rgba(183,255,0,0.12)_100%)] text-lime-100 shadow-[0_0_24px_rgba(183,255,0,0.12)] hover:border-lime-300/40 hover:bg-[linear-gradient(180deg,rgba(183,255,0,0.28)_0%,rgba(183,255,0,0.16)_100%)]"
      : "border-orange-300/25 bg-[linear-gradient(180deg,rgba(255,122,0,0.2)_0%,rgba(255,122,0,0.12)_100%)] text-orange-100 shadow-[0_0_24px_rgba(255,122,0,0.12)] hover:border-orange-300/40 hover:bg-[linear-gradient(180deg,rgba(255,122,0,0.28)_0%,rgba(255,122,0,0.16)_100%)]";

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex h-11 min-w-[72px] items-center justify-center rounded-2xl border px-3 text-sm font-semibold transition active:scale-[0.98] disabled:opacity-60 ${cls}`}
    >
      {loading ? "..." : "+"}
    </button>
  );
}