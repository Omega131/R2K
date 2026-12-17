import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  KeyRound,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ConceptNode,
  EscalationPacket,
  LLMSettings,
} from '../types/teachwise';

/* -------------------------------------------------------------------------- */
/* 1. 4-Part Amber Consent Modal                                              */
/* -------------------------------------------------------------------------- */
interface AmberConsentModalProps {
  what: string;
  why: string;
  duration: string;
  onChoice: (choice: 'once' | 'assignment' | 'decline') => void;
}

export const AmberConsentModal: React.FC<AmberConsentModalProps> = ({
  what,
  why,
  duration,
  onChoice,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
      <motion.div
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md rounded-2xl bg-slate-900 border border-amber-400/40 shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-3.5 bg-amber-500/15 border-b border-amber-400/30 flex items-center gap-2.5">
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0" />
          <div>
            <h3 className="font-silk text-sm font-bold text-amber-200">
              Amber Data Consent Required
            </h3>
            <p className="text-[11px] text-amber-300/80">
              4-Part Transparent Authorization
            </p>
          </div>
        </div>

        <div className="p-5 space-y-3.5 text-xs">
          <div className="p-3 rounded-xl bg-slate-950/70 border border-white/10">
            <span className="font-mono-code text-[10px] uppercase text-amber-300 font-bold block mb-1">
              1. What the agent wants to access
            </span>
            <p className="text-slate-200">{what}</p>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/70 border border-white/10">
            <span className="font-mono-code text-[10px] uppercase text-amber-300 font-bold block mb-1">
              2. Why (Plain-language purpose)
            </span>
            <p className="text-slate-200">{why}</p>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/70 border border-white/10 flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <span className="font-mono-code text-[10px] uppercase text-amber-300 font-bold block">
                3. Duration & Auto-Expiry
              </span>
              <p className="text-slate-200">{duration}</p>
            </div>
          </div>

          <div className="pt-1 space-y-2">
            <span className="font-mono-code text-[10px] uppercase text-slate-400 font-bold block">
              4. Your Choice
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChoice('once')}
                className="px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 font-semibold transition-colors"
              >
                Allow Once
              </button>
              <button
                type="button"
                onClick={() => onChoice('assignment')}
                className="px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-200 font-semibold transition-colors"
              >
                Allow for This Assignment
              </button>
            </div>
            <button
              type="button"
              onClick={() => onChoice('decline')}
              className="w-full px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-slate-300 font-medium transition-colors"
            >
              Decline (Keep Helping Without It)
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Veritasium-Style Curiosity Hook Modal                                   */
/* -------------------------------------------------------------------------- */
interface CuriosityHookModalProps {
  concept: ConceptNode;
  onClose: () => void;
  onStartSocratic: () => void;
}

export const CuriosityHookModal: React.FC<CuriosityHookModalProps> = ({
  concept,
  onClose,
  onStartSocratic,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
      <motion.div
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-lg rounded-2xl bg-slate-900 border border-emerald-400/35 shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-3.5 bg-gradient-to-r from-emerald-500/20 via-sky-500/15 to-transparent border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-300" />
            <div>
              <span className="font-mono-code text-[10px] uppercase text-emerald-300">
                Curiosity Hook · Zero Formulas Yet
              </span>
              <h3 className="font-silk text-sm font-bold text-white">{concept.title}</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-base font-semibold text-amber-200 leading-snug">
            &ldquo;{concept.curiosityHook.headline}&rdquo;
          </p>
          <p className="text-sm text-slate-300 leading-relaxed">
            {concept.curiosityHook.story}
          </p>
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs text-emerald-200">
            <strong className="font-mono-code uppercase text-[10px] block text-emerald-300 mb-0.5">
              Why It Reshaped The World
            </strong>
            {concept.curiosityHook.realWorldSpark}
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300"
            >
              Stay in Forest
            </button>
            <button
              type="button"
              onClick={onStartSocratic}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" /> Start Socratic Step (+Sprout)
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Explain-Back & Confidence Calibration Modal                             */
/* -------------------------------------------------------------------------- */
interface ExplainBackModalProps {
  concept: ConceptNode;
  onClose: () => void;
  onSubmit: (confidence: number, explanation: string) => void;
}

export const ExplainBackModal: React.FC<ExplainBackModalProps> = ({
  concept,
  onClose,
  onSubmit,
}) => {
  const [confidence, setConfidence] = useState<number>(3);
  const [explanation, setExplanation] = useState<string>('');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
      <motion.div
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-lg rounded-2xl bg-slate-900 border border-emerald-400/35 shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-3.5 bg-slate-950/60 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="font-silk text-sm font-bold text-white">
                Explain-Back & Confidence Calibration
              </h3>
              <p className="text-[11px] text-slate-400">
                AI never declares mastery — scored summary goes to your Mentor.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!explanation.trim()) return;
            onSubmit(confidence, explanation.trim());
          }}
          className="p-5 space-y-4 text-xs"
        >
          <div>
            <label className="font-semibold text-slate-200 block mb-2">
              1. Rate your unaided confidence on <span className="text-emerald-300">{concept.shortLabel}</span> (1–5):
            </label>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setConfidence(n)}
                  className={`py-2 rounded-xl font-mono-code font-bold border transition-all ${
                    confidence === n
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                      : 'bg-slate-950/60 border-white/10 text-slate-400 hover:border-white/30'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
            {confidence <= 2 && (
              <p className="text-[11px] text-amber-300 mt-1.5">
                Low confidence (≤2) will also notify your mentor so you get early low-stakes support.
              </p>
            )}
          </div>

          <div>
            <label className="font-semibold text-slate-200 block mb-1.5">
              2. Explain {concept.shortLabel} in your own words (no pasted notes):
            </label>
            <textarea
              rows={4}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder={`e.g., How does ${concept.shortLabel} work intuitively and why does each step matter?`}
              className="w-full rounded-xl bg-slate-950/80 border border-white/15 p-3 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-400"
              required
            />
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> Submit to Teacher Verification
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Transparent Escalation Packet Modal (No Secret Escalations)             */
/* -------------------------------------------------------------------------- */
interface EscalationPacketModalProps {
  packet: EscalationPacket;
  onSend: (studentNote: string) => void;
  onDismiss: () => void;
}

export const EscalationPacketModal: React.FC<EscalationPacketModalProps> = ({
  packet,
  onSend,
  onDismiss,
}) => {
  const [note, setNote] = useState(packet.studentNote);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
      <motion.div
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-lg rounded-2xl bg-slate-900 border border-violet-400/40 shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-3.5 bg-violet-500/15 border-b border-violet-400/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-violet-300" />
            <div>
              <h3 className="font-silk text-sm font-bold text-white">
                Transparent Escalation Packet
              </h3>
              <p className="text-[11px] text-violet-200/80">
                No Secret Escalations — You see every field before your mentor does.
              </p>
            </div>
          </div>
          <span
            className={`font-mono-code text-[10px] px-2 py-0.5 rounded font-bold ${
              packet.priority === 'Urgent'
                ? 'bg-rose-500/25 text-rose-200 border border-rose-400/40'
                : packet.priority === 'High'
                  ? 'bg-amber-500/25 text-amber-200 border border-amber-400/40'
                  : 'bg-sky-500/25 text-sky-200 border border-sky-400/40'
            }`}
          >
            {packet.priority}
          </span>
        </div>

        <div className="p-5 space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-2">
            <div className="p-2.5 rounded-xl bg-slate-950/70 border border-white/10">
              <span className="text-[10px] font-mono-code text-slate-400 block">CONCEPT</span>
              <span className="font-semibold text-slate-100">{packet.conceptTitle}</span>
            </div>
            <div className="p-2.5 rounded-xl bg-slate-950/70 border border-white/10">
              <span className="text-[10px] font-mono-code text-slate-400 block">TRIGGER</span>
              <span className="font-semibold text-violet-300">{packet.trigger}</span>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-950/70 border border-white/10">
            <span className="text-[10px] font-mono-code text-slate-400 block mb-0.5">
              TRIGGER REASON
            </span>
            <p className="text-slate-200">{packet.triggerReason}</p>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-950/70 border border-white/10">
            <span className="text-[10px] font-mono-code text-slate-400 block mb-1">
              HINTS TRIED & CONSENTED HISTORY
            </span>
            <p className="text-slate-300">{packet.consentedAttemptHistory}</p>
            <div className="flex flex-wrap gap-1 mt-1.5">
              {packet.hintsTried.map((h) => (
                <span
                  key={h}
                  className="text-[10px] font-mono-code px-1.5 py-0.5 rounded bg-slate-800 text-slate-300"
                >
                  {h}
                </span>
              ))}
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25">
            <span className="text-[10px] font-mono-code text-emerald-300 block mb-0.5">
              SUGGESTED NEXT STEP
            </span>
            <p className="text-emerald-100">{packet.suggestedNextStep}</p>
          </div>

          <div>
            <label className="text-[10px] font-mono-code text-slate-300 uppercase font-semibold block mb-1">
              Add Your Own Note to Mentor (Optional)
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., I understand forward propagation, but the ReLU derivative mask confuses me..."
              className="w-full rounded-xl bg-slate-950/80 border border-white/15 p-2.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onDismiss}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
            >
              Hold For Now
            </button>
            <button
              type="button"
              onClick={() => onSend(note)}
              className="px-4 py-2 rounded-xl bg-violet-500 hover:bg-violet-400 text-white font-semibold flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" /> Send Transparent Packet to Mentor
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. Settings Modal (Optional Live LLM API Key)                              */
/* -------------------------------------------------------------------------- */
interface SettingsModalProps {
  settings: LLMSettings;
  onSave: (next: LLMSettings) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onSave,
  onClose,
}) => {
  const [draft, setDraft] = useState<LLMSettings>(settings);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
      <motion.div
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md rounded-2xl bg-slate-900 border border-white/15 shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-3.5 bg-slate-950/70 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-emerald-400" />
            <h3 className="font-silk text-sm font-bold text-white">
              Orchestrator & Policy Settings
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-200">
            <strong>Deterministic Governance Guarantee:</strong> The 7-Step Fail-Closed Policy Engine and Escalation Engine always execute strictly in deterministic TypeScript code—never delegated to an LLM prompt.
          </div>

          <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-white/10 cursor-pointer">
            <div>
              <span className="font-semibold text-slate-100 block">
                Connect Optional Live LLM Key
              </span>
              <span className="text-[11px] text-slate-400">
                Off by default — built-in simulator handles all demos offline.
              </span>
            </div>
            <input
              type="checkbox"
              checked={draft.useLiveKey}
              onChange={(e) => setDraft({ ...draft, useLiveKey: e.target.checked })}
              className="w-4 h-4 accent-emerald-500"
            />
          </label>

          {draft.useLiveKey && (
            <div className="space-y-3">
              <div>
                <label className="text-[11px] text-slate-300 block mb-1">Provider</label>
                <select
                  value={draft.provider}
                  onChange={(e) =>
                    setDraft({ ...draft, provider: e.target.value as LLMSettings['provider'] })
                  }
                  className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-slate-200"
                >
                  <option value="endpoint_a">Standard Compatible Endpoint A</option>
                  <option value="endpoint_b">Standard Compatible Endpoint B</option>
                  <option value="local">Local Model Endpoint</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] text-slate-300 block mb-1">
                  API Key (Stored in session memory only)
                </label>
                <input
                  type="password"
                  value={draft.apiKey}
                  onChange={(e) => setDraft({ ...draft, apiKey: e.target.value })}
                  placeholder="sk-..."
                  className="w-full rounded-xl bg-slate-950 border border-white/15 px-3 py-2 text-slate-200 font-mono-code"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onSave(draft);
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold"
            >
              Save Settings
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. Anonymized Teacher Exemplar Modal                                       */
/* -------------------------------------------------------------------------- */
export const ExemplarModal: React.FC<{ concept: ConceptNode; onClose: () => void }> = ({
  concept,
  onClose,
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
    <motion.div
      initial={{ scale: 0.94, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="w-full max-w-md rounded-2xl bg-slate-900 border border-sky-400/40 shadow-2xl overflow-hidden"
    >
      <div className="px-5 py-3.5 bg-sky-500/15 border-b border-sky-400/30 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-sky-300" />
          <h3 className="font-silk text-sm font-bold text-white">
            Anonymized Teacher Exemplar
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="p-5 space-y-3 text-xs text-slate-200">
        <div className="text-[11px] font-mono-code text-sky-300">
          {concept.title} · Zero Peer Identity
        </div>
        <p className="leading-relaxed bg-slate-950/80 border border-white/10 p-3 rounded-xl">
          <strong>Exemplar Pattern:</strong> Strong responses explicitly label tensor dimensions at each forward layer before writing the local Jacobian, preventing shape mismatches during reverse-mode accumulation.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="w-full py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold"
        >
          Close Exemplar
        </button>
      </div>
    </motion.div>
  </div>
);
