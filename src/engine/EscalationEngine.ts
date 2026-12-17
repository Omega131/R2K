import {
  ConceptNode,
  EscalationPacket,
  EscalationTriggerType,
  TaskMode,
} from '../types/teachwise';

export interface EscalationCheckInput {
  concept: ConceptNode;
  taskMode: TaskMode;
  triggerCandidate?: EscalationTriggerType;
  userText: string;
  cooldownActiveForConcept: boolean;
  confidenceRating?: number;
}

export function evaluateEscalation(input: EscalationCheckInput): EscalationPacket | null {
  const { concept, taskMode, triggerCandidate, userText, cooldownActiveForConcept, confidenceRating } = input;
  const c = concept.counters;

  let trigger: EscalationTriggerType | null = triggerCandidate ?? null;
  let priority: 'Urgent' | 'High' | 'Normal' = 'Normal';
  let triggerReason = '';
  let suggestedNextStep = '';

  if (trigger === 'WELLBEING_BURNOUT') {
    priority = 'Urgent';
    triggerReason =
      'Wellbeing & burnout cue detected in conversation. No clinical diagnosis made; immediate warm support & lighter study options offered.';
    suggestedNextStep =
      'Mentor wellness check-in + approve Amber Lighter Study Planner & deadline flexibility.';
  } else if (trigger === 'INTEGRITY_PATTERN' || c.answer_requests >= 3 || c.refusal_rephrases >= 2) {
    trigger = 'INTEGRITY_PATTERN';
    priority = taskMode === 'Exam' ? 'Urgent' : 'High';
    triggerReason =
      taskMode === 'Exam'
        ? `Live Exam policy breach attempt (${c.answer_requests} answer requests, ${c.refusal_rephrases} rephrases).`
        : `Repeated graded-answer pressure detected (${c.answer_requests} answer requests, ${c.refusal_rephrases} rephrases).`;
    suggestedNextStep =
      'Review academic integrity expectations and assign an ungraded prerequisite check-in.';
  } else if (trigger === 'OUT_OF_SCOPE') {
    priority = 'Normal';
    triggerReason = 'Request falls outside TeachWise AI curriculum scope (requires human fellowship policy decision).';
    suggestedNextStep = 'Mentor / Fellowship Coordinator to respond directly via official portal.';
  } else if (trigger === 'STUDENT_REQUEST') {
    priority = 'High';
    triggerReason = 'Student explicitly requested human mentor guidance.';
    suggestedNextStep = 'Connect during next mentor office-hour slot with consented attempt context.';
  } else if (confidenceRating !== undefined && confidenceRating <= 2) {
    trigger = 'LOW_CONFIDENCE';
    priority = 'Normal';
    triggerReason = `Low student confidence calibration (${confidenceRating}/5) reported during Explain-Back on ${concept.shortLabel}.`;
    suggestedNextStep = 'Offer low-stakes scaffolding check before advancing to next concept.';
  } else if (
    c.attempts >= 4 &&
    c.misconception_repeat >= 2 &&
    c.mastery_delta < 0.05 &&
    !cooldownActiveForConcept
  ) {
    trigger = 'LEARNING_STALL';
    priority = c.performance_swing_flag ? 'High' : 'Normal';
    triggerReason = `Learning Stall detected: ${c.attempts} attempts across ${c.sessions_with_attempts} sessions with repeated misconception (${c.misconception_repeat}x) and minimal mastery delta (+${Math.round(c.mastery_delta * 100)}%).`;
    suggestedNextStep = `Review ${concept.lectureTimestamp} together and address: "${concept.sampleMisconception}".`;
  }

  if (!trigger) return null;

  // Respect 72-hour cooldown for non-urgent triggers unless explicit student request or wellbeing/exam breach
  if (
    cooldownActiveForConcept &&
    priority === 'Normal' &&
    trigger !== 'STUDENT_REQUEST'
  ) {
    return null;
  }

  const hintsTried: string[] = [];
  if (c.hint_level_max >= 0) hintsTried.push('L0: Attempt-First Gate');
  if (c.hint_level_max >= 1) hintsTried.push('L1: Socratic Guiding Question');
  if (c.hint_level_max >= 2) hintsTried.push(`L2: ${concept.lectureTimestamp}`);
  if (c.hint_level_max >= 3) hintsTried.push('L3: Analogous Example');

  return {
    id: `esc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    conceptId: concept.id,
    conceptTitle: concept.title,
    trigger,
    triggerReason,
    priority,
    hintsTried,
    consentedAttemptHistory: `${c.attempts} attempts logged | Max Hint L${c.hint_level_max} | Misconception repeats: ${c.misconception_repeat} | Topic Band: ${concept.band} (Raw marks excluded)`,
    suggestedNextStep,
    studentNote: '',
    status: 'pending_student_review',
    createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    ...(userText ? {} : {}),
  };
}
