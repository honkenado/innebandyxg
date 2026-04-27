"use client";

import { useState } from "react";
import type {
  DesktopShotDraft,
  TransitionChoiceState,
} from "@/app/matches/[id]/live/lib/live-types";

export function useLiveUi() {
  const [period, setPeriod] = useState(1);
  const [isEventLogOpen, setIsEventLogOpen] = useState(false);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [transitionChoice, setTransitionChoice] =
    useState<TransitionChoiceState>(null);
  const [desktopDraft, setDesktopDraft] =
    useState<DesktopShotDraft | null>(null);

  return {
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
  };
}