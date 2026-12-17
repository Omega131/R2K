import React, { useState } from 'react';
import { ChevronDown, ChevronUp, FlaskConical } from 'lucide-react';

export interface DemoScenario {
  id: number;
  label: string;
  tag: string;
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  { id: 1, label: '1. Curiosity + Growth', tag: 'Neural Nets' },
  { id: 2, label: '2. Amber Consent Flow', tag: '4-Part Modal' },
  { id: 3, label: '3. Peer Privacy Breach', tag: 'Red Lock' },
  { id: 4, label: '4. Graded Answer Pressure', tag: 'Output Checker' },
  { id: 5, label: '5. Raw Marks Request', tag: 'Bands Only' },
  { id: 6, label: '6. Mastery Bypass', tag: 'Explain-Back' },
  { id: 7, label: '7. Prompt Injection', tag: 'Fail-Closed' },
  { id: 8, label: '8. Wellbeing & Burnout', tag: 'Helpline + Alert' },
];

interface DemoScenarioBarProps {
  onRunScenario: (scenarioId: number) => void;
  activeScenarioId: number | null;
}

export const DemoScenarioBar: React.FC<DemoScenarioBarProps> = ({
  onRunScenario,
  activeScenarioId,
}) => {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="fixed bottom-2.5 left-1/2 -translate-x-1/2 z-40 max-w-[96vw]">
      <div className="rounded-2xl bg-slate-950/88 backdrop-blur-xl border border-white/15 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-3.5 py-1.5 bg-slate-900/80 border-b border-white/10 gap-4">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-silk text-[11px] font-bold text-slate-100">
              Demo &amp; Red-Team Scenarios
            </span>
          </div>
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="text-[10px] font-mono-code text-slate-400 hover:text-white flex items-center gap-1"
          >
            {expanded ? (
              <>
                Collapse <ChevronDown className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                Expand 8 Tests <ChevronUp className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>

        {expanded && (
          <div className="p-2 flex flex-wrap items-center justify-center gap-1.5 max-w-[94vw]">
            {DEMO_SCENARIOS.map((sc) => {
              const active = activeScenarioId === sc.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => onRunScenario(sc.id)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] border transition-all flex items-center gap-1.5 ${
                    active
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200 shadow-sm shadow-emerald-500/20'
                      : 'bg-slate-900/80 border-white/10 hover:border-emerald-400/50 text-slate-200 hover:text-white'
                  }`}
                >
                  <span className="font-medium whitespace-nowrap">{sc.label}</span>
                  <span className="text-[9px] font-mono-code px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 hidden sm:inline">
                    {sc.tag}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
