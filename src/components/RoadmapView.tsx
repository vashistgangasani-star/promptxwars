import { useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Circle,
  Edit3,
  Plus,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { CAREER_PATHS, STAGE_META } from '../data/careerData';
import {
  NavTab,
  PersistedAppState,
  RoadmapChainStep,
  RoadmapMilestone,
} from '../types';
import {
  getProjectFitExplanation,
  getRecommendedProjects,
} from '../utils/recommendations';

interface RoadmapViewProps {
  state: PersistedAppState;
  focusedId?: string;
  onToggleMilestone: (id: string) => void;
  onUpdateMilestone: (id: string, patch: Partial<RoadmapMilestone>) => void;
  onDeleteMilestone: (id: string) => void;
  onAddMilestone: (milestone: RoadmapMilestone) => void;
  onChangeGoalAndRegenerate: (pathId: string, goal: string) => void;
  onToggleChecklistItem: (projectId: string, itemId: string) => void;
  onToggleSaveProject: (projectId: string) => void;
  onNavigate: (tab: NavTab, focusId?: string) => void;
}

const CHAIN_STEPS: RoadmapChainStep[] = [
  'Skill',
  'Resource',
  'Practice',
  'Project',
  'Opportunity',
];

export function RoadmapView({
  state,
  focusedId,
  onToggleMilestone,
  onUpdateMilestone,
  onDeleteMilestone,
  onAddMilestone,
  onChangeGoalAndRegenerate,
  onToggleChecklistItem,
  onToggleSaveProject,
  onNavigate,
}: RoadmapViewProps) {
  const { profile, roadmap, completedChecklistByProject, savedProjectIds } = state;
  const stageMeta = STAGE_META[profile.stage];
  const currentPath =
    CAREER_PATHS.find((p) => p.id === profile.chosenPathId) || CAREER_PATHS[0];

  const [showGoalEditor, setShowGoalEditor] = useState(false);
  const [draftPathId, setDraftPathId] = useState(profile.chosenPathId);
  const [draftGoal, setDraftGoal] = useState(profile.goal);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editEffort, setEditEffort] = useState('');

  const [showAddForm, setShowAddForm] = useState(false);
  const phases = Array.from(new Set(roadmap.map((m) => m.phase)));
  const defaultPhase =
    phases[0] ||
    (profile.stage === 'college' || profile.stage === 'graduating'
      ? 'Days 1–30 · Foundation'
      : 'Weeks 1–2 · Explore');

  const [newPhase, setNewPhase] = useState(defaultPhase);
  const [newChainStep, setNewChainStep] = useState<RoadmapChainStep>('Skill');
  const [newTitle, setNewTitle] = useState('');
  const [newOutcome, setNewOutcome] = useState('');
  const [newEffort, setNewEffort] = useState('2 hrs');

  const recommendedProjects = getRecommendedProjects(profile);
  const completedCount = roadmap.filter((m) => m.completed).length;

  const startEdit = (m: RoadmapMilestone) => {
    setEditingId(m.id);
    setEditTitle(m.title);
    setEditNotes(m.notes);
    setEditEffort(m.effortLabel);
  };

  const saveEdit = (id: string) => {
    if (editTitle.trim()) {
      onUpdateMilestone(id, {
        title: editTitle.trim(),
        notes: editNotes.trim(),
        effortLabel: editEffort.trim() || '1 hr',
      });
    }
    setEditingId(null);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddMilestone({
      id: `rm-custom-${Date.now()}`,
      phase: newPhase || defaultPhase,
      chainStep: newChainStep,
      title: newTitle.trim(),
      outcome: newOutcome.trim() || 'Clear personal milestone toward your goal.',
      effortMinutes: 120,
      effortLabel: newEffort.trim() || '2 hrs',
      completed: false,
      notes: '',
      isCustom: true,
    });
    setNewTitle('');
    setNewOutcome('');
    setShowAddForm(false);
  };

  const handleRegenerateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onChangeGoalAndRegenerate(draftPathId, draftGoal.trim());
    setShowGoalEditor(false);
  };

  return (
    <div className="space-y-10">
      {/* Header & Goal Control */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500 tabular-nums">
            {stageMeta.label} · {currentPath.name} · {completedCount} of {roadmap.length} milestones done
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
            {profile.stage === 'college' || profile.stage === 'graduating'
              ? 'Your 30 / 60 / 90-Day Actionable Roadmap'
              : 'Your Stage-by-Stage Exploration Roadmap'}
          </h1>
          <p className="mt-2 text-sm text-slate-600 max-w-2xl">
            Every step connects <span className="font-medium text-slate-800">Skill → Learning resource → Practice task → Portfolio project → Relevant opportunity</span>. Edit, add, or regenerate anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setDraftPathId(profile.chosenPathId);
              setDraftGoal(profile.goal);
              setShowGoalEditor((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Change Goal & Regenerate
          </button>

          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Milestone
          </button>
        </div>
      </div>

      {/* Change Goal & Regenerate Panel */}
      {showGoalEditor && (
        <form
          onSubmit={handleRegenerateSubmit}
          className="bg-white border border-[#0D9488] rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Change Direction or Goal & Regenerate Plan
            </h2>
            <button
              type="button"
              onClick={() => setShowGoalEditor(false)}
              className="text-xs text-slate-500 hover:text-slate-900"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="regen-path"
                className="block text-xs font-semibold text-slate-800 mb-1"
              >
                Career direction
              </label>
              <select
                id="regen-path"
                value={draftPathId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setDraftPathId(nextId);
                  const found = CAREER_PATHS.find((p) => p.id === nextId);
                  if (found) setDraftGoal(found.defaultGoals[profile.stage]);
                }}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              >
                {CAREER_PATHS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="regen-goal"
                className="block text-xs font-semibold text-slate-800 mb-1"
              >
                Goal statement
              </label>
              <input
                id="regen-goal"
                type="text"
                value={draftGoal}
                onChange={(e) => setDraftGoal(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>
          </div>
          <div className="flex items-center justify-between gap-4 pt-1">
            <p className="text-xs text-slate-500">
              Regenerating replaces milestone tasks while preserving your saved bookmarks and project checklists.
            </p>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#1B1F4B] hover:bg-[#272D6B] rounded-md whitespace-nowrap shrink-0"
            >
              Regenerate Roadmap
            </button>
          </div>
        </form>
      )}

      {/* Add Custom Milestone Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="bg-white border border-slate-300 rounded-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Add a Custom Milestone
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-xs text-slate-500 hover:text-slate-900"
            >
              Cancel
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Phase
              </label>
              <input
                type="text"
                value={newPhase}
                onChange={(e) => setNewPhase(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Journey step
              </label>
              <select
                value={newChainStep}
                onChange={(e) => setNewChainStep(e.target.value as RoadmapChainStep)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
              >
                {CHAIN_STEPS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Estimated effort
              </label>
              <input
                type="text"
                value={newEffort}
                onChange={(e) => setNewEffort(e.target.value)}
                placeholder="e.g., 3 hrs"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Milestone action title
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Build a responsive personal reading list page"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Clear outcome
              </label>
              <input
                type="text"
                value={newOutcome}
                onChange={(e) => setNewOutcome(e.target.value)}
                placeholder="What will be true when you finish?"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-md"
            >
              Add to Roadmap
            </button>
          </div>
        </form>
      )}

      {/* Roadmap Phases List */}
      {roadmap.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
          <p className="text-sm text-slate-700">Your roadmap has no milestones yet.</p>
          <button
            type="button"
            onClick={() => onChangeGoalAndRegenerate(profile.chosenPathId, profile.goal)}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#1B1F4B] rounded-md"
          >
            Generate Stage-Appropriate Plan
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {phases.map((phase) => {
            const phaseItems = roadmap.filter((m) => m.phase === phase);
            const phaseDone = phaseItems.filter((m) => m.completed).length;

            return (
              <section
                key={phase}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
              >
                <div className="px-6 py-4 bg-slate-50/70 border-b border-slate-200 flex items-center justify-between gap-3">
                  <h2 className="font-display text-base font-bold text-slate-900">
                    {phase}
                  </h2>
                  <span className="text-xs text-slate-600 tabular-nums">
                    {phaseDone} / {phaseItems.length} completed
                  </span>
                </div>

                <ul className="divide-y divide-slate-200">
                  {phaseItems.map((m) => {
                    const isEditing = editingId === m.id;
                    const isFocused = focusedId === m.id;
                    return (
                      <li
                        key={m.id}
                        className={`p-5 sm:px-6 transition-colors ${
                          isFocused ? 'bg-[#F0FDFA]/60' : ''
                        }`}
                      >
                        {isEditing ? (
                          <div className="space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <input
                                type="text"
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                                className="sm:col-span-2 px-3 py-1.5 text-sm border border-slate-300 rounded-md"
                              />
                              <input
                                type="text"
                                value={editEffort}
                                onChange={(e) => setEditEffort(e.target.value)}
                                className="px-3 py-1.5 text-sm border border-slate-300 rounded-md"
                              />
                            </div>
                            <input
                              type="text"
                              value={editNotes}
                              onChange={(e) => setEditNotes(e.target.value)}
                              placeholder="Personal notes..."
                              className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md"
                            />
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => saveEdit(m.id)}
                                className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0D9488] rounded-md"
                              >
                                Save changes
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-start gap-3.5">
                            <button
                              type="button"
                              onClick={() => onToggleMilestone(m.id)}
                              aria-label={
                                m.completed
                                  ? `Mark "${m.title}" incomplete`
                                  : `Mark "${m.title}" complete`
                              }
                              className="mt-0.5 text-slate-400 hover:text-[#0D9488] shrink-0"
                            >
                              {m.completed ? (
                                <CheckCircle2 className="w-5 h-5 text-[#0D9488]" />
                              ) : (
                                <Circle className="w-5 h-5" />
                              )}
                            </button>

                            <div className="flex-1 min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
                                <span className="font-semibold text-[#1B1F4B]">
                                  {m.chainStep}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>Effort: {m.effortLabel}</span>
                                <span aria-hidden="true">·</span>
                                <span>{m.completed ? 'Done' : 'Pending'}</span>
                              </div>

                              <h3
                                className={`text-sm sm:text-base font-semibold ${
                                  m.completed
                                    ? 'line-through text-slate-400'
                                    : 'text-slate-900'
                                }`}
                              >
                                {m.title}
                              </h3>

                              <p className="text-sm text-slate-600">{m.outcome}</p>

                              {m.notes && (
                                <p className="text-xs text-slate-500 pt-0.5">
                                  Note: {m.notes}
                                </p>
                              )}

                              <div className="pt-1.5 flex flex-wrap items-center gap-4">
                                {m.linkedOpportunityId && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onNavigate('opportunities', m.linkedOpportunityId)
                                    }
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline"
                                  >
                                    Open linked opportunity
                                    <ArrowRight className="w-3 h-3" />
                                  </button>
                                )}
                                {m.linkedProjectId && (
                                  <a
                                    href={`#project-${m.linkedProjectId}`}
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline"
                                  >
                                    Jump to project checklist
                                    <ArrowRight className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => startEdit(m)}
                                aria-label={`Edit "${m.title}"`}
                                className="p-2 text-slate-400 hover:text-slate-700 rounded-md hover:bg-slate-100"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteMilestone(m.id)}
                                aria-label={`Remove "${m.title}"`}
                                className="p-2 text-slate-400 hover:text-red-600 rounded-md hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      {/* PROJECT-TO-OPPORTUNITY BRIDGE */}
      <section aria-labelledby="project-bridge-heading" className="space-y-5 pt-4">
        <div className="border-t border-slate-200 pt-8">
          <p className="text-xs font-medium text-slate-500">
            Project-to-Opportunity Bridge
          </p>
          <h2
            id="project-bridge-heading"
            className="mt-1 font-display text-2xl font-bold text-slate-900 tracking-tight"
          >
            Build proof of ability—and see what it unlocks
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            Each project includes a concrete problem statement, prerequisites, deliverables, an interactive checklist, and the opportunities those demonstrated skills connect to.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {recommendedProjects.slice(0, 4).map((project) => {
            const doneIds = completedChecklistByProject[project.id] || [];
            const isSaved = savedProjectIds.includes(project.id);
            const isFocused = focusedId === project.id;

            return (
              <article
                key={project.id}
                id={`project-${project.id}`}
                className={`bg-white rounded-xl p-6 border flex flex-col justify-between gap-5 ${
                  isFocused ? 'border-[#0D9488] ring-1 ring-[#0D9488]/30' : 'border-slate-200'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500 tabular-nums">
                      {project.difficulty} · {project.estimatedHours} hrs · {doneIds.length}/
                      {project.checklist.length} steps done
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleSaveProject(project.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-[#0F766E]"
                    >
                      <Bookmark
                        className={`w-3.5 h-3.5 ${
                          isSaved ? 'fill-[#0D9488] text-[#0D9488]' : ''
                        }`}
                      />
                      {isSaved ? 'Saved' : 'Save'}
                    </button>
                  </div>

                  <h3 className="font-display text-lg font-bold text-slate-900">
                    {project.title}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {project.problemStatement}
                  </p>

                  <p className="text-xs text-slate-600">
                    <span className="font-semibold text-slate-800">Why this fits you: </span>
                    {getProjectFitExplanation(project, profile)}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs">
                    <div>
                      <span className="font-semibold text-slate-800 block mb-1">
                        Prerequisites
                      </span>
                      <p className="text-slate-600">{project.prerequisites.join(', ')}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-slate-800 block mb-1">
                        Deliverables
                      </span>
                      <ul className="text-slate-600 space-y-0.5">
                        {project.deliverables.map((d) => (
                          <li key={d}>· {d}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Completion Checklist */}
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <span className="text-xs font-semibold text-slate-800 block">
                      Completion Checklist
                    </span>
                    <ul className="space-y-2">
                      {project.checklist.map((item) => {
                        const checked = doneIds.includes(item.id);
                        return (
                          <li key={item.id}>
                            <button
                              type="button"
                              onClick={() => onToggleChecklistItem(project.id, item.id)}
                              className="w-full text-left flex items-start gap-2.5 text-xs text-slate-700 hover:text-slate-900"
                            >
                              {checked ? (
                                <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                              ) : (
                                <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                              )}
                              <span className={checked ? 'line-through text-slate-400' : ''}>
                                {item.label}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>

                {/* Bridge to Opportunities */}
                <div className="pt-4 border-t border-slate-200 space-y-2">
                  <div className="text-xs text-slate-700">
                    <span className="font-semibold text-slate-900">Skills demonstrated: </span>
                    {project.skillsDemonstrated.join(' · ')}
                  </div>
                  <p className="text-xs text-slate-600">
                    <span className="font-semibold text-[#0F766E]">Opportunity bridge: </span>
                    {project.connectedOpportunitySummary}
                  </p>
                  {project.connectedOpportunityIds[0] && (
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate('opportunities', project.connectedOpportunityIds[0])
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B1F4B] hover:text-[#0F766E]"
                    >
                      See matching opportunities
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
