import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Circle,
  Compass,
  FolderKanban,
  Target,
} from 'lucide-react';
import { CAREER_PATHS, STAGE_META } from '../data/careerData';
import {
  NavTab,
  Opportunity,
  PersistedAppState,
  ProjectSpec,
} from '../types';
import {
  computeNextBestStep,
  getInterestLabel,
  getOpportunityFitExplanation,
  getProjectFitExplanation,
  getRecommendedOpportunities,
  getRecommendedProjects,
} from '../utils/recommendations';

interface DashboardViewProps {
  state: PersistedAppState;
  onNavigate: (tab: NavTab, focusId?: string) => void;
  onToggleMilestone: (id: string) => void;
  onToggleSaveOpportunity: (id: string) => void;
  onToggleSaveProject: (id: string) => void;
  onEditProfile: () => void;
}

export function DashboardView({
  state,
  onNavigate,
  onToggleMilestone,
  onToggleSaveOpportunity,
  onToggleSaveProject,
  onEditProfile,
}: DashboardViewProps) {
  const { profile, roadmap, savedOpportunityIds, savedProjectIds, completedChecklistByProject } =
    state;
  const stageMeta = STAGE_META[profile.stage];
  const chosenPath =
    CAREER_PATHS.find((p) => p.id === profile.chosenPathId) || CAREER_PATHS[0];

  const nextBestStep = computeNextBestStep(
    profile,
    roadmap,
    completedChecklistByProject
  );

  const completedCount = roadmap.filter((m) => m.completed).length;
  const totalCount = roadmap.length;
  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Weekly manageable action plan: pick up to 3 active or recently done milestones
  const incompleteMilestones = roadmap.filter((m) => !m.completed);
  const completedMilestones = roadmap.filter((m) => m.completed);
  const weeklyActions = [
    ...incompleteMilestones.slice(0, 3),
    ...completedMilestones.slice(0, Math.max(0, 3 - incompleteMilestones.length)),
  ].slice(0, 3);

  const recOpportunities = getRecommendedOpportunities(profile);
  const topLearningResource: Opportunity | undefined =
    recOpportunities.find((o) => o.type === 'Course') || recOpportunities[0];
  const topActiveOpportunity: Opportunity | undefined =
    recOpportunities.find((o) => o.type !== 'Course') || recOpportunities[1];
  const topProject: ProjectSpec = getRecommendedProjects(profile)[0];

  const upcomingPriorityOpps = recOpportunities
    .filter((o) => o.isUpcomingPriority)
    .slice(0, 3);

  const greetingName = profile.firstName ? `, ${profile.firstName}` : '';

  const firstIncompleteMilestone = roadmap.find((m) => !m.completed);

  return (
    <div className="space-y-8">
      {/* Quiet personalized welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            {stageMeta.label} · {chosenPath.name} · {profile.weeklyHours} hrs/week
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
            Your clarity plan{greetingName}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('paths')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F766E] hover:text-[#0D9488] transition-colors whitespace-nowrap shrink-0"
        >
          <Compass className="w-4 h-4" />
          Compare other paths
        </button>
      </div>

      {/* DOMINANT FOCAL ANCHOR: My Next Best Step */}
      <section
        aria-labelledby="next-best-step-heading"
        className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
      >
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
              <span className="font-semibold text-[#0F766E]">My Next Best Step</span>
              <span aria-hidden="true">·</span>
              <span>Estimated effort: {nextBestStep.effortLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{stageMeta.shortLabel}</span>
            </div>

            <h2
              id="next-best-step-heading"
              className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight text-balance"
            >
              {nextBestStep.title}
            </h2>

            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              {nextBestStep.whyItMatters}
            </p>

            <div className="pt-2 border-t border-slate-100">
              <p className="text-xs text-slate-600 leading-relaxed">
                <span className="font-semibold text-slate-800">Why this fits you: </span>
                {nextBestStep.whyThisFitsYou}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate(nextBestStep.targetTab, nextBestStep.targetId)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {nextBestStep.ctaLabel}
              <ArrowRight className="w-4 h-4" />
            </button>

            {firstIncompleteMilestone && (
              <button
                type="button"
                onClick={() => onToggleMilestone(firstIncompleteMilestone.id)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0F766E]" />
                Mark current step done
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Main 2-column workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Weekly Action Plan & Tailored Recommendations */}
        <div className="lg:col-span-7 space-y-8">
          {/* Manageable Weekly Action Plan */}
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Manageable Weekly Action Plan
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Paced for {profile.weeklyHours} hrs/week · Check off tasks as you finish
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="text-xs font-semibold text-[#1B1F4B] hover:text-[#0F766E] transition-colors whitespace-nowrap shrink-0"
              >
                Full roadmap
              </button>
            </div>

            {weeklyActions.length === 0 ? (
              <div className="py-6 text-center space-y-2">
                <p className="text-sm text-slate-600">
                  No roadmap milestones yet.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('roadmap')}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#1B1F4B] rounded-md"
                >
                  Create your first milestone
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {weeklyActions.map((item) => (
                  <li key={item.id} className="py-3.5 flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleMilestone(item.id)}
                      aria-label={
                        item.completed
                          ? `Mark "${item.title}" as incomplete`
                          : `Mark "${item.title}" as complete`
                      }
                      className="mt-0.5 text-slate-400 hover:text-[#0D9488] transition-colors shrink-0"
                    >
                      {item.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-[#0D9488]" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-slate-500 tabular-nums">
                        {item.chainStep} · {item.effortLabel} · {item.phase}
                      </div>
                      <p
                        className={`text-sm font-medium mt-0.5 ${
                          item.completed
                            ? 'line-through text-slate-400'
                            : 'text-slate-900'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                        {item.outcome}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Recommended Resource, Project & Opportunity */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Recommended for Your Stage
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  One learning resource, one proof-building project, and one next opportunity · Demo data
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {/* 1. Learning Resource */}
              {topLearningResource && (
                <div className="pb-5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500">
                      Learning Resource · {topLearningResource.cost} · {topLearningResource.mode} · Demo data
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleSaveOpportunity(topLearningResource.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-[#0F766E]"
                    >
                      <Bookmark
                        className={`w-3.5 h-3.5 ${
                          savedOpportunityIds.includes(topLearningResource.id)
                            ? 'fill-[#0D9488] text-[#0D9488]'
                            : ''
                        }`}
                      />
                      {savedOpportunityIds.includes(topLearningResource.id) ? 'Saved' : 'Save'}
                    </button>
                  </div>
                  <h4 className="font-display text-base font-semibold text-slate-900">
                    {topLearningResource.title}
                  </h4>
                  <p className="text-sm text-slate-600">{topLearningResource.summary}</p>
                  <p className="text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">Why this fits you: </span>
                    {getOpportunityFitExplanation(topLearningResource, profile)}
                  </p>
                  <div className="pt-1 flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => onNavigate('opportunities', topLearningResource.id)}
                      className="text-xs font-semibold text-[#0F766E] hover:underline"
                    >
                      Inspect in Opportunities
                    </button>
                  </div>
                </div>
              )}

              {/* 2. Recommended Project */}
              {topProject && (
                <div className="py-5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500 tabular-nums">
                      Portfolio Project · {topProject.difficulty} · {topProject.estimatedHours} hrs
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleSaveProject(topProject.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-[#0F766E]"
                    >
                      <Bookmark
                        className={`w-3.5 h-3.5 ${
                          savedProjectIds.includes(topProject.id)
                            ? 'fill-[#0D9488] text-[#0D9488]'
                            : ''
                        }`}
                      />
                      {savedProjectIds.includes(topProject.id) ? 'Saved' : 'Save'}
                    </button>
                  </div>
                  <h4 className="font-display text-base font-semibold text-slate-900">
                    {topProject.title}
                  </h4>
                  <p className="text-sm text-slate-600">{topProject.problemStatement}</p>
                  <p className="text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">Why this fits you: </span>
                    {getProjectFitExplanation(topProject, profile)}
                  </p>
                  <div className="pt-1 flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => onNavigate('roadmap', topProject.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] hover:underline"
                    >
                      <FolderKanban className="w-3.5 h-3.5" />
                      Open checklist ({(completedChecklistByProject[topProject.id] || []).length}/
                      {topProject.checklist.length} done)
                    </button>
                  </div>
                </div>
              )}

              {/* 3. Recommended Opportunity */}
              {topActiveOpportunity && (
                <div className="pt-5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500">
                      {topActiveOpportunity.type} · {topActiveOpportunity.cost} ·{' '}
                      {topActiveOpportunity.location} · Demo data
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleSaveOpportunity(topActiveOpportunity.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-[#0F766E]"
                    >
                      <Bookmark
                        className={`w-3.5 h-3.5 ${
                          savedOpportunityIds.includes(topActiveOpportunity.id)
                            ? 'fill-[#0D9488] text-[#0D9488]'
                            : ''
                        }`}
                      />
                      {savedOpportunityIds.includes(topActiveOpportunity.id) ? 'Saved' : 'Save'}
                    </button>
                  </div>
                  <h4 className="font-display text-base font-semibold text-slate-900">
                    {topActiveOpportunity.title}
                  </h4>
                  <p className="text-sm text-slate-600">{topActiveOpportunity.summary}</p>
                  <p className="text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">Why this fits you: </span>
                    {getOpportunityFitExplanation(topActiveOpportunity, profile)}
                  </p>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => onNavigate('opportunities', topActiveOpportunity.id)}
                      className="text-xs font-semibold text-[#0F766E] hover:underline"
                    >
                      View eligibility & link
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Column: Goal & Progress + Saved & Upcoming Cycles */}
        <div className="lg:col-span-5 space-y-6">
          {/* Current Goal & Progress */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs text-slate-500">Current Direction & Goal</span>
                <h3 className="font-display text-lg font-semibold text-slate-900 mt-0.5">
                  {chosenPath.name}
                </h3>
              </div>
              <Target className="w-5 h-5 text-[#1B1F4B] shrink-0 mt-1" />
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">{profile.goal}</p>

            {/* Progress bar */}
            <div className="pt-2 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
                <span>Roadmap progress</span>
                <span className="font-semibold text-slate-900">
                  {completedCount} of {totalCount} milestones ({progressPercent}%)
                </span>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0D9488] transition-all duration-200"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1">
              <div>
                <span className="font-medium text-slate-800">Interests: </span>
                {profile.interests.map(getInterestLabel).join(' · ')}
              </div>
              <div>
                <span className="font-medium text-slate-800">Learning format: </span>
                {profile.learningFormat} · Budget: {profile.budget}
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-[#1B1F4B] hover:bg-[#272D6B] rounded-md transition-colors"
              >
                Manage Roadmap
              </button>
              <button
                type="button"
                onClick={onEditProfile}
                className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors"
              >
                Edit Preferences
              </button>
            </div>
          </section>

          {/* Saved Summary & Upcoming Cycles */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Saved Items & Upcoming Cycles
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Demo data · Verify live deadlines before applying
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('saved')}
                className="text-xs font-semibold text-[#0F766E] hover:underline whitespace-nowrap shrink-0 tabular-nums"
              >
                Saved ({savedOpportunityIds.length + savedProjectIds.length})
              </button>
            </div>

            <div className="space-y-3">
              {upcomingPriorityOpps.map((opp) => (
                <div
                  key={opp.id}
                  className="pb-3 border-b border-slate-100 last:border-b-0 last:pb-0 space-y-1"
                >
                  <div className="text-xs text-slate-500">
                    {opp.type} · {opp.cycleLabel}
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('opportunities', opp.id)}
                      className="text-left text-sm font-medium text-slate-900 hover:text-[#0F766E] transition-colors"
                    >
                      {opp.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSaveOpportunity(opp.id)}
                      aria-label={
                        savedOpportunityIds.includes(opp.id)
                          ? `Remove ${opp.title} from saved`
                          : `Save ${opp.title}`
                      }
                      className="text-slate-400 hover:text-[#0D9488] shrink-0 mt-0.5"
                    >
                      <Bookmark
                        className={`w-4 h-4 ${
                          savedOpportunityIds.includes(opp.id)
                            ? 'fill-[#0D9488] text-[#0D9488]'
                            : ''
                        }`}
                      />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('opportunities')}
              className="w-full py-2 text-xs font-semibold text-[#1B1F4B] bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors"
            >
              Browse All Opportunities
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
