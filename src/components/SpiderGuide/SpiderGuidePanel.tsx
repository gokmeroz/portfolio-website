import { TourWelcome } from "./GuideTour";
import { X, RotateCcw } from "lucide-react";
import spider from "../../assets/icons/spider.svg";
import Modal from "../Modal";
import {
  PERSONA_GROUPS,
  type GuideVisitorPersona,
} from "../../data/spiderGuide";
import type { GuideIntent } from "../../lib/spiderGuide/types";
import type { GuideSuggestion } from "../../lib/spiderGuide/suggestQuestions";
import SpiderGuideInput from "./SpiderGuideInput";
import SpiderGuideSuggestions from "./SpiderGuideSuggestions";
import SpiderGuideResults, {
  type SpiderGuideLogEntry,
} from "./SpiderGuideResults";

const LISTBOX_ID = "spidey-guide-suggestions";

type SpiderGuidePanelProps = {
  open: boolean;
  onClose: () => void;
  entries: SpiderGuideLogEntry[];
  intentById: Map<string, GuideIntent>;
  onSelectIntent: (intent: GuideIntent) => void;
  selectedPersona: GuideVisitorPersona;
  onSelectPersona: (persona: GuideVisitorPersona) => void;
  onReset: () => void;
  logRef: React.RefObject<HTMLDivElement | null>;
  inputRef: React.RefObject<HTMLInputElement | null>;
  inputValue: string;
  onInputChange: (value: string) => void;
  onSubmitQuery: (value: string) => void;
  suggestions: GuideSuggestion[];
  suggestionsOpen: boolean;
  activeSuggestionIndex: number;
  onActiveSuggestionIndexChange: (index: number) => void;
  onSelectSuggestion: (suggestion: GuideSuggestion) => void;
  onCloseSuggestions: () => void;
};

export default function SpiderGuidePanel({
  open,
  onClose,
  entries,
  intentById,
  onSelectIntent,
  selectedPersona,
  onSelectPersona,
  onReset,
  logRef,
  inputRef,
  inputValue,
  onInputChange,
  onSubmitQuery,
  suggestions,
  suggestionsOpen,
  activeSuggestionIndex,
  onActiveSuggestionIndexChange,
  onSelectSuggestion,
  onCloseSuggestions,
}: SpiderGuidePanelProps) {
  if (!open) return null;

  const personaGroup =
    PERSONA_GROUPS.find((g) => g.persona === selectedPersona) ??
    PERSONA_GROUPS[0];
  const starterIntents = personaGroup.intentIds
    .map((id) => intentById.get(id))
    .filter((i): i is GuideIntent => Boolean(i));

  const activeOptionId =
    suggestionsOpen && activeSuggestionIndex >= 0
      ? `${LISTBOX_ID}-option-${activeSuggestionIndex}`
      : null;

  return (
    <Modal className="guide" label="Spidey-Guide" onClose={onClose}>
      <div className="guide-window">
        <div className="guide-title">
          <img src={spider} width="40" height="34" alt="" />
          <h2>Spidey-Guide</h2>
          {entries.length > 0 && (
            <button
              type="button"
              onClick={onReset}
              aria-label="Reset conversation"
              title="Reset conversation"
            >
              <RotateCcw size={18} />
            </button>
          )}
          <button
            type="button"
            aria-label="Close Spidey-Guide"
            onClick={onClose}
          >
            <X size={22} />
          </button>
        </div>
        {entries.length === 0 ? (
          <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
            <TourWelcome
              persona={selectedPersona}
              select={(id) => {
                const intent = intentById.get(id);
                if (intent) onSelectIntent(intent);
              }}
            />
            <div>
              <span className="guide-label">Choose a perspective</span>
              <div
                className="mt-2 flex flex-wrap gap-1.5"
                role="group"
                aria-label="Choose a perspective"
              >
                {PERSONA_GROUPS.map((group) => (
                  <button
                    key={group.persona}
                    type="button"
                    className={`pixel-chip cursor-pointer ${
                      group.persona === selectedPersona ? "is-active" : ""
                    }`}
                    aria-pressed={group.persona === selectedPersona}
                    onClick={() => onSelectPersona(group.persona)}
                  >
                    {group.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="guide-label">Suggested questions</span>
              <div className="mt-2 flex flex-col gap-1.5">
                {starterIntents.map((intent) => (
                  <button
                    key={intent.id}
                    type="button"
                    className="pixel-guide-followup"
                    onClick={() => onSelectIntent(intent)}
                  >
                    <span
                      className="pixel-guide-followup-strand"
                      aria-hidden="true"
                    />
                    {intent.title}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <SpiderGuideResults
            persona={selectedPersona}
            entries={entries}
            intentById={intentById}
            onSelectIntent={onSelectIntent}
            logRef={logRef}
          />
        )}

        <div className="relative flex-none">
          {suggestionsOpen && (
            <SpiderGuideSuggestions
              suggestions={suggestions}
              activeIndex={activeSuggestionIndex}
              listboxId={LISTBOX_ID}
              onHover={onActiveSuggestionIndexChange}
              onSelect={onSelectSuggestion}
            />
          )}
          <SpiderGuideInput
            inputRef={inputRef}
            value={inputValue}
            onChange={onInputChange}
            onSubmit={onSubmitQuery}
            suggestions={suggestions}
            suggestionsOpen={suggestionsOpen}
            activeIndex={activeSuggestionIndex}
            onActiveIndexChange={onActiveSuggestionIndexChange}
            onSelectSuggestion={onSelectSuggestion}
            onCloseSuggestions={onCloseSuggestions}
            onEscape={onClose}
            listboxId={LISTBOX_ID}
            activeOptionId={activeOptionId}
          />
        </div>
      </div>
    </Modal>
  );
}
