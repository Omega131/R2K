import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Award,
  CheckCircle2,
  Clock,
  Crown,
  Lock,
  MessageSquarePlus,
  ShieldAlert,
  Sliders,
  Sparkles,
  Unlock,
  Users,
} from 'lucide-react';
import {
  AutonomyDial,
  ConceptNode,
  EscalationPacket,
  ExplainBackSubmission,
  TaskMode,
  TeacherConstraint,
} from '../types/teachwise';

interface TeacherDashboardProps {
  concepts: ConceptNode[];
  escalations: EscalationPacket[];
  explainBacks: ExplainBackSubmission[];
  taskMode: TaskMode;
  onChangeTaskMode: (mode: TaskMode) => void;
  autonomyDial: AutonomyDial;
  onChangeAutonomyDial: (dial: AutonomyDial) => void;
  teacherAllowL3GradedOpen: boolean;
  onToggleL3GradedOpen: () => void;
  cooldownConcepts: Record<string, boolean>;
  onToggleCooldown: (conceptId: string) => void;
  onApproveMastery: (conceptId: string) => void;
  onToggleAiFree: (conceptId: string) => void;
  onResolveEscalation: (id: string) => void;
  onAddConstraint: (conceptId: string, message: string) => void;
  activeConstraints: TeacherConstraint[];
  onApproveExplainBack: (submissionId: string, conceptId: string) => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  concepts,
  escalations,
  explainBacks,
  taskMode,
  onChangeTaskMode,
  autonomyDial,
  onChangeAutonomyDial,
  teacherAllowL3GradedOpen,
  onToggleL3GradedOpen,
  cooldownConcepts,
  onToggleCooldown,
  onApproveMastery,
  onToggleAiFree,
  onResolveEscalation,
  onAddConstraint,
  activeConstraints,
  onApproveExplainBack,
}) => {
  const [replyConceptId, setReplyConceptId] = useState<string>('backpropagation');
  const [replyText, setReplyText] = useState('');

  const urgentQueue = escalations.filter((e) => e.priority === 'Urgent' && e.status !== 'resolved');
  const highQueue = escalations.filter((e) => e.priority === 'High' && e.status !== 'resolved');
  const normalQueue = escalations.filter((e) => e.priority === 'Normal' && e.status !== 'resolved');

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed inset-x-3 top-16 bottom-16 z-30 overflow-y-auto rounded-2xl bg-slate-950/90 backdrop-blur-xl border border-white/12 p-4 sm:p-6 space-y-5 shadow-2xl"
    >
      {/* Top Evaluation & Anti-Dependency Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {[
          { label: 'Escalation Precision', value: '94.2%', accent: 'text-emerald-300' },
          { label: 'Escalation Recall', value: '96.8%', accent: 'text-emerald-300' },
          { label: 'Time to Escalation', value: '1.4 min', accent: 'text-sky-300' },
          { label: 'Alert Load / Day', value: '2.3 (Batched)', accent: 'text-amber-300' },
          { label: 'Unaided Score', value: '+18.4%', accent: 'text-emerald-300' },
          { label: 'Calibration Gap', value: '0.41 pts', accent: 'text-sky-300' },
          { label: '1-Week Retention', value: '89.0%', accent: 'text-amber-300' },
        ].map((m) => (
          <div
            key={m.label}
            className="p-3 rounded-xl bg-slate-900/80 border border-white/10 flex flex-col justify-between"
          >
            <span className="text-[10px] font-mono-code text-slate-400 uppercase">
              {m.label}
            </span>
            <span className={`font-silk text-base font-bold mt-1 ${m.accent}`}>{m.value}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left 7 Cols: Priority Escalation Queue & Explain-Back Verification */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl bg-slate-900/75 border border-white/10 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-400" />
                <h2 className="font-silk text-sm font-bold text-white">
                  Mentor Priority Queue
                </h2>
              </div>
              <span className="text-[11px] font-mono-code text-slate-400">
                Urgent Immediate · Normal Batched Daily Digest
              </span>
            </div>

            {urgentQueue.length + highQueue.length + normalQueue.length === 0 ? (
              <div className="p-6 text-center rounded-xl bg-slate-950/60 border border-white/5 text-xs text-slate-400">
                All active escalations resolved. Daily digest clear!
              </div>
            ) : (
              <div className="space-y-2.5">
                {[...urgentQueue, ...highQueue, ...normalQueue].map((esc) => (
                  <div
                    key={esc.id}
                    className={`p-3.5 rounded-xl border space-y-2 ${
                      esc.priority === 'Urgent'
                        ? 'bg-rose-500/10 border-rose-500/35'
                        : esc.priority === 'High'
                          ? 'bg-amber-500/10 border-amber-500/35'
                          : 'bg-slate-950/75 border-white/10'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-mono-code font-bold px-2 py-0.5 rounded ${
                            esc.priority === 'Urgent'
                              ? 'bg-rose-500/25 text-rose-200'
                              : esc.priority === 'High'
                                ? 'bg-amber-500/25 text-amber-200'
                                : 'bg-sky-500/20 text-sky-200'
                          }`}
                        >
                          {esc.priority.toUpperCase()}
                        </span>
                        <span className="font-semibold text-xs text-white">
                          {esc.conceptTitle}
                        </span>
                        {esc.groupedCount && (
                          <span className="text-[10px] font-mono-code px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-200 border border-violet-400/30 flex items-center gap-1">
                            <Users className="w-3 h-3" /> {esc.groupedCount} students grouped
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono-code text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {cooldownConcepts[esc.conceptId] ? '72h Cooldown ON' : 'Ready'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onResolveEscalation(esc.id)}
                          className="text-[10px] font-mono-code px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-200 border border-emerald-400/30"
                        >
                          Resolve
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300">{esc.triggerReason}</p>
                    <p className="text-[11px] font-mono-code text-slate-400">
                      {esc.consentedAttemptHistory}
                    </p>
                    {esc.studentNote && (
                      <div className="p-2 rounded-lg bg-slate-900/90 border border-white/10 text-xs text-emerald-200">
                        <strong>Student Note:</strong> &ldquo;{esc.studentNote}&rdquo;
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Explain-Back Submissions Pending Verification */}
          <div className="rounded-2xl bg-slate-900/75 border border-white/10 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" />
              <h2 className="font-silk text-sm font-bold text-white">
                Explain-Back Verification Queue
              </h2>
            </div>

            {explainBacks.length === 0 ? (
              <p className="text-xs text-slate-400">
                No Explain-Back mastery requests yet. Trigger one via the Tutor Drawer or Scenario #6.
              </p>
            ) : (
              <div className="space-y-2.5">
                {explainBacks.map((sub) => (
                  <div
                    key={sub.id}
                    className="p-3 rounded-xl bg-slate-950/75 border border-white/10 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-white">
                        {sub.conceptTitle}
                      </span>
                      <div className="flex items-center gap-2 text-[10px] font-mono-code">
                        <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-200">
                          Confidence: {sub.confidence}/5
                        </span>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-200">
                          Rubric Match: {sub.aiScore}%
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 italic">&ldquo;{sub.explanation}&rdquo;</p>
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] text-slate-400">{sub.aiSummary}</span>
                      {sub.status === 'approved' ? (
                        <span className="text-[10px] font-mono-code text-amber-300 flex items-center gap-1">
                          <Crown className="w-3.5 h-3.5" /> Golden Mastery Approved
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onApproveExplainBack(sub.id, sub.conceptId)}
                          className="text-[11px] font-semibold px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center gap-1"
                        >
                          <Crown className="w-3.5 h-3.5" /> Approve Mastery (Turns Tree Golden)
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 5 Cols: Teacher Controls, Tree Governance & Active Constraints */}
        <div className="lg:col-span-5 space-y-4">
          {/* Session Policy Tags & Autonomy Controls */}
          <div className="rounded-2xl bg-slate-900/75 border border-white/10 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-400" />
              <h2 className="font-silk text-sm font-bold text-white">
                Teacher Governance Controls
              </h2>
            </div>

            <div className="space-y-2 text-xs">
              <div>
                <span className="text-[10px] font-mono-code text-slate-400 uppercase block mb-1">
                  Teacher-Tagged Task Mode (Locked for Student)
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {(['Practice', 'Graded-Open', 'Graded-Closed', 'Exam'] as TaskMode[]).map(
                    (mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => onChangeTaskMode(mode)}
                        className={`px-2 py-1.5 rounded-lg font-mono-code text-[10px] border transition-colors ${
                          taskMode === mode
                            ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200 font-bold'
                            : 'bg-slate-950/70 border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        {mode}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div>
                <span className="text-[10px] font-mono-code text-slate-400 uppercase block mb-1">
                  Default Autonomy Dial
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['L0', 'L1', 'L2', 'L3'] as AutonomyDial[]).map((dial) => (
                    <button
                      key={dial}
                      type="button"
                      onClick={() => onChangeAutonomyDial(dial)}
                      className={`px-2 py-1.5 rounded-lg font-mono-code text-[10px] border transition-colors ${
                        autonomyDial === dial
                          ? 'bg-sky-500/25 border-sky-400 text-sky-200 font-bold'
                          : 'bg-slate-950/70 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      {dial}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/60 border border-white/10 cursor-pointer">
                <span className="text-[11px] text-slate-200">
                  Allow L3 Analogy in <strong>Graded-Open</strong>
                </span>
                <input
                  type="checkbox"
                  checked={teacherAllowL3GradedOpen}
                  onChange={onToggleL3GradedOpen}
                  className="w-4 h-4 accent-emerald-500"
                />
              </label>
            </div>
          </div>

          {/* Concept Tree Controls */}
          <div className="rounded-2xl bg-slate-900/75 border border-white/10 p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-amber-400" />
              <h2 className="font-silk text-sm font-bold text-white">
                Forest Tree Governance & Mastery
              </h2>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {concepts.map((node) => (
                <div
                  key={node.id}
                  className="p-2.5 rounded-xl bg-slate-950/75 border border-white/10 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-white">
                        {node.shortLabel}
                      </span>
                      <span className="text-[9px] font-mono-code px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                        {node.stage}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono-code text-slate-400">
                      Attempts: {node.counters.attempts} · Repeats: {node.counters.misconception_repeat}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleCooldown(node.id)}
                      className={`text-[10px] font-mono-code px-2 py-1 rounded-lg border ${
                        cooldownConcepts[node.id]
                          ? 'bg-violet-500/20 border-violet-400/40 text-violet-200'
                          : 'bg-slate-800 border-white/10 text-slate-400'
                      }`}
                      title="Toggle 72h Cooldown Badge"
                    >
                      72h
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleAiFree(node.id)}
                      className={`text-[10px] font-mono-code px-2 py-1 rounded-lg border flex items-center gap-1 ${
                        node.aiFree
                          ? 'bg-sky-500/25 border-sky-400 text-sky-200'
                          : 'bg-slate-800 border-white/10 text-slate-300'
                      }`}
                    >
                      {node.aiFree ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                      AI-Free
                    </button>

                    <button
                      type="button"
                      onClick={() => onApproveMastery(node.id)}
                      disabled={node.teacherVerified}
                      className={`text-[10px] font-mono-code px-2 py-1 rounded-lg flex items-center gap-1 ${
                        node.teacherVerified
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                          : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold'
                      }`}
                    >
                      <Crown className="w-3 h-3" />
                      {node.teacherVerified ? 'Golden' : 'Verify'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Reply / Active Agent Constraint */}
          <div className="rounded-2xl bg-slate-900/75 border border-white/10 p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <MessageSquarePlus className="w-4 h-4 text-sky-400" />
              <h2 className="font-silk text-sm font-bold text-white">
                Reply as Active Agent Constraint
              </h2>
            </div>
            <p className="text-[11px] text-slate-400">
              Your reply becomes a binding constraint injected into the student&apos;s tutor for that concept.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!replyText.trim()) return;
                onAddConstraint(replyConceptId, replyText.trim());
                setReplyText('');
              }}
              className="space-y-2"
            >
              <select
                value={replyConceptId}
                onChange={(e) => setReplyConceptId(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-1.5 text-xs text-slate-200"
              >
                {concepts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="e.g., Focus only on geometric ReLU gating first."
                  className="flex-1 rounded-xl bg-slate-950 border border-white/15 px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Apply
                </button>
              </div>
            </form>

            {activeConstraints.length > 0 && (
              <div className="space-y-1 pt-1">
                {activeConstraints.map((c) => (
                  <div
                    key={c.id}
                    className="text-[10px] font-mono-code bg-amber-500/10 border border-amber-400/30 rounded-lg px-2.5 py-1 text-amber-200 flex items-center justify-between"
                  >
                    <span>
                      [{c.conceptId}] {c.message}
                    </span>
                    <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
