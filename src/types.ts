export type EducationStage = 'class10' | 'class12' | 'college' | 'graduating';

export type InterestId =
  | 'building'
  | 'data'
  | 'design'
  | 'people'
  | 'business'
  | 'craft';

export type WeeklyAvailability = '2-4' | '5-8' | '9-12' | '12+';

export type BudgetPreference = 'free' | 'low-cost' | 'flexible';

export type LearningFormat = 'hands-on' | 'structured' | 'reading' | 'mentored';

export type NavTab = 'dashboard' | 'paths' | 'roadmap' | 'opportunities' | 'saved';

export type OpportunityType =
  | 'Course'
  | 'Hackathon'
  | 'Scholarship'
  | 'Internship'
  | 'Entry-Level Job';

export type CostCategory = 'Free' | 'Low-cost' | 'Stipend / Funded';

export type ModeCategory = 'Online' | 'In-person' | 'Hybrid';

export type LocationCategory = 'Remote / Anywhere' | 'Regional / Campus' | 'National';

export type RoadmapChainStep =
  | 'Skill'
  | 'Resource'
  | 'Practice'
  | 'Project'
  | 'Opportunity';

export interface StudentProfile {
  firstName: string;
  stage: EducationStage;
  interests: InterestId[];
  questionnaireAnswers: Record<string, InterestId>;
  existingSkills: string[];
  chosenPathId: string;
  goal: string;
  weeklyHours: WeeklyAvailability;
  budget: BudgetPreference;
  learningFormat: LearningFormat;
  onboardingCompleted: boolean;
  updatedAt: string;
}

export interface CareerPath {
  id: string;
  name: string;
  category: 'Academic & Technical' | 'Applied & Vocational' | 'Business & Humanities';
  shortSummary: string;
  interestTags: InterestId[];
  typicalSubjects: string[];
  prerequisites: Record<EducationStage, string>;
  exampleCareers: string[];
  learningCommitment: string;
  alternativeRoutes: string[];
  stageGuidance: Record<EducationStage, string>;
  recommendedSkills: string[];
  defaultGoals: Record<EducationStage, string>;
}

export interface RoadmapMilestone {
  id: string;
  phase: string;
  chainStep: RoadmapChainStep;
  title: string;
  outcome: string;
  effortMinutes: number;
  effortLabel: string;
  completed: boolean;
  notes: string;
  linkedProjectId?: string;
  linkedOpportunityId?: string;
  isCustom?: boolean;
}

export interface ProjectChecklistItem {
  id: string;
  label: string;
}

export interface ProjectSpec {
  id: string;
  title: string;
  pathIds: string[];
  stages: EducationStage[];
  difficulty: 'Starter' | 'Intermediate' | 'Applied';
  estimatedHours: number;
  problemStatement: string;
  prerequisites: string[];
  deliverables: string[];
  skillsDemonstrated: string[];
  checklist: ProjectChecklistItem[];
  connectedOpportunityIds: string[];
  connectedOpportunitySummary: string;
}

export interface Opportunity {
  id: string;
  title: string;
  provider: string;
  type: OpportunityType;
  eligibleStages: EducationStage[];
  topic: string;
  pathIds: string[];
  cost: CostCategory;
  mode: ModeCategory;
  location: LocationCategory;
  cycleLabel: string;
  isUpcomingPriority: boolean;
  summary: string;
  effortOrDuration: string;
  sourceUrl: string;
  formats: LearningFormat[];
}

export interface NextBestStep {
  title: string;
  actionType: 'roadmap' | 'project' | 'opportunity' | 'explore';
  effortLabel: string;
  whyItMatters: string;
  whyThisFitsYou: string;
  ctaLabel: string;
  targetTab: NavTab;
  targetId?: string;
}

export interface PersistedAppState {
  profile: StudentProfile;
  roadmap: RoadmapMilestone[];
  savedOpportunityIds: string[];
  savedPathIds: string[];
  savedProjectIds: string[];
  completedChecklistByProject: Record<string, string[]>;
  weeklyTaskIds: string[];
}
