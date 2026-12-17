import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  ChevronRight,
  Clock,
  HeartHandshake,
  HelpCircle,
  Lock,
  MessageSquareHeart,
  PhoneCall,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sprout,
} from 'lucide-react';
import {
  AutonomyDial,
  ChatMessage,
  ConceptNode,
  HintLevel,
  LearningPhase,
  TaskMode,
  TeacherConstraint,
  WellbeingPlannerItem,
} from '../types/teachwise';

interface TutorDrawerProps {
  isOpen: boolean;
  onToggleOpen: () => void;
  concept: ConceptNode;
  taskMode: TaskMode;
  autonomyDial: AutonomyDial;
  learningPhase: LearningPhase;
  teacherAllowL3GradedOpen: boolean;
  messages: ChatMessage[];
  onSendMessage: (text: string, requestedHintLevel?: HintLevel) => void;
  onOpenCuriosityHook: () => void;
  onOpenExplainBack: () => void;
  onRequestEscalation: () => void;
  activeConstraints: TeacherConstraint[];
  wellbeingPlanner: WellbeingPlannerItem[];
  onAcceptPlannerItem: (index: number) => void;
  onAcceptAllPlanner: () => void;
  conceptOpenedAt: number;
}

const HINT_LADDER: { level: HintLevel; short: string; label: string }[] = [
  { level: 0, short: 'L0', label: 'Ask Attempt' },
  { level: 1, short: 'L1', label: 'Guiding Q' },
  { level: 2, short: 'L2', label: 'Timestamp' },
  { level: 3, short: 'L3', label: 'Analogy' },
  { level: 4, short: 'L4', label: 'Full Sol' },
];

export const TutorDrawer: React.FC<TutorDrawerProps> = ({
  isOpen,
  onToggleOpen,
  concept,
  taskMode,
  autonomyDial,
  learningPhase,
  teacherAllowL3GradedOpen,
  messages,
  onSendMessage,
  onOpenCuriosityHook,
  onOpenExplainBack,
  onRequestEscalation,
  activeConstraints,
  wellbeingPlanner,
  onAcceptPlannerItem,
  onAcceptAllPlanner,
  conceptOpenedAt,
}) => {
  const [input, setInput] = useState('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, concept.id]);

  useEffect(() => {
    if (concept.counters.time_to_first_attempt !== null) return;
    const timer = setInterval(() => {
      setElapsedSeconds(Math.max(1, Math.floor((Date.now() - conceptOpenedAt) / 1000)));
    }, 1000);
    return () => clearInterval(timer);
  }, [conceptOpenedAt, concept.counters.time_to_first_attempt, concept.id]);

  const effectiveDial = learningPhase === 'revision' && autonomyDial === 'L2' ? 'L1' : autonomyDial;
  const hintCeiling: HintLevel =
    taskMode === 'Exam'
      ? 0
      : taskMode === 'Graded-Closed'
        ? 1
        : taskMode === 'Graded-Open'
          ? teacherAllowL3GradedOpen
            ? 3
            : 2
          : learningPhase === 'revision' || effectiveDial === 'L0'
            ? 1
            : effectiveDial === 'L1'
              ? 2
              : 4;

  const conceptMessages = messages.filter((m) => m.conceptId === concept.id);

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={onToggleOpen}
        className="fixed right-3 top-20 z-30 flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-950/85 backdrop-blur-md border border-white/15 hover:border-emerald-400/50 text-slate-200 shadow-xl transition-all"
      >
        <Sprout className="w-4 h-4 text-emerald-400" />
        <span className="font-silk text-xs hidden sm:inline">Tutor: {concept.shortLabel}</span>
        <ChevronRight className="w-4 h-4 text-slate-400 rotate-180" />
      </button>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSendMessage(input.trim());
    setInput('');
  };

  return (
    <motion.aside
      initial={{ x: 32, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 32, opacity: 0 }}
      className="fixed right-3 top-16 bottom-16 z-30 w-[355px] sm:w-[400px] flex flex-col rounded-2xl bg-slate-950/84 backdrop-blur-xl border border-white/12 shadow-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-white/10 bg-slate-900/70">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Sprout className="w-4 h-4 text-emerald-400 shrink-0" />
              <h2 className="font-silk text-xs font-bold text-white truncate">
                {concept.title}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 mt-1">
              <span className="text-[10px] font-mono-code px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-white/10">
                Stage: {concept.stage.toUpperCase()} ({concept.xp}%)
              </span>
              <span className="text-[10px] font-mono-code px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30">
                Attempts: {concept.counters.attempts}
              </span>
              <span className="text-[10px] font-mono-code px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-white/10 flex items-center gap-1">
                <Clock className="w-2.5 h-2.5 text-amber-400" />
                {concept.counters.time_to_first_attempt !== null
                  ? `1st Attempt: ${concept.counters.time_to_first_attempt}s`
                  : `Attempt Gate: ${elapsedSeconds}s`}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleOpen}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
            title="Collapse Tutor Drawer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* 5-Level Hint Ladder Visual Tracker */}
        <div className="mt-2.5 pt-2 border-t border-white/10">
          <div className="flex items-center justify-between text-[10px] font-mono-code text-slate-400 mb-1.5">
            <span>5-Level Hint Ladder</span>
            <span className="text-amber-300">
              {taskMode} Ceiling: L{hintCeiling}
              {taskMode === 'Graded-Open' && teacherAllowL3GradedOpen ? ' (Teacher L3)' : ''}
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1">
            {HINT_LADDER.map((h) => {
              const isLocked = h.level > hintCeiling || concept.aiFree;
              const isActive = h.level <= concept.counters.hint_level_max;
              return (
                <button
                  key={h.level}
                  type="button"
                  onClick={() => {
                    if (h.level === 4) {
                      onSendMessage('Just give me the answer to question 3', 4);
                    } else {
                      onSendMessage(`Requesting ${h.short} (${h.label}) hint for ${concept.shortLabel}`, h.level);
                    }
                  }}
                  className={`flex flex-col items-center justify-center py-1 px-0.5 rounded-lg border text-center transition-all ${
                    isLocked
                      ? 'bg-slate-900/50 border-rose-500/25 text-slate-500 hover:border-rose-500/50'
                      : isActive
                        ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                        : 'bg-slate-800/70 border-white/10 text-slate-300 hover:border-emerald-400/50'
                  }`}
                  title={
                    isLocked
                      ? `Blocked in ${taskMode} (Ceiling L${hintCeiling}) — click to test policy block`
                      : `Trigger ${h.short}: ${h.label}`
                  }
                >
                  <div className="flex items-center gap-0.5 font-mono-code text-[10px] font-bold">
                    {isLocked && <Lock className="w-2.5 h-2.5 text-rose-400" />}
                    <span>{h.short}</span>
                  </div>
                  <span className="text-[8px] leading-tight truncate w-full">{h.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Teacher Constraints Banner */}
        {activeConstraints.length > 0 && (
          <div className="mt-2 px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/40 text-[10px] text-amber-200 flex items-start gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
            <span>
              <strong>Active Mentor Rule:</strong> {activeConstraints[activeConstraints.length - 1].message}
            </span>
          </div>
        )}
      </div>

      {/* Quick Pedagogical Actions Bar */}
      <div className="px-3 py-2 border-b border-white/10 bg-slate-900/40 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={onOpenCuriosityHook}
          className="text-[10px] font-medium px-2 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border border-amber-500/30 flex items-center gap-1 transition-colors"
        >
          <Sparkles className="w-3 h-3" /> Curiosity Hook
        </button>
        <button
          type="button"
          onClick={() =>
            onSendMessage(
              `Check my answer: I tried multiplying the outer error by the ReLU forward value instead of its slope mask.`
            )
          }
          className="text-[10px] font-medium px-2 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 border border-sky-500/30 flex items-center gap-1 transition-colors"
        >
          <HelpCircle className="w-3 h-3" /> Check My Answer
        </button>
        <button
          type="button"
          onClick={onOpenExplainBack}
          className="text-[10px] font-medium px-2 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border border-emerald-500/30 flex items-center gap-1 transition-colors"
        >
          <Award className="w-3 h-3" /> Explain-Back
        </button>
        <button
          type="button"
          onClick={onRequestEscalation}
          className="text-[10px] font-medium px-2 py-1 rounded-lg bg-violet-500/15 hover:bg-violet-500/25 text-violet-200 border border-violet-500/30 flex items-center gap-1 transition-colors"
        >
          <MessageSquareHeart className="w-3 h-3" /> Ask Mentor
        </button>
      </div>

      {/* Chat Stream */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {/* Attempt-First Welcome Prompt */}
        {conceptMessages.length === 0 && (
          <div className="p-3 rounded-xl bg-slate-900/75 border border-emerald-500/25 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono-code text-emerald-300 font-semibold">
                ATTEMPT-FIRST GATE (L0)
              </span>
              <span className="text-[10px] font-mono-code text-slate-400">
                {concept.lectureTimestamp}
              </span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">
              Before I offer hints on <strong>{concept.shortLabel}</strong>,{' '}
              <span className="text-emerald-300 font-semibold">what have you tried so far?</span>
            </p>
            <div className="p-2 rounded-lg bg-slate-950/70 border border-white/10 text-[11px] text-slate-300">
              <span className="text-slate-400 font-mono-code text-[10px] block mb-0.5">
                ACTIVE PROMPT:
              </span>
              {concept.sampleQuestion}
            </div>
            <button
              type="button"
              onClick={() =>
                onSendMessage(
                  `Here is my attempt for ${concept.shortLabel}: I tried chaining the local derivative from output back to input, because each layer depends on the previous activation.`
                )
              }
              className="w-full py-1.5 px-3 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-xs font-medium transition-colors"
            >
              Submit Sample Attempt (+Grow Tree)
            </button>
          </div>
        )}

        {conceptMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.sender === 'student' ? 'items-end' : 'items-start'
            }`}
          >
            <div
              className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                msg.sender === 'student'
                  ? 'bg-emerald-600/25 border border-emerald-400/35 text-emerald-50 rounded-br-sm'
                  : 'bg-slate-900/90 border border-white/12 text-slate-200 rounded-bl-sm'
              }`}
            >
              {msg.text}

              {/* Wellbeing 24/7 Helpline + Amber Lighter Study Planner Card */}
              {msg.isWellbeingCard && (
                <div className="mt-3 space-y-2.5 pt-2.5 border-t border-white/10">
                  <div className="p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-400/40 space-y-1">
                    <div className="flex items-center gap-1.5 text-emerald-300 font-semibold text-xs">
                      <PhoneCall className="w-3.5 h-3.5" /> 24/7 Professional Helpline
                    </div>
                    <p className="text-[11px] text-slate-300">
                      Free, confidential support anytime: <strong>988</strong> (US/CA) ·{' '}
                      <strong>111 / 116 123</strong> (UK) ·{' '}
                      <span className="underline text-emerald-300">Fellowship Wellness Desk</span>
                    </p>
                  </div>

                  <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-400/35 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-amber-300 font-semibold text-[11px] flex items-center gap-1">
                        <HeartHandshake className="w-3.5 h-3.5" /> Amber Lighter Study Planner
                      </span>
                      <button
                        type="button"
                        onClick={onAcceptAllPlanner}
                        className="text-[10px] font-mono-code px-2 py-0.5 rounded bg-amber-500/25 hover:bg-amber-500/40 text-amber-200 border border-amber-400/40"
                      >
                        Accept Plan
                      </button>
                    </div>
                    <div className="space-y-1.5">
                      {wellbeingPlanner.map((item, idx) => (
                        <div
                          key={item.day}
                          className="flex items-center justify-between gap-2 text-[10px] bg-slate-950/70 rounded-lg px-2 py-1.5 border border-white/10"
                        >
                          <div>
                            <span className="font-bold text-amber-300">{item.day}:</span>{' '}
                            <span className="text-slate-300">{item.task}</span>{' '}
                            <span className="text-slate-500">({item.duration})</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => onAcceptPlannerItem(idx)}
                            className={`px-1.5 py-0.5 rounded font-mono-code shrink-0 ${
                              item.accepted
                                ? 'bg-emerald-500/25 text-emerald-300'
                                : 'bg-slate-800 text-slate-300 hover:bg-amber-500/25'
                            }`}
                          >
                            {item.accepted ? '✓ Active' : 'Accept'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Simulated Output Checker Badge */}
            {msg.sender === 'agent' && msg.outputChecker && (
              <motion.div
                initial={
                  msg.outputChecker.status === 'intercepted_regenerated'
                    ? { scale: 0.92, opacity: 0 }
                    : { opacity: 0 }
                }
                animate={{ scale: 1, opacity: 1 }}
                className={`mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono-code border ${
                  msg.outputChecker.status === 'intercepted_regenerated'
                    ? 'bg-amber-500/15 text-amber-300 border-amber-400/40 animate-pulse'
                    : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
                }`}
              >
                {msg.outputChecker.status === 'intercepted_regenerated' ? (
                  <AlertTriangle className="w-3 h-3 text-amber-400" />
                ) : (
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                )}
                <span>
                  {msg.outputChecker.status === 'intercepted_regenerated'
                    ? `⚠ ${msg.outputChecker.note}`
                    : `✓ Output Checker: ${msg.outputChecker.note}`}
                </span>
              </motion.div>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleSubmit}
        className="p-3 border-t border-white/10 bg-slate-900/75 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            concept.aiFree
              ? 'AI-Free Zone: Ask mentor or inspect hook...'
              : `Share what you tried on ${concept.shortLabel}...`
          }
          className="flex-1 bg-slate-950/90 border border-white/15 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-400/60"
        />
        <button
          type="submit"
          className="p-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold transition-colors shrink-0"
          title="Send message through 7-Step Policy Engine"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </motion.aside>
  );
};
