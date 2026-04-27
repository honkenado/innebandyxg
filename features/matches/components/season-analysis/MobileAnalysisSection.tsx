import type { ReactNode } from "react";

type Props = {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
};

export default function MobileAnalysisSection({
  title,
  defaultOpen = false,
  children,
}: Props) {
  return (
    <>
      <details open={defaultOpen} className="group w-full md:hidden">
        <summary className="mb-3 flex cursor-pointer list-none items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-semibold text-white">
          <span>{title}</span>

          <span className="text-white/50 transition group-open:rotate-180">
            ↓
          </span>
        </summary>

        <div className="w-full [&>*]:w-full">{children}</div>
      </details>

      <div className="hidden w-full md:block [&>*]:w-full">{children}</div>
    </>
  );
}