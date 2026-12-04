import {
  CAREER_PATHS,
  INTEREST_OPTIONS,
  OPPORTUNITIES,
  PROJECTS,
  STAGE_META,
} from '../data/careerData';
import {
  CareerPath,
  InterestId,
  NextBestStep,
  Opportunity,
  ProjectSpec,
  RoadmapMilestone,
  StudentProfile,
} from '../types';

export function getInterestLabel(id: InterestId): string {
  return INTEREST_OPTIONS.find((opt) => opt.id === id)?.label || id;
}

export function getSuggestedPathsForProfile(profile: StudentProfile): {
  path: CareerPath;
  matchedInterests: InterestId[];
  whyItFits: string;
}[] {
  const combinedInterests = new Set<InterestId>([
    ...profile.interests,
    ...Object.values(profile.questionnaireAnswers),
  ]);

  const scored = CAREER_PATHS.map((path) => {
    const matched = path.interestTags.filter((tag) => combinedInterests.has(tag));
    const score =
      matched.length * 3 +
      (path.id === profile.chosenPathId ? 2 : 0) +
      (profile.stage === 'class10' && path.category === 'Applied & Vocational' ? 0.5 : 0);

    const interestNames =
      matched.length > 0
        ? matched.map(getInterestLabel).join(' & ')
        : path.interestTags.map(getInterestLabel).join(' & ');

    const whyItFits =
      matched.length > 0
        ? `Matches your stated interest in ${interestNames} and fits ${STAGE_META[profile.stage].shortLabel} priorities.`
        : `Included as a balanced comparison option covering ${interestNames}.`;

    return { path, matchedInterests: matched, score, whyItFits };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .map(({ path, matchedInterests, whyItFits }) => ({
      path,
      matchedInterests,
      whyItFits,
    }));
}

export function getOpportunityFitExplanation(
  opp: Opportunity,
  profile: StudentProfile
): string {
  const reasons: string[] = [];
  const stageLabel = STAGE_META[profile.stage].shortLabel;

  if (opp.eligibleStages.includes(profile.stage)) {
    reasons.push(`open to ${stageLabel} students`);
  }
  if (opp.pathIds.includes(profile.chosenPathId)) {
    const pathName =
      CAREER_PATHS.find((p) => p.id === profile.chosenPathId)?.name.split(',')[0] ||
      'your chosen path';
    reasons.push(`aligned with ${pathName}`);
  }
  if (profile.budget === 'free' && opp.cost === 'Free') {
    reasons.push('zero-cost access matching your free-only preference');
  } else if (opp.cost === 'Stipend / Funded') {
    reasons.push('funded or stipend-supported');
  }
  if (opp.formats.includes(profile.learningFormat)) {
    const formatNames: Record<string, string> = {
      'hands-on': 'hands-on format',
      structured: 'structured lessons',
      reading: 'reading & guide format',
      mentored: 'cohort/mentored format',
    };
    reasons.push(`uses your preferred ${formatNames[profile.learningFormat]}`);
  }

  if (reasons.length === 0) {
    return `Relevant exploratory ${opp.type.toLowerCase()} in ${opp.topic}.`;
  }
  const joined = reasons.slice(0, 3).join(', ');
  return `Fits you because it is ${joined}.`;
}

export function getProjectFitExplanation(
  project: ProjectSpec,
  profile: StudentProfile
): string {
  const pathName =
    CAREER_PATHS.find((p) => p.id === profile.chosenPathId)?.name.split(',')[0] ||
    'your chosen direction';
  const stageMatch = project.stages.includes(profile.stage);
  const pathMatch = project.pathIds.includes(profile.chosenPathId);

  if (pathMatch && stageMatch) {
    return `Fits you because it builds ${project.skillsDemonstrated[0]} for ${pathName} at the ${STAGE_META[profile.stage].shortLabel} stage (${project.estimatedHours} hrs total).`;
  }
  if (stageMatch) {
    return `Recommended for ${STAGE_META[profile.stage].shortLabel} students to practice ${project.skillsDemonstrated[0]} in ~${project.estimatedHours} hrs.`;
  }
  return `Optional stretch build demonstrating ${project.skillsDemonstrated.slice(0, 2).join(' and ')}.`;
}

export function getRecommendedProjects(profile: StudentProfile): ProjectSpec[] {
  return [...PROJECTS].sort((a, b) => {
    const aScore =
      (a.pathIds.includes(profile.chosenPathId) ? 4 : 0) +
      (a.stages.includes(profile.stage) ? 3 : 0);
    const bScore =
      (b.pathIds.includes(profile.chosenPathId) ? 4 : 0) +
      (b.stages.includes(profile.stage) ? 3 : 0);
    return bScore - aScore;
  });
}

export function getRecommendedOpportunities(profile: StudentProfile): Opportunity[] {
  return [...OPPORTUNITIES].sort((a, b) => {
    const score = (opp: Opportunity) => {
      let s = 0;
      if (opp.eligibleStages.includes(profile.stage)) s += 4;
      if (opp.pathIds.includes(profile.chosenPathId)) s += 3;
      if (profile.budget === 'free' && opp.cost === 'Free') s += 2;
      if (opp.cost === 'Stipend / Funded') s += 1.5;
      if (opp.formats.includes(profile.learningFormat)) s += 1.5;
      return s;
    };
    return score(b) - score(a);
  });
}

export function computeNextBestStep(
  profile: StudentProfile,
  roadmap: RoadmapMilestone[],
  completedChecklistByProject: Record<string, string[]>
): NextBestStep {
  const chosenPath =
    CAREER_PATHS.find((p) => p.id === profile.chosenPathId) || CAREER_PATHS[0];
  const stageLabel = STAGE_META[profile.stage].shortLabel;
  const interestsList =
    profile.interests.length > 0
      ? profile.interests.map(getInterestLabel).slice(0, 2).join(' & ')
      : 'your stated preferences';

  const nextMilestone = roadmap.find((m) => !m.completed);

  if (nextMilestone) {
    // Check if it links directly to a project that has unfinished checklist steps
    if (nextMilestone.linkedProjectId) {
      const proj = PROJECTS.find((p) => p.id === nextMilestone.linkedProjectId);
      const doneCount = proj
        ? (completedChecklistByProject[proj.id] || []).length
        : 0;
      if (proj) {
        return {
          title: nextMilestone.title,
          actionType: 'project',
          effortLabel: nextMilestone.effortLabel,
          whyItMatters: `${nextMilestone.outcome} (${doneCount}/${proj.checklist.length} checklist steps done).`,
          whyThisFitsYou: `Selected because you are at the ${stageLabel} stage, focusing on ${chosenPath.name}, with ${profile.weeklyHours} hrs/week available.`,
          ctaLabel: 'Open Project Checklist',
          targetTab: 'roadmap',
          targetId: proj.id,
        };
      }
    }

    if (nextMilestone.linkedOpportunityId) {
      const opp = OPPORTUNITIES.find((o) => o.id === nextMilestone.linkedOpportunityId);
      if (opp) {
        return {
          title: nextMilestone.title,
          actionType: 'opportunity',
          effortLabel: nextMilestone.effortLabel,
          whyItMatters: nextMilestone.outcome,
          whyThisFitsYou: `Aligned with ${chosenPath.name}, your ${interestsList} focus, and your ${profile.budget === 'free' ? 'free-resource' : profile.budget} preference.`,
          ctaLabel: 'View Opportunity & Roadmap',
          targetTab: 'opportunities',
          targetId: opp.id,
        };
      }
    }

    return {
      title: nextMilestone.title,
      actionType: 'roadmap',
      effortLabel: nextMilestone.effortLabel,
      whyItMatters: nextMilestone.outcome,
      whyThisFitsYou: `First active milestone in your ${stageLabel} plan for ${chosenPath.name}, sized to fit ${profile.weeklyHours} hrs/week.`,
      ctaLabel: 'Work on This Step',
      targetTab: 'roadmap',
      targetId: nextMilestone.id,
    };
  }

  // If all milestones are done, direct to an opportunity or path comparison
  const topOpp = getRecommendedOpportunities(profile)[0];
  return {
    title: `Review next opportunity: ${topOpp.title}`,
    actionType: 'opportunity',
    effortLabel: topOpp.effortOrDuration,
    whyItMatters:
      'You completed every milestone on your current roadmap! Put your proof to work by checking this stage-matched opportunity.',
    whyThisFitsYou: `Matched to ${stageLabel} eligibility and your ${chosenPath.name} direction.`,
    ctaLabel: 'Explore Opportunities',
    targetTab: 'opportunities',
    targetId: topOpp.id,
  };
}
