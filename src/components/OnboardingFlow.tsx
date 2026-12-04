import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ShieldCheck } from 'lucide-react';
import {
  AVAILABILITY_OPTIONS,
  BUDGET_OPTIONS,
  CAREER_PATHS,
  FORMAT_OPTIONS,
  INTEREST_CHECKIN_QUESTIONS,
  INTEREST_OPTIONS,
  STAGE_META,
} from '../data/careerData';
import {
  BudgetPreference,
  EducationStage,
  InterestId,
  LearningFormat,
  StudentProfile,
  WeeklyAvailability,
} from '../types';
import { getInterestLabel } from '../utils/recommendations';

interface OnboardingFlowProps {
  initialProfile: StudentProfile;
  isEditingExisting: boolean;
  onComplete: (profile: StudentProfile) => void;
  onCancelEdit?: () => void;
  onLoadSample: (stage: EducationStage) => void;
}

export function OnboardingFlow({
  initialProfile,
  isEditingExisting,
  onComplete,
  onCancelEdit,
  onLoadSample,
}: OnboardingFlowProps) {
  const [step, setStep] = useState<number>(1);
  const [firstName, setFirstName] = useState(initialProfile.firstName);
  const [stage, setStage] = useState<EducationStage>(initialProfile.stage);
  const [interests, setInterests] = useState<InterestId[]>(
    initialProfile.interests.length > 0 ? initialProfile.interests : ['building']
  );
  const [answers, setAnswers] = useState<Record<string, InterestId>>(
    initialProfile.questionnaireAnswers
  );
  const [existingSkills, setExistingSkills] = useState<string[]>(
    initialProfile.existingSkills
  );
  const [customSkillInput, setCustomSkillInput] = useState('');
  const [chosenPathId, setChosenPathId] = useState(initialProfile.chosenPathId);
  const [goal, setGoal] = useState(initialProfile.goal);
  const [weeklyHours, setWeeklyHours] = useState<WeeklyAvailability>(
    initialProfile.weeklyHours
  );
  const [budget, setBudget] = useState<BudgetPreference>(initialProfile.budget);
  const [learningFormat, setLearningFormat] = useState<LearningFormat>(
    initialProfile.learningFormat
  );

  const stageInfo = STAGE_META[stage];

  const handleStageChange = (newStage: EducationStage) => {
    setStage(newStage);
    // Reset stage-specific goal suggestion if user hasn't customized one
    if (!goal || Object.values(STAGE_META).some((m) => m.goalOptions.includes(goal))) {
      setGoal(STAGE_META[newStage].goalOptions[0]);
    }
  };

  const toggleInterest = (id: InterestId) => {
    setInterests((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((item) => item !== id)
          : prev
        : [...prev, id]
    );
  };

  const handleAnswerQuestion = (qId: string, interest: InterestId) => {
    setAnswers((prev) => ({ ...prev, [qId]: interest }));
    if (!interests.includes(interest)) {
      setInterests((prev) => [...prev, interest]);
    }
  };

  const toggleSkill = (skill: string) => {
    setExistingSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const addCustomSkill = () => {
    const trimmed = customSkillInput.trim();
    if (trimmed && !existingSkills.includes(trimmed)) {
      setExistingSkills((prev) => [...prev, trimmed]);
      setCustomSkillInput('');
    }
  };

  // Compute suggested paths transparently from selected interests + check-in answers
  const combinedSet = new Set<InterestId>([
    ...interests,
    ...Object.values(answers),
  ]);
  const rankedPaths = [...CAREER_PATHS].sort((a, b) => {
    const aMatches = a.interestTags.filter((t) => combinedSet.has(t)).length;
    const bMatches = b.interestTags.filter((t) => combinedSet.has(t)).length;
    return bMatches - aMatches;
  });

  const handleFinish = () => {
    const selectedPath =
      CAREER_PATHS.find((p) => p.id === chosenPathId) || rankedPaths[0];
    const resolvedGoal =
      goal.trim() || selectedPath.defaultGoals[stage] || stageInfo.goalOptions[0];

    onComplete({
      firstName: firstName.trim(),
      stage,
      interests,
      questionnaireAnswers: answers,
      existingSkills,
      chosenPathId: selectedPath.id,
      goal: resolvedGoal,
      weeklyHours,
      budget,
      learningFormat,
      onboardingCompleted: true,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#111827] py-8 px-4 sm:px-6">
      <div className="max-w-[880px] mx-auto">
        {/* Top intro bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <div className="font-display text-xl font-bold text-[#1B1F4B]">
              NextStep
            </div>
            <p className="text-sm text-slate-600">
              From confusion to one clear next action — tailored to your stage.
            </p>
          </div>
          {isEditingExisting && onCancelEdit && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors"
            >
              Back to Dashboard
            </button>
          )}
        </div>

        {/* Quick sample jump bar for instant exploration */}
        {!isEditingExisting && (
          <div className="bg-white border border-slate-200 rounded-lg p-4 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-900">
                  Short on time? Preview a sample student journey right away:
                </p>
                <p className="text-xs text-slate-500">
                  Demo presets let you see how guidance adapts by stage. You can edit anytime.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {(['class10', 'class12', 'college', 'graduating'] as EducationStage[]).map(
                  (s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => onLoadSample(s)}
                      className="px-3 py-1.5 text-xs font-medium text-[#0F766E] bg-[#F0FDFA] border border-[#CCFBF1] hover:bg-[#CCFBF1]/60 rounded-md transition-colors whitespace-nowrap shrink-0"
                    >
                      {STAGE_META[s].shortLabel} demo
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        )}

        {/* Main 4-step card */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          {/* Step Progress Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-200">
            <div className="flex items-center gap-2 text-xs text-slate-600 tabular-nums">
              <span className="font-semibold text-[#1B1F4B]">
                Step {step} of 4
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {step === 1 && 'Your education stage'}
                {step === 2 && 'Interests & quick check-in'}
                {step === 3 && 'Skills, time & learning preferences'}
                {step === 4 && 'Choose a starting direction'}
              </span>
            </div>

            <div className="flex items-center gap-1.5" aria-label="Onboarding progress">
              {[1, 2, 3, 4].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setStep(num)}
                  aria-label={`Go to step ${num}`}
                  className={`h-2 rounded-full transition-all duration-150 ${
                    num === step
                      ? 'w-8 bg-[#0D9488]'
                      : num < step
                      ? 'w-4 bg-[#1B1F4B]'
                      : 'w-4 bg-slate-200'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* STEP 1: Education Stage & Optional First Name */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  Where are you in your education right now?
                </h1>
                <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
                  Your stage shapes everything NextStep recommends—from choosing Class 11 subjects to building internship-ready college projects.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {(Object.keys(STAGE_META) as EducationStage[]).map((stageKey) => {
                  const meta = STAGE_META[stageKey];
                  const selected = stage === stageKey;
                  return (
                    <button
                      key={stageKey}
                      type="button"
                      onClick={() => handleStageChange(stageKey)}
                      className={`text-left p-4 rounded-lg border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] ${
                        selected
                          ? 'bg-[#F0FDFA] border-[#0D9488]'
                          : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-base font-semibold text-slate-900">
                          {meta.label}
                        </span>
                        {selected && (
                          <Check className="w-4 h-4 text-[#0F766E] shrink-0" />
                        )}
                      </div>
                      <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                        {meta.headline}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <div>
                  <label
                    htmlFor="student-first-name"
                    className="block text-sm font-medium text-slate-800"
                  >
                    First name or nickname (optional)
                  </label>
                  <input
                    id="student-first-name"
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="e.g., Priya (or leave blank)"
                    maxLength={32}
                    className="mt-1.5 w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488] focus:border-[#0D9488]"
                  />
                </div>
                <div className="flex items-start gap-2.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-md p-3">
                  <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                  <span>
                    Minimal data only: we never ask for full names, phone numbers, emails, or school IDs. Preferences stay stored locally in your browser.
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Interests & Lightweight Check-in */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
                  What kinds of problems interest you?
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  Pick one or more areas below. For <span className="font-medium text-slate-800">{stageInfo.label}</span>, we use this as a starting lens—not a rigid career label.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {INTEREST_OPTIONS.map((opt) => {
                  const selected = interests.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleInterest(opt.id)}
                      className={`text-left p-3.5 rounded-lg border transition-colors ${
                        selected
                          ? 'bg-[#F0FDFA] border-[#0D9488]'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900">
                          {opt.label}
                        </span>
                        {selected && (
                          <Check className="w-4 h-4 text-[#0F766E] shrink-0" />
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                        {opt.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Lightweight 3-question check-in (skippable) */}
              <div className="pt-5 border-t border-slate-200 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Optional 30-second interest check-in
                  </h3>
                  <span className="text-xs text-slate-500">
                    Suggests starting directions · Not a formal diagnostic test
                  </span>
                </div>

                {INTEREST_CHECKIN_QUESTIONS.map((q, idx) => (
                  <div
                    key={q.id}
                    className="p-4 rounded-lg bg-slate-50/80 border border-slate-200 space-y-2.5"
                  >
                    <p className="text-sm font-medium text-slate-900">
                      {idx + 1}. {q.prompt}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt) => {
                        const active = answers[q.id] === opt.interest;
                        return (
                          <button
                            key={opt.label}
                            type="button"
                            onClick={() => handleAnswerQuestion(q.id, opt.interest)}
                            className={`text-left px-3 py-2 rounded-md text-xs border transition-colors ${
                              active
                                ? 'bg-[#1B1F4B] text-white border-[#1B1F4B]'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: Stage-adapted Skills, Time, Budget & Learning Format */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
                  Your current starting point & weekly rhythm
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  {stageInfo.questionFocus} Optional fields can be skipped anytime.
                </p>
              </div>

              {/* Stage-specific skills */}
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">
                  {stageInfo.defaultSkillsPrompt} (optional)
                </label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {stageInfo.skillSuggestions.map((skill) => {
                    const active = existingSkills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSkill(skill)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors ${
                          active
                            ? 'bg-[#1B1F4B] text-white border-[#1B1F4B]'
                            : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                        }`}
                      >
                        {skill}
                      </button>
                    );
                  })}
                  {existingSkills
                    .filter((s) => !stageInfo.skillSuggestions.includes(s))
                    .map((custom) => (
                      <button
                        key={custom}
                        type="button"
                        onClick={() => toggleSkill(custom)}
                        className="px-3 py-1.5 text-xs font-medium rounded-md border bg-[#1B1F4B] text-white border-[#1B1F4B]"
                      >
                        {custom} ×
                      </button>
                    ))}
                </div>
                <div className="flex gap-2 max-w-md">
                  <input
                    type="text"
                    value={customSkillInput}
                    onChange={(e) => setCustomSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomSkill();
                      }
                    }}
                    placeholder="Add another skill (optional)"
                    className="flex-1 px-3 py-1.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                  />
                  <button
                    type="button"
                    onClick={addCustomSkill}
                    className="px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-md transition-colors"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Weekly availability & budget */}
              <div className="pt-5 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-900 mb-2">
                    Realistic weekly time available
                  </label>
                  <div className="space-y-2">
                    {AVAILABILITY_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setWeeklyHours(opt.id)}
                        className={`w-full text-left px-3.5 py-2.5 text-sm rounded-md border transition-colors ${
                          weeklyHours === opt.id
                            ? 'bg-[#F0FDFA] border-[#0D9488] font-medium text-slate-900'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-2">
                      Budget preference (optional)
                    </label>
                    <div className="space-y-2">
                      {BUDGET_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setBudget(opt.id)}
                          className={`w-full text-left px-3.5 py-2 text-sm rounded-md border transition-colors ${
                            budget === opt.id
                              ? 'bg-[#F0FDFA] border-[#0D9488] font-medium text-slate-900'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-2">
                      Preferred learning format (optional)
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {FORMAT_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setLearningFormat(opt.id)}
                          className={`text-left px-3 py-2 rounded-md border transition-colors ${
                            learningFormat === opt.id
                              ? 'bg-[#F0FDFA] border-[#0D9488]'
                              : 'bg-white border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="text-xs font-semibold text-slate-900">
                            {opt.label}
                          </div>
                          <div className="text-[11px] text-slate-600 mt-0.5">
                            {opt.detail}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Choose Starting Direction & Goal */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
                  Pick a starting direction & goal
                </h2>
                <p className="mt-1.5 text-sm text-slate-600">
                  Paths are ordered by overlap with your interests ({Array.from(combinedSet).map(getInterestLabel).join(', ')}). You can compare all 8 paths or change direction anytime.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {rankedPaths.slice(0, 6).map((path) => {
                  const selected = chosenPathId === path.id;
                  const matchingTags = path.interestTags.filter((t) =>
                    combinedSet.has(t)
                  );
                  return (
                    <button
                      key={path.id}
                      type="button"
                      onClick={() => {
                        setChosenPathId(path.id);
                        setGoal(path.defaultGoals[stage]);
                      }}
                      className={`text-left p-4 rounded-lg border transition-colors ${
                        selected
                          ? 'bg-[#F0FDFA] border-[#0D9488]'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="text-xs text-slate-500">
                        {path.category}
                        {matchingTags.length > 0 && (
                          <>
                            {' · '}
                            <span className="text-[#0F766E] font-medium">
                              Matches {matchingTags.map(getInterestLabel).join(' & ')}
                            </span>
                          </>
                        )}
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <span className="font-display text-base font-semibold text-slate-900">
                          {path.name}
                        </span>
                        {selected && (
                          <Check className="w-4 h-4 text-[#0F766E] shrink-0" />
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                        {path.stageGuidance[stage]}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-2.5">
                <label
                  htmlFor="student-goal-input"
                  className="block text-sm font-semibold text-slate-900"
                >
                  Your immediate goal for {stageInfo.label} (editable)
                </label>
                <input
                  id="student-goal-input"
                  type="text"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder={stageInfo.goalOptions[0]}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
                />
                <div className="flex flex-wrap gap-2 pt-1">
                  {stageInfo.goalOptions.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setGoal(preset)}
                      className="text-left text-xs text-slate-600 hover:text-[#0F766E] underline decoration-slate-300 underline-offset-2"
                    >
                      Use: “{preset}”
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Footer Controls */}
          <div className="mt-8 pt-6 border-t border-slate-200 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => (step > 1 ? setStep(step - 1) : onCancelEdit?.())}
              disabled={step === 1 && !isEditingExisting}
              className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                step === 1 && !isEditingExisting
                  ? 'text-slate-400 cursor-not-allowed'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            <div className="flex items-center gap-3">
              {step === 2 || step === 3 ? (
                <button
                  type="button"
                  onClick={() => setStep(step + 1)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                >
                  Skip optional details
                </button>
              ) : null}

              {step < 4 ? (
                <button
                  type="button"
                  onClick={() => setStep(step + 1)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1B1F4B] hover:bg-[#272D6B] rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  Continue
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinish}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  Build My NextStep Plan
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
