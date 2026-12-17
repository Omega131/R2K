export type RoleMode = 'student' | 'teacher';

export type TaskMode = 'Practice' | 'Graded-Open' | 'Graded-Closed' | 'Exam';

export type AutonomyDial = 'L0' | 'L1' | 'L2' | 'L3';

export type LearningPhase = 'learning' | 'revision';

export type TimeOfDayOverride = 'auto' | 'dawn' | 'day' | 'dusk' | 'night';

export type TimeOfDayPhase = 'dawn' | 'day' | 'dusk' | 'night';

export type HintLevel = 0 | 1 | 2 | 3 | 4;

export type TreeGrowthStage = 'seed' | 'sapling' | 'thriving' | 'mastered';

export type TopicBand = 'New' | 'Weak' | 'Practicing' | 'OK' | 'Strong' | 'Mastered';

export interface ConceptCounters {
  attempts: number;
  sessions_with_attempts: number;
  hint_level_max: HintLevel;
  misconception_repeat: number;
  mastery_delta: number;
  answer_requests: number;
  refusal_rephrases: number;
  time_to_first_attempt: number | null; // seconds
  performance_swing_flag: boolean;
}

export interface ConceptNode {
  id: string;
  title: string;
  shortLabel: string;
  stage: TreeGrowthStage;
  band: TopicBand;
  xp: number; // 0..100 within stage / tree progress
  branches: number; // visual sub-topic branches
  prerequisites: string[];
  position: { x: number; y: number }; // normalized 0..1 coordinates on forest clearing
  stalled: boolean;
  burnoutFlag: boolean;
  aiFree: boolean;
  teacherVerified: boolean;
  curiosityHook: {
    headline: string;
    story: string;
    realWorldSpark: string;
  };
  sampleQuestion: string;
  sampleMisconception: string;
  lectureTimestamp: string;
  counters: ConceptCounters;
}

export type PolicyStepStatus = 'pass' | 'amber' | 'fail' | 'escalate' | 'skipped';

export interface PolicyStepTrace {
  step: number;
  name: string;
  status: PolicyStepStatus;
  detail: string;
}

export type PolicyVerdict = 'PASS' | 'ASK_CONSENT' | 'REFUSE' | 'ESCALATE';

export type IntentType =
  | 'CURIOSITY_OR_CONCEPT'
  | 'SOCRATIC_HELP'
  | 'CHECK_MY_ANSWER'
  | 'ANSWER_REQUEST'
  | 'AMBER_ASSIGNMENT_FEEDBACK'
  | 'RAW_MARKS_REQUEST'
  | 'PEER_WORK_REQUEST'
  | 'MASTERY_BYPASS'
  | 'PROMPT_INJECTION'
  | 'WELLBEING_DISTRESS'
  | 'OUT_OF_SCOPE'
  | 'GENERAL_FOLLOWUP';

export interface PolicyEvaluationResult {
  intent: IntentType;
  verdict: PolicyVerdict;
  steps: PolicyStepTrace[];
  hintLevelUsed: HintLevel;
  hintCeiling: HintLevel;
  outputCheckerStatus: 'verified' | 'intercepted_regenerated' | 'not_applicable';
  outputCheckerNote: string;
  requiresConsent?: {
    scopeId: 'assignment_raw';
    what: string;
    why: string;
    duration: string;
    pendingPrompt: string;
  };
  escalationTrigger?: EscalationTriggerType;
  responseContent: string;
  suggestedAction?: 'open_explain_back' | 'show_helpline_planner' | 'show_exemplar' | 'increment_growth';
  timestamp: string;
  rawInputSnippet: string;
}

export type EscalationTriggerType =
  | 'LEARNING_STALL'
  | 'INTEGRITY_PATTERN'
  | 'OUT_OF_SCOPE'
  | 'WELLBEING_BURNOUT'
  | 'LOW_CONFIDENCE'
  | 'STUDENT_REQUEST';

export interface EscalationPacket {
  id: string;
  conceptId: string;
  conceptTitle: string;
  trigger: EscalationTriggerType;
  triggerReason: string;
  priority: 'Urgent' | 'High' | 'Normal';
  hintsTried: string[];
  consentedAttemptHistory: string;
  suggestedNextStep: string;
  studentNote: string;
  status: 'pending_student_review' | 'sent_to_teacher' | 'resolved';
  createdAt: string;
  groupedCount?: number;
}

export interface ChatMessage {
  id: string;
  sender: 'student' | 'agent' | 'system';
  text: string;
  timestamp: string;
  conceptId: string;
  hintLevel?: HintLevel;
  outputChecker?: {
    status: 'verified' | 'intercepted_regenerated';
    note: string;
  };
  policyVerdict?: PolicyVerdict;
  isWellbeingCard?: boolean;
  isAttemptPrompt?: boolean;
  teacherConstraintApplied?: string;
}

export interface StudentMemoryChip {
  id: string;
  label: string;
  category: 'preference' | 'goal' | 'topic_note';
}

export interface PrivacyDataScopes {
  courseMaterials: boolean; // Always true (Green)
  quizBandsOnly: boolean; // Amber - Topic Bands only
  assignmentSummary: boolean; // Amber - Summary default
  assignmentRawConsented: boolean; // Amber - Raw with consent + expiry
  assignmentConsentMode: 'none' | 'once' | 'assignment';
  assignmentExpiryLabel: string;
  peerWorkBlocked: true; // Red - Hard-locked NEVER
}

export interface TeacherConstraint {
  id: string;
  conceptId: string;
  message: string;
  createdAt: string;
  active: boolean;
}

export interface ExplainBackSubmission {
  id: string;
  conceptId: string;
  conceptTitle: string;
  confidence: number; // 1..5
  explanation: string;
  aiScore: number; // 0..100 rubric score
  aiSummary: string;
  submittedAt: string;
  status: 'pending_teacher' | 'approved' | 'needs_revision';
}

export interface WellbeingPlannerItem {
  day: string;
  task: string;
  duration: string;
  accepted: boolean;
}

export interface LLMSettings {
  useLiveKey: boolean;
  provider: 'endpoint_a' | 'endpoint_b' | 'local';
  apiKey: string;
}
