import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, ShieldCheck, Sparkles, Swords, Timer, Trophy, X, XCircle } from 'lucide-react';
import { PEER_DUEL_QUESTIONS } from '../data/curriculum';

interface PeerDuelModalProps {
  activeConceptTitle: string;
  onClose: () => void;
  onWinDropFireflies: () => void;
}

export const PeerDuelModal: React.FC<PeerDuelModalProps> = ({
  activeConceptTitle,
  onClose,
  onWinDropFireflies,
}) => {
  const [questionIdx, setQuestionIdx] = useState(0);
  const [myScore, setMyScore] = useState(0);
  const [peerScore, setPeerScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(12);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);

  const currentQ = PEER_DUEL_QUESTIONS[questionIdx];

  useEffect(() => {
    if (finished || selectedOpt !== null) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleAnswer(-1);
          return 12;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionIdx, finished, selectedOpt]);

  const handleAnswer = (optIdx: number) => {
    if (selectedOpt !== null || finished) return;
    setSelectedOpt(optIdx);

    const correct = optIdx === currentQ.correctIndex;
    const nextMyScore = myScore + (correct ? 1 : 0);
    // Simulated classmate Aarav answers ~60% accurately
    const aaravCorrect = questionIdx % 2 === 0 || questionIdx === 3;
    const nextPeerScore = peerScore + (aaravCorrect ? 1 : 0);

    setMyScore(nextMyScore);
    setPeerScore(nextPeerScore);

    setTimeout(() => {
      if (questionIdx + 1 >= PEER_DUEL_QUESTIONS.length) {
        setFinished(true);
        if (nextMyScore >= nextPeerScore) {
          onWinDropFireflies();
        }
      } else {
        setQuestionIdx((i) => i + 1);
        setSelectedOpt(null);
        setTimeLeft(12);
      }
    }, 1150);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <motion.div
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-lg rounded-2xl bg-slate-900 border border-amber-400/40 shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-3.5 bg-gradient-to-r from-amber-500/20 via-emerald-500/10 to-transparent border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Swords className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="font-silk text-sm font-bold text-white">
                1v1 Concept Duel (Opt-In &amp; Ungraded)
              </h3>
              <p className="text-[11px] text-slate-300">
                Zero grades recorded · Zero private scores shared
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

        <div className="p-5 space-y-4">
          {/* Scoreboard */}
          <div className="grid grid-cols-3 items-center gap-2 p-3 rounded-xl bg-slate-950/75 border border-white/10 text-center">
            <div>
              <span className="text-[10px] font-mono-code text-emerald-300 block">YOU</span>
              <span className="font-silk text-xl font-bold text-white">{myScore}</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="font-mono-code text-[10px] text-slate-400">
                Q {Math.min(questionIdx + 1, PEER_DUEL_QUESTIONS.length)} / {PEER_DUEL_QUESTIONS.length}
              </span>
              {!finished && (
                <span className="mt-1 inline-flex items-center gap-1 text-xs font-mono-code text-amber-300">
                  <Timer className="w-3.5 h-3.5" /> {timeLeft}s
                </span>
              )}
            </div>
            <div>
              <span className="text-[10px] font-mono-code text-sky-300 block">
                AARAV (Fellowship Peer)
              </span>
              <span className="font-silk text-xl font-bold text-white">{peerScore}</span>
            </div>
          </div>

          {!finished ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[10px] font-mono-code text-slate-400">
                <span>TOPIC: {currentQ.concept.toUpperCase()}</span>
                <span className="text-emerald-300 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Cosmetic Fireflies Reward
                </span>
              </div>

              <p className="text-sm font-semibold text-slate-100 leading-snug">
                {currentQ.prompt}
              </p>

              <div className="space-y-2">
                {currentQ.options.map((opt, idx) => {
                  const isPicked = selectedOpt === idx;
                  const isCorrect = idx === currentQ.correctIndex;
                  let cls =
                    'bg-slate-950/70 border-white/12 hover:border-amber-400/50 text-slate-200';
                  if (selectedOpt !== null) {
                    if (isCorrect) {
                      cls = 'bg-emerald-500/20 border-emerald-400 text-emerald-200';
                    } else if (isPicked) {
                      cls = 'bg-rose-500/20 border-rose-400 text-rose-200';
                    } else {
                      cls = 'bg-slate-950/40 border-white/5 text-slate-500';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={selectedOpt !== null}
                      onClick={() => handleAnswer(idx)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs transition-all flex items-center justify-between gap-2 ${cls}`}
                    >
                      <span>{opt}</span>
                      {selectedOpt !== null && isCorrect && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      )}
                      {selectedOpt !== null && isPicked && !isCorrect && (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOpt !== null && (
                <p className="text-[11px] text-slate-300 bg-slate-950/60 border border-white/10 rounded-lg p-2">
                  {currentQ.explanation}
                </p>
              )}
            </div>
          ) : (
            <div className="text-center space-y-3 py-2">
              <Trophy
                className={`w-10 h-10 mx-auto ${
                  myScore >= peerScore ? 'text-amber-400' : 'text-sky-400'
                }`}
              />
              <h4 className="font-silk text-base font-bold text-white">
                {myScore > peerScore
                  ? 'Victory! Golden Fireflies Dropped!'
                  : myScore === peerScore
                    ? 'Friendly Tie! Sparkles Awarded!'
                    : 'Good Practice Run!'}
              </h4>
              <p className="text-xs text-slate-300 max-w-sm mx-auto">
                {myScore >= peerScore
                  ? `Cosmetic pixel-art fireflies & XP sparks were dropped onto ${activeConceptTitle}. No grades or rankings were stored.`
                  : 'Aarav edged ahead this round—try another ungraded duel anytime!'}
              </p>

              <div className="flex justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Return to Pixel Forest
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
