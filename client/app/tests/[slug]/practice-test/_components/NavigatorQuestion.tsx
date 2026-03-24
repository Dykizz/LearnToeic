import { X } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

export interface NavigatorQuestionItem {
  questionNumber: number;
  groupIndex: number;
  answered: boolean;
  marked: boolean;
}

export interface NavigatorPartSection {
  partId: number;
  partNumber: number;
  skill: string;
  questions: NavigatorQuestionItem[];
}

interface NavigatorQuestionPanelProps {
  isOpen: boolean;
  partSections: NavigatorPartSection[];
  activeGroupIndex: number;
  totalAnswered: number;
  totalMarked: number;
  onJumpToGroup: (groupIndex: number) => void;
  onClose: () => void;
}

function getBoxClass(q: NavigatorQuestionItem, activeGroupIndex: number) {
  const isActive = q.groupIndex === activeGroupIndex;
  if (isActive)
    return "bg-[#003366] text-white border-[#003366] ring-2 ring-offset-1 ring-[#003366]";
  if (q.marked && q.answered)
    return "bg-purple-100 text-purple-900 border-purple-400";
  if (q.marked) return "bg-amber-50 text-amber-800 border-amber-400";
  if (q.answered) return "bg-emerald-100 text-emerald-900 border-emerald-500";
  return "bg-white text-slate-700 border-slate-300 hover:border-slate-500 hover:bg-slate-50";
}

export function NavigatorQuestionPanel({
  isOpen,
  partSections,
  activeGroupIndex,
  totalAnswered,
  totalMarked,
  onJumpToGroup,
  onClose,
}: NavigatorQuestionPanelProps) {
  const totalQuestions = partSections.reduce(
    (sum, p) => sum + p.questions.length,
    0,
  );

  return (
    <>
      {/* ── Backdrop: click ngoài để đóng ── */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30"
          aria-hidden="true"
          onClick={onClose}
        />
      )}

      {/* ── Drawer: đè lên content, không đẩy layout ── */}
      <div
        className={[
          "fixed top-0 right-0 z-40 flex h-full w-72 flex-col bg-white shadow-2xl border-l border-slate-200 transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "translate-x-full",
        ].join(" ")}
        aria-hidden={!isOpen}
      >
        <div className="shrink-0 flex items-center justify-between bg-[#003366] px-4 py-3">
          <div>
            <h2 className="text-sm py-1 font-bold uppercase tracking-wide text-white">
              Question Navigator
            </h2>
            <p className="text-xs text-blue-200">
              {totalAnswered}/{totalQuestions} answered
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-blue-200 hover:bg-white/20 hover:text-white transition-colors"
            aria-label="Close navigator"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* ── Stats ── */}
        <div className="shrink-0 grid grid-cols-3 divide-x divide-slate-200 border-b border-slate-200 bg-slate-50 text-center text-xs">
          <div className="py-2.5">
            <p className="font-bold text-slate-800">{totalQuestions}</p>
            <p className="text-slate-500">Total</p>
          </div>
          <div className="py-2.5">
            <p className="font-bold text-emerald-700">{totalAnswered}</p>
            <p className="text-slate-500">Answered</p>
          </div>
          <div className="py-2.5">
            <p className="font-bold text-amber-600">{totalMarked}</p>
            <p className="text-slate-500">Marked</p>
          </div>
        </div>

        {/* ── Part sections ── */}
        <ScrollArea className="min-h-0 flex-1">
          <div className="space-y-5 px-4 py-4">
            {partSections.map((section) => (
              <div key={section.partId}>
                {/* Part label */}
                <div className="mb-2.5 flex items-center gap-2">
                  <span className="rounded-sm bg-[#003366] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
                    Part {section.partNumber}
                  </span>
                  <span className="ml-auto text-[10px] text-slate-400">
                    {section.questions[0]?.questionNumber}–
                    {
                      section.questions[section.questions.length - 1]
                        ?.questionNumber
                    }
                  </span>
                </div>

                {/* Number grid */}
                <div className="grid grid-cols-5 gap-1.5">
                  {section.questions.map((q) => (
                    <button
                      key={q.questionNumber}
                      type="button"
                      onClick={() => {
                        onJumpToGroup(q.groupIndex);
                        onClose();
                      }}
                      title={`Question ${q.questionNumber}${q.answered ? " · Answered" : ""}${q.marked ? " · Marked" : ""}`}
                      className={[
                        "relative flex h-8 w-full items-center cursor-pointer justify-center rounded-sm border text-[11px] font-semibold transition-all",
                        getBoxClass(q, activeGroupIndex),
                      ].join(" ")}
                    >
                      {q.questionNumber}
                      {q.marked && (
                        <span className="absolute -top-1 -right-1 size-2 rounded-full bg-amber-400 border border-white" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        {/* ── Legend ── */}
        <div className="shrink-0 border-t border-slate-200 bg-slate-50 px-4 py-3">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Legend
          </p>
          <div className="grid grid-cols-2 gap-y-1.5 gap-x-2 text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-3 rounded-sm border border-slate-300 bg-white" />
              Not answered
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-3 rounded-sm border border-emerald-500 bg-emerald-100" />
              Answered
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-3 rounded-sm border border-amber-400 bg-amber-50" />
              Marked
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-3 rounded-sm border border-purple-400 bg-purple-100" />
              Both
            </span>
            <span className="inline-flex items-center gap-1.5 col-span-2">
              <span className="size-3 rounded-sm bg-[#003366]" />
              Current group
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
