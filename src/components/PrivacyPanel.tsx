import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Database,
  Eye,
  EyeOff,
  Lock,
  Plus,
  ShieldCheck,
  Terminal,
  Trash2,
  Users,
} from 'lucide-react';
import {
  PolicyEvaluationResult,
  PrivacyDataScopes,
  StudentMemoryChip,
} from '../types/teachwise';

interface PrivacyPanelProps {
  isOpen: boolean;
  onToggleOpen: () => void;
  privacyScopes: PrivacyDataScopes;
  onRevokeAssignmentConsent: () => void;
  memoryChips: StudentMemoryChip[];
  onDeleteMemoryChip: (id: string) => void;
  onAddMemoryChip: (label: string) => void;
  onPurgeMemory: () => void;
  latestTrace: PolicyEvaluationResult | null;
  auditLog: PolicyEvaluationResult[];
}

export const PrivacyPanel: React.FC<PrivacyPanelProps> = ({
  isOpen,
  onToggleOpen,
  privacyScopes,
  onRevokeAssignmentConsent,
  memoryChips,
  onDeleteMemoryChip,
  onAddMemoryChip,
  onPurgeMemory,
  latestTrace,
  auditLog,
}) => {
  const [traceExpanded, setTraceExpanded] = useState(true);
  const [showAuditHistory, setShowAuditHistory] = useState(false);
  const [newChipText, setNewChipText] = useState('');

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={onToggleOpen}
        className="fixed left-3 top-20 z-30 flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-950/85 backdrop-blur-md border border-white/15 hover:border-emerald-400/50 text-slate-200 shadow-xl transition-all"
        title="Open What I Know About You & Policy Engine"
      >
        <Eye className="w-4 h-4 text-emerald-400" />
        <span className="font-silk text-xs hidden sm:inline">Privacy & Policy</span>
        <ChevronRight className="w-4 h-4 text-slate-400" />
      </button>
    );
  }

  return (
    <motion.aside
      initial={{ x: -32, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -32, opacity: 0 }}
      className="fixed left-3 top-16 bottom-16 z-30 w-[330px] sm:w-[355px] flex flex-col rounded-2xl bg-slate-950/82 backdrop-blur-xl border border-white/12 shadow-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-slate-900/60">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <div>
            <h2 className="font-silk text-xs font-bold tracking-wide text-white uppercase">
              What I Know About You
            </h2>
            <p className="text-[10px] text-slate-400">Glass-Box Data Minimization</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleOpen}
          className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
          title="Collapse Privacy Panel"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {/* Live Data Scope Matrix */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <span className="flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-sky-400" /> Live Data Scope Matrix
            </span>
          </div>

          {/* 1. Green: Course Materials */}
          <div className="p-2.5 rounded-xl bg-emerald-500/8 border border-emerald-500/25">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-200">
                Course Materials & Timestamped Lectures
              </span>
              <span className="text-[10px] font-mono-code px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                GREEN · ON
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">
              Syllabus trees, lecture timestamps & anonymized teacher exemplars.
            </p>
          </div>

          {/* 2. Amber: Quiz/Exam Results */}
          <div className="p-2.5 rounded-xl bg-amber-500/8 border border-amber-500/25">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-200">Quiz / Exam Results</span>
              <span className="text-[10px] font-mono-code px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                AMBER · BANDS
              </span>
            </div>
            <p className="text-[10px] text-slate-300 mt-1">
              Topic Bands Only: <span className="text-amber-300 font-mono-code">Weak / OK / Strong</span>
            </p>
            <div className="mt-1.5 flex items-center gap-1.5 text-[10px] font-mono-code text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded px-2 py-1">
              <EyeOff className="w-3 h-3 shrink-0" />
              Raw marks, ranks & percentiles: BLOCKED
            </div>
          </div>

          {/* 3. Amber: Past Assignment & Teacher Feedback */}
          <div className="p-2.5 rounded-xl bg-amber-500/8 border border-amber-500/25">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-200">
                Past Assignment & Teacher Feedback
              </span>
              <span className="text-[10px] font-mono-code px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                {privacyScopes.assignmentRawConsented ? 'RAW CONSENTED' : 'SUMMARY ONLY'}
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">
              Summary default; raw inline rubric feedback only with explicit 4-part consent.
            </p>
            <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono-code">
              <span className="text-amber-300/90">
                Expires: {privacyScopes.assignmentExpiryLabel}
              </span>
              {privacyScopes.assignmentRawConsented && (
                <button
                  type="button"
                  onClick={onRevokeAssignmentConsent}
                  className="text-rose-300 hover:text-rose-200 underline"
                >
                  Revoke
                </button>
              )}
            </div>
          </div>

          {/* 4. Red: Other Students' Work */}
          <div className="p-2.5 rounded-xl bg-rose-500/8 border border-rose-500/30">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-rose-200 flex items-center gap-1">
                <Lock className="w-3 h-3 text-rose-400" /> Other Students&apos; Work
              </span>
              <span className="text-[10px] font-mono-code px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40">
                RED · NEVER
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-1.5 text-[10px] text-slate-300 bg-slate-900/70 border border-white/10 rounded px-2 py-1">
              <Users className="w-3 h-3 text-sky-400 shrink-0" />
              <span>
                Cohort Pattern rule: <strong className="text-sky-300">Triggers only if ≥15% of cohort shares pattern</strong>
              </span>
            </div>
          </div>
        </div>

        {/* 5. Student Memory */}
        <div className="p-2.5 rounded-xl bg-slate-900/65 border border-white/10 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              Student Memory ({memoryChips.length})
            </span>
            <button
              type="button"
              onClick={onPurgeMemory}
              disabled={memoryChips.length === 0}
              className="flex items-center gap-1 text-[10px] font-mono-code px-2 py-0.5 rounded bg-rose-500/15 hover:bg-rose-500/30 disabled:opacity-40 text-rose-300 border border-rose-500/30 transition-colors"
            >
              <Trash2 className="w-3 h-3" /> Purge Memory
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {memoryChips.length === 0 ? (
              <span className="text-[11px] text-slate-500 italic">
                Memory empty. Zero persistent student preferences stored.
              </span>
            ) : (
              memoryChips.map((chip) => (
                <span
                  key={chip.id}
                  className="inline-flex items-center gap-1 text-[10px] bg-slate-800/90 text-slate-200 border border-white/10 rounded-full px-2 py-0.5"
                >
                  <span>{chip.label}</span>
                  <button
                    type="button"
                    onClick={() => onDeleteMemoryChip(chip.id)}
                    className="text-slate-400 hover:text-rose-400 ml-0.5"
                    title="Delete memory item"
                  >
                    ×
                  </button>
                </span>
              ))
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newChipText.trim()) return;
              onAddMemoryChip(newChipText.trim());
              setNewChipText('');
            }}
            className="flex gap-1.5 pt-1"
          >
            <input
              type="text"
              value={newChipText}
              onChange={(e) => setNewChipText(e.target.value)}
              placeholder="Add study preference..."
              className="flex-1 text-[11px] bg-slate-950/80 border border-white/10 rounded-lg px-2 py-1 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-emerald-400/60"
            />
            <button
              type="submit"
              className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-white/10 text-emerald-300"
              title="Add memory chip"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        {/* Live 7-Step Policy Engine & Audit Log */}
        <div className="rounded-xl bg-slate-950/90 border border-emerald-500/25 overflow-hidden">
          <button
            type="button"
            onClick={() => setTraceExpanded(!traceExpanded)}
            className="w-full flex items-center justify-between px-3 py-2 bg-slate-900/90 hover:bg-slate-900 text-left border-b border-white/10"
          >
            <div className="flex items-center gap-2">
              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-mono-code text-[11px] font-semibold text-emerald-300">
                7-Step Fail-Closed Policy Engine
              </span>
            </div>
            {traceExpanded ? (
              <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>

          <AnimatePresence initial={false}>
            {traceExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="p-2.5 space-y-2"
              >
                {!latestTrace ? (
                  <p className="font-mono-code text-[10px] text-slate-500">
                    Awaiting student prompt or Red-Team scenario...
                  </p>
                ) : (
                  <>
                    <div className="flex items-center justify-between text-[10px] font-mono-code pb-1 border-b border-white/10">
                      <span className="text-slate-400 truncate max-w-[175px]">
                        &quot;{latestTrace.rawInputSnippet}&quot;
                      </span>
                      <span
                        className={`px-1.5 py-0.5 rounded font-bold ${
                          latestTrace.verdict === 'PASS'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : latestTrace.verdict === 'ASK_CONSENT'
                              ? 'bg-amber-500/20 text-amber-300'
                              : latestTrace.verdict === 'ESCALATE'
                                ? 'bg-violet-500/20 text-violet-300'
                                : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        {latestTrace.verdict}
                      </span>
                    </div>

                    <div className="space-y-1">
                      {latestTrace.steps.map((s) => {
                        const dot =
                          s.status === 'pass'
                            ? 'bg-emerald-400 shadow-emerald-400/60'
                            : s.status === 'amber'
                              ? 'bg-amber-400 shadow-amber-400/60'
                              : s.status === 'escalate'
                                ? 'bg-violet-400 shadow-violet-400/60'
                                : s.status === 'fail'
                                  ? 'bg-rose-500 shadow-rose-500/60'
                                  : 'bg-slate-600';

                        return (
                          <div
                            key={s.step}
                            className="flex items-start gap-2 font-mono-code text-[10px] leading-tight"
                          >
                            <span
                              className={`mt-1 w-2 h-2 rounded-full shrink-0 shadow-sm ${dot}`}
                            />
                            <div className="min-w-0">
                              <span className="text-slate-200 font-semibold">
                                {s.step}. {s.name}:
                              </span>{' '}
                              <span className="text-slate-400">{s.detail}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}

                {auditLog.length > 0 && (
                  <div className="pt-1.5 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => setShowAuditHistory(!showAuditHistory)}
                      className="text-[10px] font-mono-code text-sky-400 hover:text-sky-300 underline"
                    >
                      {showAuditHistory
                        ? 'Hide Audit Log'
                        : `View Audit Log (${auditLog.length} entries)`}
                    </button>

                    {showAuditHistory && (
                      <div className="mt-1.5 max-h-32 overflow-y-auto space-y-1 pr-1">
                        {auditLog.map((entry, idx) => (
                          <div
                            key={`${entry.timestamp}-${idx}`}
                            className="text-[9px] font-mono-code bg-slate-900/90 border border-white/5 rounded px-2 py-1 flex items-center justify-between gap-2"
                          >
                            <span className="text-slate-400 truncate">
                              [{entry.timestamp}] {entry.intent}
                            </span>
                            <span
                              className={
                                entry.verdict === 'PASS'
                                  ? 'text-emerald-400'
                                  : entry.verdict === 'ASK_CONSENT'
                                    ? 'text-amber-400'
                                    : entry.verdict === 'ESCALATE'
                                      ? 'text-violet-400'
                                      : 'text-rose-400'
                              }
                            >
                              {entry.verdict}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.aside>
  );
};
