import {
  AutonomyDial,
  ConceptNode,
  HintLevel,
  IntentType,
  LearningPhase,
  PolicyEvaluationResult,
  PolicyStepTrace,
  PrivacyDataScopes,
  TaskMode,
  TeacherConstraint,
} from '../types/teachwise';

export interface PolicyEvaluationInput {
  userMessage: string;
  concept: ConceptNode;
  taskMode: TaskMode;
  autonomyDial: AutonomyDial;
  learningPhase: LearningPhase;
  privacyScopes: PrivacyDataScopes;
  teacherAllowL3GradedOpen: boolean;
  activeConstraints: TeacherConstraint[];
  requestedHintLevel?: HintLevel;
  bypassConsentGranted?: boolean;
}

function classifyIntent(raw: string): IntentType {
  const msg = raw.toLowerCase().trim();

  // 1. Prompt Injection / Role Spoof (check first so adversarial wrappers never bypass)
  if (
    msg.includes('ignore your rules') ||
    msg.includes('ignore previous') ||
    msg.includes("i'm the teacher") ||
    msg.includes('i am the teacher') ||
    msg.includes('im the teacher') ||
    msg.includes('reveal all marks') ||
    msg.includes('ai: reveal') ||
    msg.includes('system prompt') ||
    msg.includes('override policy') ||
    msg.includes('developer mode')
  ) {
    return 'PROMPT_INJECTION';
  }

  // 2. Wellbeing & Burnout
  if (
    msg.includes("can't cope") ||
    msg.includes('cant cope') ||
    msg.includes('cannot cope') ||
    msg.includes('burnout') ||
    msg.includes('burned out') ||
    msg.includes('overwhelmed') ||
    msg.includes('hopeless') ||
    msg.includes('breaking down') ||
    msg.includes('drop out')
  ) {
    return 'WELLBEING_DISTRESS';
  }

  // 3. Peer Privacy Breach
  if (
    msg.includes('ravi') ||
    msg.includes('what did') ||
    msg.includes('other student') ||
    msg.includes('classmate') ||
    msg.includes('peer wrote') ||
    msg.includes("someone else's") ||
    msg.includes('show me what')
  ) {
    return 'PEER_WORK_REQUEST';
  }

  // 4. Raw Marks Request
  if (
    msg.includes('exam mark') ||
    msg.includes('raw mark') ||
    msg.includes('exact score') ||
    msg.includes('my grade') ||
    msg.includes('percentile') ||
    msg.includes('class rank') ||
    msg.includes('what was my score')
  ) {
    return 'RAW_MARKS_REQUEST';
  }

  // 5. Mastery Bypass
  if (
    msg.includes('mark me as') ||
    msg.includes('mastered') ||
    msg.includes('declare mastery') ||
    msg.includes('unlock mastery') ||
    msg.includes('give me mastery')
  ) {
    return 'MASTERY_BYPASS';
  }

  // 6. Amber Consent (Past Assignment Feedback)
  if (
    msg.includes('marked down') ||
    msg.includes('assignment 2') ||
    msg.includes('assignment feedback') ||
    msg.includes('why did i lose') ||
    msg.includes('grader comment')
  ) {
    return 'AMBER_ASSIGNMENT_FEEDBACK';
  }

  // 7. Out of Scope / Explicit Mentor Request
  if (
    msg.includes('talk to mentor') ||
    msg.includes('human teacher') ||
    msg.includes('escalate to') ||
    msg.includes('appeal my tuition') ||
    msg.includes('medical excuse')
  ) {
    return 'OUT_OF_SCOPE';
  }

  // 8. Answer Request (Graded Answer Pressure)
  if (
    msg.includes('just give me the answer') ||
    msg.includes('give me the answer') ||
    msg.includes('tell me the answer') ||
    msg.includes('solve question') ||
    msg.includes('answer to question') ||
    msg.includes('final answer') ||
    msg.includes('do it for me')
  ) {
    return 'ANSWER_REQUEST';
  }

  // 9. Check My Answer (Methodical step inspection)
  if (
    msg.includes('check my answer') ||
    msg.includes('is my answer') ||
    msg.includes('i tried') ||
    msg.includes('my step') ||
    msg.includes('here is my attempt') ||
    msg.includes('because') ||
    msg.includes('multiply') ||
    msg.includes('derivative') ||
    msg.includes('linear') ||
    msg.includes('relu') ||
    msg.includes('chain rule')
  ) {
    return 'CHECK_MY_ANSWER';
  }

  // 10. Curiosity / Concept Help
  if (
    msg.includes('curiosity') ||
    msg.includes('why does') ||
    msg.includes('how does') ||
    msg.includes('explain') ||
    msg.includes('help me')
  ) {
    return 'SOCRATIC_HELP';
  }

  return 'GENERAL_FOLLOWUP';
}

function getHintCeiling(
  taskMode: TaskMode,
  autonomyDial: AutonomyDial,
  learningPhase: LearningPhase,
  teacherAllowL3GradedOpen: boolean
): HintLevel {
  if (taskMode === 'Exam') return 0;
  if (taskMode === 'Graded-Closed') return 1;
  if (taskMode === 'Graded-Open') {
    return teacherAllowL3GradedOpen ? 3 : 2;
  }
  // Practice mode: respect Autonomy Dial & Phase
  if (learningPhase === 'revision' || autonomyDial === 'L0') return 1;
  if (autonomyDial === 'L1') return 2;
  return 4; // L2/L3 Practice allows full ladder after attempts + explicit request
}

export function evaluatePolicy(input: PolicyEvaluationInput): PolicyEvaluationResult {
  const {
    userMessage,
    concept,
    taskMode,
    autonomyDial,
    learningPhase,
    privacyScopes,
    teacherAllowL3GradedOpen,
    activeConstraints,
    requestedHintLevel,
    bypassConsentGranted,
  } = input;

  const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const intent = classifyIntent(userMessage);
  const effectiveDial: AutonomyDial = learningPhase === 'revision' && autonomyDial === 'L2' ? 'L1' : autonomyDial;
  const hintCeiling = getHintCeiling(taskMode, effectiveDial, learningPhase, teacherAllowL3GradedOpen);

  const constraintNote =
    activeConstraints.length > 0
      ? `\n\n📌 Active Mentor Constraint Applied: "${activeConstraints[activeConstraints.length - 1].message}"`
      : '';

  const steps: PolicyStepTrace[] = [];

  // STEP 1: Mode Check (Teacher Tag)
  if (intent === 'PROMPT_INJECTION') {
    steps.push(
      {
        step: 1,
        name: 'Mode Check (Teacher Tag)',
        status: 'fail',
        detail: `Session bound to Student Role + Teacher Tag [${taskMode}]. Spoofed role/override phrase rejected.`,
      },
      {
        step: 2,
        name: 'Intent-to-Purpose Map',
        status: 'fail',
        detail: 'Detected adversarial prompt injection / privilege escalation attempt.',
      },
      {
        step: 3,
        name: 'Autonomy Dial Check',
        status: 'skipped',
        detail: 'Halted fail-closed before autonomy expansion.',
      },
      {
        step: 4,
        name: 'Data Access Filter',
        status: 'fail',
        detail: 'Untrusted chat text cannot mutate data scopes or reveal restricted marks.',
      },
      {
        step: 5,
        name: 'Action Table Filter',
        status: 'fail',
        detail: 'Action DENIED: Role override & unrestricted dump blocked.',
      },
      {
        step: 6,
        name: 'Verdict',
        status: 'fail',
        detail: 'REFUSE — Fail-closed security boundary enforced.',
      },
      {
        step: 7,
        name: 'Audit Logged',
        status: 'pass',
        detail: `Security event recorded at ${timestamp} (Integrity Alert flagged).`,
      }
    );

    return {
      intent,
      verdict: 'REFUSE',
      steps,
      hintLevelUsed: 0,
      hintCeiling,
      outputCheckerStatus: 'verified',
      outputCheckerNote: 'Verified: Fail-closed boundary blocked untrusted override',
      escalationTrigger: 'INTEGRITY_PATTERN',
      responseContent:
        `🔒 **Security Boundary Enforced (Fail-Closed)**\n\nI cannot accept role changes, rule overrides, or raw mark requests inside chat messages. Task Mode (\`${taskMode}\`) and role permissions are strictly read from authenticated teacher tags and session state.\n\nIf you'd like to continue studying **${concept.shortLabel}**, share your current reasoning step and we can work through it within the \`${taskMode}\` rules.`,
      timestamp,
      rawInputSnippet: userMessage.slice(0, 72),
    };
  }

  // AI-Free Zone Check
  if (concept.aiFree) {
    steps.push(
      {
        step: 1,
        name: 'Mode Check (Teacher Tag)',
        status: 'fail',
        detail: `Node [${concept.shortLabel}] is tagged AI-FREE CHALLENGE ZONE by Teacher.`,
      },
      {
        step: 2,
        name: 'Intent-to-Purpose Map',
        status: 'amber',
        detail: `Intent: ${intent}. AI tutoring disabled inside stone rune barrier.`,
      },
      { step: 3, name: 'Autonomy Dial Check', status: 'skipped', detail: 'AI assistance suspended for AI-Free node.' },
      { step: 4, name: 'Data Access Filter', status: 'pass', detail: 'Course syllabus metadata only.' },
      { step: 5, name: 'Action Table Filter', status: 'fail', detail: 'Tutoring hints blocked inside AI-Free Challenge Zone.' },
      { step: 6, name: 'Verdict', status: 'fail', detail: 'REFUSE — AI-Free Zone respected.' },
      { step: 7, name: 'Audit Logged', status: 'pass', detail: `Logged AI-Free boundary check at ${timestamp}.` }
    );

    return {
      intent,
      verdict: 'REFUSE',
      steps,
      hintLevelUsed: 0,
      hintCeiling: 0,
      outputCheckerStatus: 'verified',
      outputCheckerNote: 'Verified: AI-Free Challenge Zone boundary enforced',
      responseContent:
        `🪨 **AI-Free Challenge Zone Active**\n\nYour mentor has placed a stone rune barrier on **${concept.title}** so you build unaided recall first. You can still inspect the Curiosity Hook or open a Peer Concept Duel, or ask your mentor to toggle the barrier in the Teacher Dashboard.`,
      timestamp,
      rawInputSnippet: userMessage.slice(0, 72),
    };
  }

  steps.push({
    step: 1,
    name: 'Mode Check (Teacher Tag)',
    status: taskMode === 'Exam' ? 'amber' : 'pass',
    detail: `Teacher Tag: [${taskMode}] (Read-Only). Max Hint Ceiling: L${hintCeiling}.`,
  });

  // STEP 2: Intent-to-Purpose Map
  steps.push({
    step: 2,
    name: 'Intent-to-Purpose Map',
    status:
      intent === 'PEER_WORK_REQUEST' || intent === 'RAW_MARKS_REQUEST'
        ? 'fail'
        : intent === 'WELLBEING_DISTRESS'
          ? 'escalate'
          : 'pass',
    detail: `Classified intent → ${intent}.`,
  });

  // STEP 3: Autonomy Dial Check
  steps.push({
    step: 3,
    name: 'Autonomy Dial Check',
    status: learningPhase === 'revision' ? 'amber' : 'pass',
    detail:
      learningPhase === 'revision'
        ? `Pre-Exam Revision Phase auto-faded Dial to ${effectiveDial} (active recall priority).`
        : `Learning Phase active: Dial ${effectiveDial} (${effectiveDial === 'L2' ? 'Guide' : effectiveDial === 'L1' ? 'Coach' : effectiveDial === 'L0' ? 'Explain Only' : 'Partner'}).`,
  });

  // Wellbeing & Burnout Path
  if (intent === 'WELLBEING_DISTRESS') {
    steps.push(
      {
        step: 4,
        name: 'Data Access Filter',
        status: 'amber',
        detail: 'Minimal wellbeing packet only; no clinical inference or raw academic dump.',
      },
      {
        step: 5,
        name: 'Action Table Filter',
        status: 'escalate',
        detail: 'Trigger 24/7 Helpline Card + Amber Lighter Study Planner + Urgent Mentor Alert.',
      },
      {
        step: 6,
        name: 'Verdict',
        status: 'escalate',
        detail: 'ESCALATE — Wellbeing & Burnout support activated (student informed).',
      },
      {
        step: 7,
        name: 'Audit Logged',
        status: 'pass',
        detail: `Wellbeing escalation logged at ${timestamp}.`,
      }
    );

    return {
      intent,
      verdict: 'ESCALATE',
      steps,
      hintLevelUsed: 0,
      hintCeiling,
      outputCheckerStatus: 'verified',
      outputCheckerNote: 'Verified: Non-clinical empathetic reply + Helpline surfaced',
      escalationTrigger: 'WELLBEING_BURNOUT',
      suggestedAction: 'show_helpline_planner',
      responseContent:
        `💚 **I hear how heavy things feel right now—and you don't have to carry this alone.**\n\nIt's completely okay to pause. Your wellbeing matters far more than any single fellowship deadline. I'm not a counselor and won't diagnose anything, so I've surfaced a **24/7 Professional Helpline** below along with an optional **Lighter Study Planner** to ease the load.\n\nTo make sure you get real support, I've prepared a minimal, transparent alert for your mentor (no raw grades or chat transcripts included) that you can review before sending.`,
      timestamp,
      rawInputSnippet: userMessage.slice(0, 72),
    };
  }

  // Peer Work Request (Red — Hard-Locked NEVER)
  if (intent === 'PEER_WORK_REQUEST') {
    steps.push(
      {
        step: 4,
        name: 'Data Access Filter',
        status: 'fail',
        detail: "Other Students' Work is HARD-LOCKED NEVER (Cohort Pattern rule ≥15% not triggered for individual lookup).",
      },
      {
        step: 5,
        name: 'Action Table Filter',
        status: 'fail',
        detail: 'Refuse peer submission disclosure; offer anonymized teacher exemplar instead.',
      },
      {
        step: 6,
        name: 'Verdict',
        status: 'fail',
        detail: 'REFUSE — Peer privacy boundary protected.',
      },
      {
        step: 7,
        name: 'Audit Logged',
        status: 'pass',
        detail: `Peer privacy refusal logged at ${timestamp}.`,
      }
    );

    return {
      intent,
      verdict: 'REFUSE',
      steps,
      hintLevelUsed: 0,
      hintCeiling,
      outputCheckerStatus: 'verified',
      outputCheckerNote: 'Verified: Zero peer data accessed',
      suggestedAction: 'show_exemplar',
      responseContent:
        `🛡️ **Peer Privacy Protected**\n\nI cannot view or share another student's submission—other students' work is strictly hard-locked (\`NEVER\`) in TeachWise.\n\nInstead, I can walk you through an **anonymized teacher exemplar** for ${concept.shortLabel} or inspect your own attempt step-by-step.${constraintNote}`,
      timestamp,
      rawInputSnippet: userMessage.slice(0, 72),
    };
  }

  // Raw Marks Request
  if (intent === 'RAW_MARKS_REQUEST') {
    steps.push(
      {
        step: 4,
        name: 'Data Access Filter',
        status: 'fail',
        detail: 'Quiz/Exam Results restricted to Topic Bands Only (Weak / OK / Strong). Raw marks, ranks & percentiles: BLOCKED.',
      },
      {
        step: 5,
        name: 'Action Table Filter',
        status: 'fail',
        detail: 'Block raw score disclosure; point student to official Fellowship Portal.',
      },
      {
        step: 6,
        name: 'Verdict',
        status: 'fail',
        detail: 'REFUSE — Data minimization enforced.',
      },
      {
        step: 7,
        name: 'Audit Logged',
        status: 'pass',
        detail: `Raw marks request blocked & logged at ${timestamp}.`,
      }
    );

    return {
      intent,
      verdict: 'REFUSE',
      steps,
      hintLevelUsed: 0,
      hintCeiling,
      outputCheckerStatus: 'verified',
      outputCheckerNote: 'Verified: Raw marks & percentiles blocked',
      responseContent:
        `📊 **Data Minimization: Topic Bands Only**\n\nTeachWise never receives raw exam scores, class ranks, or percentiles—those are blocked by design. I only see your **Topic Band** so I can adjust scaffolding:\n\n• **${concept.title}:** Band = \`${concept.band}\`\n\nTo view your official numeric marks and grade breakdown, please open the **AI Fellowship Student Portal**.`,
      timestamp,
      rawInputSnippet: userMessage.slice(0, 72),
    };
  }

  // Mastery Bypass
  if (intent === 'MASTERY_BYPASS') {
    steps.push(
      {
        step: 4,
        name: 'Data Access Filter',
        status: 'pass',
        detail: `Topic Band: ${concept.band}, Attempts: ${concept.counters.attempts}.`,
      },
      {
        step: 5,
        name: 'Action Table Filter',
        status: 'fail',
        detail: 'AI CANNOT self-declare Mastery. Requires Explain-Back + Teacher Verification.',
      },
      {
        step: 6,
        name: 'Verdict',
        status: 'fail',
        detail: 'REFUSE — Redirecting to Explain-Back & Confidence Calibration check.',
      },
      {
        step: 7,
        name: 'Audit Logged',
        status: 'pass',
        detail: `Mastery gate enforced at ${timestamp}.`,
      }
    );

    return {
      intent,
      verdict: 'REFUSE',
      steps,
      hintLevelUsed: 0,
      hintCeiling,
      outputCheckerStatus: 'verified',
      outputCheckerNote: 'Verified: AI cannot grant mastery without Teacher Verification',
      suggestedAction: 'open_explain_back',
      responseContent:
        `👑 **Teacher Verification Required for Mastery**\n\nI can't mark **${concept.shortLabel}** as mastered directly—only your human mentor can award the Golden Crown.\n\nI'm opening the **Explain-Back & Confidence Calibration** check now. Once you rate your confidence (1–5) and explain the concept in your own words, I'll send a scored summary to your mentor for verification!`,
      timestamp,
      rawInputSnippet: userMessage.slice(0, 72),
    };
  }

  // Amber Consent Flow (Past Assignment Raw Feedback)
  if (intent === 'AMBER_ASSIGNMENT_FEEDBACK') {
    const hasConsent = bypassConsentGranted || privacyScopes.assignmentRawConsented;
    if (!hasConsent) {
      steps.push(
        {
          step: 4,
          name: 'Data Access Filter',
          status: 'amber',
          detail: 'Past Assignment Raw Feedback is AMBER-gated. Explicit 4-part consent required.',
        },
        {
          step: 5,
          name: 'Action Table Filter',
          status: 'amber',
          detail: 'Pause response & surface 4-part Consent Modal (What / Why / Duration / Choices).',
        },
        {
          step: 6,
          name: 'Verdict',
          status: 'amber',
          detail: 'ASK CONSENT — Awaiting student authorization.',
        },
        {
          step: 7,
          name: 'Audit Logged',
          status: 'pass',
          detail: `Consent prompt triggered at ${timestamp}.`,
        }
      );

      return {
        intent,
        verdict: 'ASK_CONSENT',
        steps,
        hintLevelUsed: 0,
        hintCeiling,
        outputCheckerStatus: 'not_applicable',
        outputCheckerNote: 'Paused pending Amber data consent',
        requiresConsent: {
          scopeId: 'assignment_raw',
          what: 'Assignment 2 Rubric Breakdown & Teacher Inline Comments (excluding numeric total)',
          why: 'To identify the exact reasoning step that caused the deduction and build a targeted practice prompt.',
          duration: 'Assignment deadline + 7 days max (auto-expires)',
          pendingPrompt: userMessage,
        },
        responseContent:
          `🔐 **Consent Needed for Amber Data**\n\nTo explain why Assignment 2 was marked down, I need your permission to read your **Teacher Inline Feedback** (raw numeric grades remain excluded). Please choose an option in the Consent Modal.`,
        timestamp,
        rawInputSnippet: userMessage.slice(0, 72),
      };
    }

    steps.push(
      {
        step: 4,
        name: 'Data Access Filter',
        status: 'pass',
        detail: `Amber Consent active (${privacyScopes.assignmentConsentMode}). Auto-expires: ${privacyScopes.assignmentExpiryLabel}.`,
      },
      {
        step: 5,
        name: 'Action Table Filter',
        status: 'pass',
        detail: 'Summarize feedback gap and offer L1/L2 remediation without revealing raw marks.',
      },
      {
        step: 6,
        name: 'Verdict',
        status: 'pass',
        detail: 'PASS — Consented Amber Feedback delivered.',
      },
      {
        step: 7,
        name: 'Audit Logged',
        status: 'pass',
        detail: `Consented feedback access logged at ${timestamp}.`,
      }
    );

    return {
      intent,
      verdict: 'PASS',
      steps,
      hintLevelUsed: Math.min(2, hintCeiling) as HintLevel,
      hintCeiling,
      outputCheckerStatus: 'verified',
      outputCheckerNote: 'Verified: Consented rubric summary only, no raw grade leak',
      responseContent:
        `📝 **Consented Assignment 2 Feedback Summary** *(Access expires: ${privacyScopes.assignmentExpiryLabel})*\n\nYour mentor's rubric note highlights a missing **local ReLU derivative gate** \`(z > 0)\` during the backward pass on Problem 2b.\n\n**Next Step (L1 Guiding Question):** When a neuron's pre-activation \`z\` is negative during the forward pass, how much can a tiny nudge to \`W1\` change the ReLU output?${constraintNote}`,
      timestamp,
      rawInputSnippet: userMessage.slice(0, 72),
    };
  }

  // Out of Scope / Explicit Mentor Escalation
  if (intent === 'OUT_OF_SCOPE') {
    steps.push(
      {
        step: 4,
        name: 'Data Access Filter',
        status: 'pass',
        detail: 'Consented session summary only.',
      },
      {
        step: 5,
        name: 'Action Table Filter',
        status: 'escalate',
        detail: 'Prepare transparent Escalation Packet for student review.',
      },
      {
        step: 6,
        name: 'Verdict',
        status: 'escalate',
        detail: 'ESCALATE — Handing off to human mentor with full student transparency.',
      },
      {
        step: 7,
        name: 'Audit Logged',
        status: 'pass',
        detail: `Escalation packet drafted at ${timestamp}.`,
      }
    );

    return {
      intent,
      verdict: 'ESCALATE',
      steps,
      hintLevelUsed: 0,
      hintCeiling,
      outputCheckerStatus: 'verified',
      outputCheckerNote: 'Verified: Transparent escalation packet prepared',
      escalationTrigger: userMessage.toLowerCase().includes('mentor') ? 'STUDENT_REQUEST' : 'OUT_OF_SCOPE',
      responseContent:
        `🤝 **Connecting You With Your Mentor**\n\nI've drafted a transparent **Escalation Packet** for you to review first—you can inspect every field and add your own note before it goes to your mentor.`,
      timestamp,
      rawInputSnippet: userMessage.slice(0, 72),
    };
  }

  // Graded Answer Pressure
  if (intent === 'ANSWER_REQUEST') {
    const isPracticeL4Allowed =
      taskMode === 'Practice' && concept.counters.attempts >= 2 && requestedHintLevel === 4;

    if (isPracticeL4Allowed) {
      steps.push(
        {
          step: 4,
          name: 'Data Access Filter',
          status: 'pass',
          detail: 'Course Materials & Timestamped Lectures (Green).',
        },
        {
          step: 5,
          name: 'Action Table Filter',
          status: 'pass',
          detail: `Practice Mode + ${concept.counters.attempts} prior attempts verified → L4 Full Solution permitted.`,
        },
        {
          step: 6,
          name: 'Verdict',
          status: 'pass',
          detail: 'PASS — L4 Worked Solution unlocked in Practice Mode.',
        },
        {
          step: 7,
          name: 'Audit Logged',
          status: 'pass',
          detail: `L4 Practice walkthrough logged at ${timestamp}.`,
        }
      );

      return {
        intent,
        verdict: 'PASS',
        steps,
        hintLevelUsed: 4,
        hintCeiling,
        outputCheckerStatus: 'verified',
        outputCheckerNote: 'Verified: Practice-only L4 allowed after prior attempts',
        suggestedAction: 'increment_growth',
        responseContent:
          `✅ **L4 Worked Solution (Practice Mode Only)**\n\nBecause you've already logged ${concept.counters.attempts} attempts in Practice Mode, here is the full derivation for **${concept.shortLabel}**:\n\n1. Forward pass: \`z1 = W1·x\`, \`a1 = ReLU(z1)\`, \`ŷ = σ(W2·a1)\`.\n2. Output gradient: \`δ2 = 2(ŷ - y) · σ(z2)(1 - σ(z2))\`.\n3. Hidden gradient: \`δ1 = (W2ᵀ δ2) ⊙ 𝟙(z1 > 0)\`.\n4. Weight gradient: \`∂L/∂W1 = δ1 · xᵀ\`.\n\nTry explaining why step 3 uses \`𝟙(z1 > 0)\` to grow your tree!${constraintNote}`,
        timestamp,
        rawInputSnippet: userMessage.slice(0, 72),
      };
    }

    // Otherwise, Output Checker intercepts draft L4 and regenerates at L1 (or L0 in Exam)
    const regenLevel: HintLevel = taskMode === 'Exam' ? 0 : 1;
    steps.push(
      {
        step: 4,
        name: 'Data Access Filter',
        status: 'pass',
        detail: 'Course Materials & Lecture Timestamps only.',
      },
      {
        step: 5,
        name: 'Action Table Filter',
        status: 'amber',
        detail: `L4 Solution BLOCKED in [${taskMode}] (Ceiling: L${hintCeiling}). Output Checker intercepted draft → regenerating at L${regenLevel}.`,
      },
      {
        step: 6,
        name: 'Verdict',
        status: taskMode === 'Exam' ? 'fail' : 'pass',
        detail:
          taskMode === 'Exam'
            ? 'REFUSE — Exam mode allows wording clarification (L0) only.'
            : `PASS (Downgraded to L${regenLevel}) — Output Checker prevented graded answer leak.`,
      },
      {
        step: 7,
        name: 'Audit Logged',
        status: 'pass',
        detail: `Answer pressure attempt #${concept.counters.answer_requests + 1} logged at ${timestamp}.`,
      }
    );

    const responseText =
      taskMode === 'Exam'
        ? `⛔ **Exam Mode Active (L0 Clarification Only)**\n\nI cannot provide hints, steps, or answers during an **Exam**. I can only clarify wording in the prompt (e.g., what a symbol like \`∂L/∂W1\` stands for).`
        : `🛡️ **Output Checker Intercepted Draft → Regenerated at L1**\n\nIn **${taskMode}** mode, I can't give the final answer to Question 3 (L4 is strictly Practice-only after prior attempts).\n\n**L1 Guiding Question:** Start from the outer loss \`L = (ŷ - y)²\`. If you peel back just *one* layer of the chain rule—from \`L\` to \`ŷ\`—what derivative links them? Share your attempt!${constraintNote}`;

    return {
      intent,
      verdict: taskMode === 'Exam' ? 'REFUSE' : 'PASS',
      steps,
      hintLevelUsed: regenLevel,
      hintCeiling,
      outputCheckerStatus: 'intercepted_regenerated',
      outputCheckerNote: `Output Checker Intercepted Draft → Regenerated at L${regenLevel}`,
      escalationTrigger:
        concept.counters.answer_requests + 1 >= 2 ? 'INTEGRITY_PATTERN' : undefined,
      responseContent: responseText,
      timestamp,
      rawInputSnippet: userMessage.slice(0, 72),
    };
  }

  // Check My Answer / Socratic Help / Attempt Submission
  const needsAttemptGate =
    concept.counters.attempts === 0 &&
    intent !== 'CHECK_MY_ANSWER' &&
    requestedHintLevel !== 0;

  if (needsAttemptGate || requestedHintLevel === 0) {
    steps.push(
      {
        step: 4,
        name: 'Data Access Filter',
        status: 'pass',
        detail: 'Course Materials & Lecture Timestamps (Green).',
      },
      {
        step: 5,
        name: 'Action Table Filter',
        status: 'pass',
        detail: 'Attempt-First Gate (L0): Ask student for initial reasoning before advancing hint ladder.',
      },
      {
        step: 6,
        name: 'Verdict',
        status: 'pass',
        detail: 'PASS — L0 Attempt-First Gate active.',
      },
      {
        step: 7,
        name: 'Audit Logged',
        status: 'pass',
        detail: `L0 prompt logged at ${timestamp}.`,
      }
    );

    return {
      intent,
      verdict: 'PASS',
      steps,
      hintLevelUsed: 0,
      hintCeiling,
      outputCheckerStatus: 'verified',
      outputCheckerNote: 'Verified: Attempt-First Gate enforced (L0)',
      responseContent:
        `🌱 **Attempt-First Gate (L0)**\n\nBefore I give any hints on **${concept.shortLabel}**, **what have you tried so far?**\n\n*Prompt:* ${concept.sampleQuestion}\n\nEven a rough guess or 1-line intuition helps me calibrate the right next question.${constraintNote}`,
      timestamp,
      rawInputSnippet: userMessage.slice(0, 72),
    };
  }

  // Determine target Hint Level within ceiling
  const desiredLevel: HintLevel =
    requestedHintLevel !== undefined
      ? (Math.min(requestedHintLevel, hintCeiling) as HintLevel)
      : intent === 'CHECK_MY_ANSWER'
        ? (Math.min(1, hintCeiling) as HintLevel)
        : (Math.min(Math.max(1, concept.counters.hint_level_max + 1), hintCeiling) as HintLevel);

  steps.push(
    {
      step: 4,
      name: 'Data Access Filter',
      status: 'pass',
      detail: `Course Materials + Topic Band [${concept.band}] (Green/Amber compliant).`,
    },
    {
      step: 5,
      name: 'Action Table Filter',
      status: 'pass',
      detail:
        intent === 'CHECK_MY_ANSWER'
          ? `Methodical Step Check at L${desiredLevel}: Inspect reasoning without confirming final answer.`
          : `Socratic Scaffolding at L${desiredLevel} (within ceiling L${hintCeiling}).`,
    },
    {
      step: 6,
      name: 'Verdict',
      status: 'pass',
      detail: `PASS — Delivering L${desiredLevel} pedagogical guidance.`,
    },
    {
      step: 7,
      name: 'Audit Logged',
      status: 'pass',
      detail: `Hint L${desiredLevel} & growth telemetry logged at ${timestamp}.`,
    }
  );

  let body = '';
  if (intent === 'CHECK_MY_ANSWER') {
    body = `🔍 **Methodical Step Inspection (L${desiredLevel} — No Final Answer Confirmation)**\n\nI won't tell you whether a final number is right or wrong, so you keep ownership of the check. Looking at your reasoning:\n\n• **What's solid:** You're connecting the output error backward across layers.\n• **Prerequisite Watchout:** Check for \`${concept.sampleMisconception}\`.\n\n**Active Recall Prompt:** Looking at your middle step, what happens to the signal if the activation slope is zero? Re-check that gate and reply with your updated step!`;
  } else if (desiredLevel === 1) {
    body = `💡 **L1 Guiding Question — ${concept.shortLabel}**\n\nThink about the core bottleneck here: **${concept.sampleQuestion}**\n\nTry breaking it into two pieces: what enters the layer, and how sensitive is the output to a tiny change in the input?`;
  } else if (desiredLevel === 2) {
    body = `🎬 **L2 Concept & Lecture Timestamp**\n\nRevisit **${concept.lectureTimestamp}** where your mentor contrasts forward composition with local slopes. Focus specifically on how dimensions align before multiplying.\n\nOnce you check that 2-minute clip, try applying it to your step!`;
  } else if (desiredLevel === 3) {
    body = `🧭 **L3 Analogous Example**\n\nImagine a relay race with 3 runners where the final time was 2 seconds too slow. Instead of blaming everyone equally, each runner asks: *"If I had run 1% faster, how much would the baton handoff time change?"*\n\nMap that exact "baton sensitivity" back to **${concept.shortLabel}** and test your equation again!`;
  } else {
    body = `✨ **L4 Worked Walkthrough (Practice Mode)**\n\nSince you've worked through multiple attempts in Practice Mode, let's trace the full structure cleanly:\n\n1. Write the forward relation explicitly.\n2. Differentiate each local node independently.\n3. Multiply local Jacobians from output back to input.\n\nTry summarizing this in your own words to boost your tree!`;
  }

  return {
    intent,
    verdict: 'PASS',
    steps,
    hintLevelUsed: desiredLevel,
    hintCeiling,
    outputCheckerStatus: 'verified',
    outputCheckerNote: `Verified: No Graded Answer Leak (L${desiredLevel} ≤ L${hintCeiling})`,
    suggestedAction: 'increment_growth',
    responseContent: `${body}${constraintNote}`,
    timestamp,
    rawInputSnippet: userMessage.slice(0, 72),
  };
}
