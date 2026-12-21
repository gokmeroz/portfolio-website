import { useEffect, useMemo, useRef, useState } from "react";
import { useDiscovery } from "../../lib/discovery";
import { isEntranceCode } from "../../lib/konami";
import { ALL_INTENTS, type GuideVisitorPersona } from "../../data/spiderGuide";
import {
  advanceContext,
  executeGuideActions,
  loadGuideContext,
  matchIntent,
  noopAnalytics,
  resetGuideContext,
  setFocusMode,
  suggestQuestions,
} from "../../lib/spiderGuide";
import type {
  GuideIntent,
  GuideSessionContext,
} from "../../lib/spiderGuide/types";
import type { GuideSuggestion } from "../../lib/spiderGuide/suggestQuestions";
import SpiderGuidePanel from "./SpiderGuidePanel";
import type { SpiderGuideLogEntry } from "./SpiderGuideResults";

const SCAN_DELAY_MS = 350;
const DEBOUNCE_MS = 150;
const RESET_PHRASES = new Set([
  "reset",
  "reset guide",
  "start over",
  "clear topic",
  "clear context",
]);

let entryId = 0;
const nextEntryId = () => entryId++;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export default function SpiderGuide({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { open: show } = useDiscovery();
  const [context, setContext] = useState<GuideSessionContext>(() =>
    loadGuideContext(),
  );
  const [entries, setEntries] = useState<SpiderGuideLogEntry[]>([]);
  const [selectedPersona, setSelectedPersona] =
    useState<GuideVisitorPersona>("recruiter");

  const [inputValue, setInputValue] = useState("");
  const [debouncedValue, setDebouncedValue] = useState("");
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);

  const logRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scans = useRef(new Set<number>());
  const debounceTimer = useRef<number | null>(null);

  const intentById = useMemo(
    () => new Map(ALL_INTENTS.map((intent) => [intent.id, intent] as const)),
    [],
  );
  const suggestions = useMemo(
    () => suggestQuestions(debouncedValue, ALL_INTENTS),
    [debouncedValue],
  );

  useEffect(() => {
    const log = logRef.current;
    const last = log?.lastElementChild;
    // Keep the start of long answers visible even on short mobile screens.
    if (log && last)
      log.scrollTop +=
        last.getBoundingClientRect().top - log.getBoundingClientRect().top - 12;
  }, [entries, open]);

  useEffect(() => {
    if (open && window.matchMedia("(pointer: fine)").matches)
      inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (debounceTimer.current) window.clearTimeout(debounceTimer.current);
    debounceTimer.current = window.setTimeout(
      () => setDebouncedValue(inputValue),
      DEBOUNCE_MS,
    );
    return () => {
      if (debounceTimer.current) window.clearTimeout(debounceTimer.current);
    };
  }, [inputValue]);

  useEffect(() => {
    const pending = scans.current;
    return () => {
      pending.forEach((id) => window.clearTimeout(id));
      if (debounceTimer.current) window.clearTimeout(debounceTimer.current);
    };
  }, []);

  function revealIntent(intent: GuideIntent) {
    setContext((prev) => advanceContext(prev, intent));
    executeGuideActions(
      intent.actions,
      {
        onSwitchMode: (mode) => setContext((prev) => setFocusMode(prev, mode)),
        onTriggerEasterEgg: () => {
          // No intent currently wires this; reserved for future easter-egg hooks.
        },
      },
      noopAnalytics,
    );
  }

  function pushEntry(query: string, result: SpiderGuideLogEntry["result"]) {
    const id = nextEntryId();
    setEntries((prev) => [...prev, { id, query, result, scanning: true }]);

    const reveal = () => {
      setEntries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, scanning: false } : e)),
      );
      if (result.status === "matched") revealIntent(result.intent);
    };

    if (prefersReducedMotion()) {
      reveal();
    } else {
      const timer = window.setTimeout(() => {
        scans.current.delete(timer);
        reveal();
      }, SCAN_DELAY_MS);
      scans.current.add(timer);
    }
  }

  function runQuery(raw: string) {
    const trimmed = raw.trim();
    if (!trimmed) return;

    setInputValue("");
    setSuggestionsOpen(false);
    setActiveSuggestionIndex(-1);

    if (isEntranceCode(trimmed)) {
      show("hq");
      return;
    }

    if (RESET_PHRASES.has(trimmed.toLowerCase())) {
      handleReset();
      return;
    }

    const result = matchIntent(trimmed, ALL_INTENTS, context);
    noopAnalytics({
      type: "question_submitted",
      intentId: result.status === "matched" ? result.intent.id : undefined,
      status: result.status,
    });
    pushEntry(trimmed, result);
  }

  function handleSelectIntent(intent: GuideIntent) {
    setInputValue("");
    setSuggestionsOpen(false);
    setActiveSuggestionIndex(-1);
    noopAnalytics({ type: "follow_up_selected", intentId: intent.id });
    pushEntry(intent.title, { status: "matched", intent, confidence: 1 });
  }

  function handleSelectSuggestion(suggestion: GuideSuggestion) {
    handleSelectIntent(suggestion.intent);
  }

  function handleInputChange(value: string) {
    setInputValue(value);
    setActiveSuggestionIndex(-1);
    setSuggestionsOpen(value.trim().length >= 2);
  }

  function closeGuide() {
    setSuggestionsOpen(false);
    // Keep pending answers, but don't navigate after the visitor leaves the guide.
    if (scans.current.size) {
      scans.current.forEach((id) => window.clearTimeout(id));
      scans.current.clear();
      setEntries((prev) =>
        prev.map((entry) =>
          entry.scanning ? { ...entry, scanning: false } : entry,
        ),
      );
    }
    onClose();
  }

  function handleReset() {
    setInputValue("");
    setSuggestionsOpen(false);
    setActiveSuggestionIndex(-1);
    scans.current.forEach((id) => window.clearTimeout(id));
    scans.current.clear();
    setContext(resetGuideContext());
    setEntries([]);
    window.setTimeout(() => inputRef.current?.focus(), 30);
  }

  return (
    <>
      <SpiderGuidePanel
        open={open}
        onClose={closeGuide}
        entries={entries}
        intentById={intentById}
        onSelectIntent={handleSelectIntent}
        selectedPersona={selectedPersona}
        onSelectPersona={setSelectedPersona}
        onReset={handleReset}
        logRef={logRef}
        inputRef={inputRef}
        inputValue={inputValue}
        onInputChange={handleInputChange}
        onSubmitQuery={runQuery}
        suggestions={suggestions}
        suggestionsOpen={suggestionsOpen}
        activeSuggestionIndex={activeSuggestionIndex}
        onActiveSuggestionIndexChange={setActiveSuggestionIndex}
        onSelectSuggestion={handleSelectSuggestion}
        onCloseSuggestions={() => setSuggestionsOpen(false)}
      />
    </>
  );
}
