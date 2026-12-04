import { CAREER_PATHS, generateRoadmapForProfile } from '../data/careerData';
import { EducationStage, PersistedAppState, StudentProfile } from '../types';

const STORAGE_KEY = 'nextstep_career_workspace_v1';

export function createSampleProfile(stage: EducationStage): StudentProfile {
  if (stage === 'class10') {
    const path = CAREER_PATHS.find((p) => p.id === 'vocational-trades')!;
    return {
      firstName: 'Aarav',
      stage: 'class10',
      interests: ['craft', 'building'],
      questionnaireAnswers: { q1: 'building', q2: 'craft', q3: 'craft' },
      existingSkills: ['Fixing gadgets or tools', 'Everyday math & puzzles'],
      chosenPathId: path.id,
      goal: path.defaultGoals.class10,
      weeklyHours: '2-4',
      budget: 'free',
      learningFormat: 'hands-on',
      onboardingCompleted: true,
      updatedAt: new Date().toISOString(),
    };
  }

  if (stage === 'class12') {
    const path = CAREER_PATHS.find((p) => p.id === 'data-analytics')!;
    return {
      firstName: 'Meera',
      stage: 'class12',
      interests: ['data', 'business'],
      questionnaireAnswers: { q1: 'data', q2: 'business', q3: 'data' },
      existingSkills: ['Accounting & spreadsheets'],
      chosenPathId: path.id,
      goal: path.defaultGoals.class12,
      weeklyHours: '5-8',
      budget: 'free',
      learningFormat: 'structured',
      onboardingCompleted: true,
      updatedAt: new Date().toISOString(),
    };
  }

  if (stage === 'graduating') {
    const path = CAREER_PATHS.find((p) => p.id === 'design-media')!;
    return {
      firstName: 'Rohan',
      stage: 'graduating',
      interests: ['design', 'people'],
      questionnaireAnswers: { q1: 'design', q2: 'people', q3: 'design' },
      existingSkills: ['Product design & user testing'],
      chosenPathId: path.id,
      goal: path.defaultGoals.graduating,
      weeklyHours: '9-12',
      budget: 'low-cost',
      learningFormat: 'hands-on',
      onboardingCompleted: true,
      updatedAt: new Date().toISOString(),
    };
  }

  // Default college sample
  const path = CAREER_PATHS.find((p) => p.id === 'software-product')!;
  return {
    firstName: 'Ananya',
    stage: 'college',
    interests: ['building', 'design'],
    questionnaireAnswers: { q1: 'building', q2: 'building', q3: 'design' },
    existingSkills: ['JavaScript / React'],
    chosenPathId: path.id,
    goal: path.defaultGoals.college,
    weeklyHours: '5-8',
    budget: 'free',
    learningFormat: 'hands-on',
    onboardingCompleted: true,
    updatedAt: new Date().toISOString(),
  };
}

export function createEmptyOnboardingProfile(): StudentProfile {
  return {
    firstName: '',
    stage: 'college',
    interests: ['building'],
    questionnaireAnswers: {},
    existingSkills: [],
    chosenPathId: 'software-product',
    goal: '',
    weeklyHours: '5-8',
    budget: 'free',
    learningFormat: 'hands-on',
    onboardingCompleted: false,
    updatedAt: new Date().toISOString(),
  };
}

export function buildStateForProfile(profile: StudentProfile): PersistedAppState {
  const roadmap = generateRoadmapForProfile(
    profile.stage,
    profile.chosenPathId,
    profile.goal
  );
  const initialWeekly = roadmap.slice(0, 3).map((m) => m.id);
  return {
    profile,
    roadmap,
    savedOpportunityIds:
      profile.stage === 'class10'
        ? ['opp-nsp-scholarship', 'opp-khan-careers']
        : ['opp-freecodecamp', 'opp-mlh-hackathon'],
    savedPathIds: [profile.chosenPathId],
    savedProjectIds: [],
    completedChecklistByProject: {},
    weeklyTaskIds: initialWeekly,
  };
}

export function loadPersistedState(): {
  state: PersistedAppState | null;
  storageError: string | null;
} {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { state: null, storageError: null };
    }
    const parsed = JSON.parse(raw) as PersistedAppState;
    if (!parsed || !parsed.profile || !Array.isArray(parsed.roadmap)) {
      return { state: null, storageError: null };
    }
    return { state: parsed, storageError: null };
  } catch {
    return {
      state: null,
      storageError:
        'Browser storage is restricted in this session. Your progress will work in-memory during this visit.',
    };
  }
}

export function savePersistedState(state: PersistedAppState): string | null {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return null;
  } catch {
    return 'Could not save changes to browser local storage. Changes remain active in this tab.';
  }
}

export function clearPersistedState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Safe no-op
  }
}
