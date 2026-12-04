import { useEffect, useState } from 'react';
import { CAREER_PATHS, generateRoadmapForProfile } from './data/careerData';
import { DashboardView } from './components/DashboardView';
import { ExplorePathsView } from './components/ExplorePathsView';
import { Navbar } from './components/Navbar';
import { OnboardingFlow } from './components/OnboardingFlow';
import { OpportunitiesView } from './components/OpportunitiesView';
import { RoadmapView } from './components/RoadmapView';
import { SavedView } from './components/SavedView';
import {
  EducationStage,
  NavTab,
  PersistedAppState,
  RoadmapMilestone,
  StudentProfile,
} from './types';
import {
  buildStateForProfile,
  clearPersistedState,
  createEmptyOnboardingProfile,
  createSampleProfile,
  loadPersistedState,
  savePersistedState,
} from './utils/storage';

export default function App() {
  const [appState, setAppState] = useState<PersistedAppState | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [focusedId, setFocusedId] = useState<string | undefined>(undefined);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const { state, storageError } = loadPersistedState();
    if (storageError) setStorageWarning(storageError);
    if (state) {
      setAppState(state);
    }
  }, []);

  useEffect(() => {
    if (appState) {
      const err = savePersistedState(appState);
      if (err) setStorageWarning(err);
    }
  }, [appState]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const handleNavigate = (tab: NavTab, targetId?: string) => {
    setActiveTab(tab);
    setFocusedId(targetId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteOnboarding = (newProfile: StudentProfile) => {
    setAppState((prev) => {
      const pathChanged = prev?.profile.chosenPathId !== newProfile.chosenPathId;
      const stageChanged = prev?.profile.stage !== newProfile.stage;

      if (!prev || pathChanged || stageChanged) {
        const fresh = buildStateForProfile(newProfile);
        return {
          ...fresh,
          savedOpportunityIds: prev?.savedOpportunityIds || fresh.savedOpportunityIds,
          savedPathIds: Array.from(
            new Set([...(prev?.savedPathIds || []), newProfile.chosenPathId])
          ),
          savedProjectIds: prev?.savedProjectIds || [],
          completedChecklistByProject: prev?.completedChecklistByProject || {},
        };
      }
      return {
        ...prev,
        profile: newProfile,
      };
    });
    setIsEditingProfile(false);
    setActiveTab('dashboard');
    showToast('Your personalized NextStep plan is ready.');
  };

  const handleLoadSample = (stage: EducationStage) => {
    const sample = createSampleProfile(stage);
    const nextState = buildStateForProfile(sample);
    setAppState(nextState);
    setIsEditingProfile(false);
    setActiveTab('dashboard');
    showToast(`Loaded ${sample.firstName}'s sample ${stage.toUpperCase()} workspace.`);
  };

  const handleToggleMilestone = (id: string) => {
    setAppState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        roadmap: prev.roadmap.map((m) =>
          m.id === id ? { ...m, completed: !m.completed } : m
        ),
      };
    });
  };

  const handleUpdateMilestone = (id: string, patch: Partial<RoadmapMilestone>) => {
    setAppState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        roadmap: prev.roadmap.map((m) => (m.id === id ? { ...m, ...patch } : m)),
      };
    });
  };

  const handleDeleteMilestone = (id: string) => {
    setAppState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        roadmap: prev.roadmap.filter((m) => m.id !== id),
      };
    });
  };

  const handleAddMilestone = (milestone: RoadmapMilestone) => {
    setAppState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        roadmap: [...prev.roadmap, milestone],
      };
    });
    showToast('Added custom milestone to your roadmap.');
  };

  const handleChangeGoalAndRegenerate = (pathId: string, goalText: string) => {
    setAppState((prev) => {
      if (!prev) return prev;
      const path = CAREER_PATHS.find((p) => p.id === pathId) || CAREER_PATHS[0];
      const resolvedGoal = goalText || path.defaultGoals[prev.profile.stage];
      const nextRoadmap = generateRoadmapForProfile(
        prev.profile.stage,
        path.id,
        resolvedGoal
      );
      return {
        ...prev,
        profile: {
          ...prev.profile,
          chosenPathId: path.id,
          goal: resolvedGoal,
          updatedAt: new Date().toISOString(),
        },
        roadmap: nextRoadmap,
      };
    });
    showToast('Updated direction and regenerated your roadmap.');
  };

  const handleChooseDirectionFromPaths = (pathId: string) => {
    setAppState((prev) => {
      if (!prev) return prev;
      const path = CAREER_PATHS.find((p) => p.id === pathId);
      if (!path) return prev;
      const newGoal = path.defaultGoals[prev.profile.stage];
      const nextRoadmap = generateRoadmapForProfile(
        prev.profile.stage,
        path.id,
        newGoal
      );
      return {
        ...prev,
        profile: {
          ...prev.profile,
          chosenPathId: path.id,
          goal: newGoal,
          updatedAt: new Date().toISOString(),
        },
        roadmap: nextRoadmap,
      };
    });
    showToast('Direction updated! Your roadmap has been tailored to this path.');
  };

  const toggleIdInList = (list: string[], id: string) =>
    list.includes(id) ? list.filter((item) => item !== id) : [...list, id];

  const handleToggleSaveOpportunity = (id: string) => {
    setAppState((prev) =>
      prev
        ? {
            ...prev,
            savedOpportunityIds: toggleIdInList(prev.savedOpportunityIds, id),
          }
        : prev
    );
  };

  const handleToggleSavePath = (id: string) => {
    setAppState((prev) =>
      prev
        ? {
            ...prev,
            savedPathIds: toggleIdInList(prev.savedPathIds, id),
          }
        : prev
    );
  };

  const handleToggleSaveProject = (id: string) => {
    setAppState((prev) =>
      prev
        ? {
            ...prev,
            savedProjectIds: toggleIdInList(prev.savedProjectIds, id),
          }
        : prev
    );
  };

  const handleToggleChecklistItem = (projectId: string, itemId: string) => {
    setAppState((prev) => {
      if (!prev) return prev;
      const current = prev.completedChecklistByProject[projectId] || [];
      const updated = toggleIdInList(current, itemId);
      return {
        ...prev,
        completedChecklistByProject: {
          ...prev.completedChecklistByProject,
          [projectId]: updated,
        },
      };
    });
  };

  const handleResetAllData = () => {
    clearPersistedState();
    setAppState(null);
    setIsEditingProfile(false);
    setActiveTab('dashboard');
  };

  // Show onboarding when no profile exists or when editing profile
  if (!appState || !appState.profile.onboardingCompleted || isEditingProfile) {
    return (
      <OnboardingFlow
        initialProfile={appState?.profile || createEmptyOnboardingProfile()}
        isEditingExisting={Boolean(appState && isEditingProfile)}
        onComplete={handleCompleteOnboarding}
        onCancelEdit={() => setIsEditingProfile(false)}
        onLoadSample={handleLoadSample}
      />
    );
  }

  const savedCount =
    appState.savedOpportunityIds.length +
    appState.savedPathIds.length +
    appState.savedProjectIds.length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#111827]">
      <Navbar
        activeTab={activeTab}
        onSelectTab={(tab) => handleNavigate(tab)}
        onEditProfile={() => setIsEditingProfile(true)}
        savedCount={savedCount}
      />

      {/* Storage fallback banner if needed */}
      {storageWarning && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-900 text-center">
          {storageWarning}
        </div>
      )}

      {/* Subtle status confirmation toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-[#1B1F4B] text-white text-xs font-medium px-4 py-2.5 rounded-lg shadow-md border border-indigo-800"
        >
          {toastMessage}
        </div>
      )}

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-8">
        {activeTab === 'dashboard' && (
          <DashboardView
            state={appState}
            onNavigate={handleNavigate}
            onToggleMilestone={handleToggleMilestone}
            onToggleSaveOpportunity={handleToggleSaveOpportunity}
            onToggleSaveProject={handleToggleSaveProject}
            onEditProfile={() => setIsEditingProfile(true)}
          />
        )}

        {activeTab === 'paths' && (
          <ExplorePathsView
            profile={appState.profile}
            savedPathIds={appState.savedPathIds}
            onChooseDirection={handleChooseDirectionFromPaths}
            onToggleSavePath={handleToggleSavePath}
          />
        )}

        {activeTab === 'roadmap' && (
          <RoadmapView
            state={appState}
            focusedId={focusedId}
            onToggleMilestone={handleToggleMilestone}
            onUpdateMilestone={handleUpdateMilestone}
            onDeleteMilestone={handleDeleteMilestone}
            onAddMilestone={handleAddMilestone}
            onChangeGoalAndRegenerate={handleChangeGoalAndRegenerate}
            onToggleChecklistItem={handleToggleChecklistItem}
            onToggleSaveProject={handleToggleSaveProject}
            onNavigate={handleNavigate}
          />
        )}

        {activeTab === 'opportunities' && (
          <OpportunitiesView
            profile={appState.profile}
            savedOpportunityIds={appState.savedOpportunityIds}
            focusedId={focusedId}
            onToggleSaveOpportunity={handleToggleSaveOpportunity}
          />
        )}

        {activeTab === 'saved' && (
          <SavedView
            state={appState}
            onNavigate={handleNavigate}
            onToggleSaveOpportunity={handleToggleSaveOpportunity}
            onToggleSavePath={handleToggleSavePath}
            onToggleSaveProject={handleToggleSaveProject}
            onResetAllData={handleResetAllData}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            NextStep — Student-first career clarity · Preferences saved locally in your browser
          </span>
          <span>
            Demo data included for planning · Verify live deadlines on official portals
          </span>
        </div>
      </footer>
    </div>
  );
}
