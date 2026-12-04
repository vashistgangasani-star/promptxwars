import { useState } from 'react';
import {
  ArrowRight,
  BookmarkX,
  Download,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import { CAREER_PATHS, OPPORTUNITIES, PROJECTS, STAGE_META } from '../data/careerData';
import { NavTab, PersistedAppState } from '../types';

interface SavedViewProps {
  state: PersistedAppState;
  onNavigate: (tab: NavTab, focusId?: string) => void;
  onToggleSaveOpportunity: (id: string) => void;
  onToggleSavePath: (id: string) => void;
  onToggleSaveProject: (id: string) => void;
  onResetAllData: () => void;
}

export function SavedView({
  state,
  onNavigate,
  onToggleSaveOpportunity,
  onToggleSavePath,
  onToggleSaveProject,
  onResetAllData,
}: SavedViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const savedOpportunities = OPPORTUNITIES.filter((o) =>
    state.savedOpportunityIds.includes(o.id)
  );
  const savedPaths = CAREER_PATHS.filter((p) =>
    state.savedPathIds.includes(p.id)
  );
  const savedProjects = PROJECTS.filter((p) =>
    state.savedProjectIds.includes(p.id)
  );

  const handleExportSummary = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      stage: STAGE_META[state.profile.stage].label,
      chosenDirection:
        CAREER_PATHS.find((p) => p.id === state.profile.chosenPathId)?.name || '',
      goal: state.profile.goal,
      roadmapProgress: state.roadmap.map((m) => ({
        phase: m.phase,
        step: m.chainStep,
        title: m.title,
        completed: m.completed,
      })),
      savedOpportunities: savedOpportunities.map((o) => ({
        title: o.title,
        type: o.type,
        sourceUrl: o.sourceUrl,
      })),
      savedProjects: savedProjects.map((p) => p.title),
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'nextstep-career-plan.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Header & Workspace Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Saved Bookmarks & Local Workspace
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Your saved opportunities, projects & paths
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Everything you bookmark stays saved in this browser so you can return without losing progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportSummary}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Export Plan JSON
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-red-700 bg-white border border-red-200 hover:bg-red-50 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Profile & Data
            </button>
          ) : (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 px-3 py-1.5 rounded-md">
              <span className="text-xs text-red-800 font-medium">Clear saved data?</span>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetAllData();
                }}
                className="px-2.5 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-1 text-xs text-slate-700 hover:text-slate-900"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 1. Saved Opportunities */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <h2 className="font-display text-lg font-semibold text-slate-900 tabular-nums">
            Saved Opportunities ({savedOpportunities.length})
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('opportunities')}
            className="text-xs font-semibold text-[#0F766E] hover:underline"
          >
            Explore more opportunities
          </button>
        </div>

        {savedOpportunities.length === 0 ? (
          <div className="py-6 text-center space-y-2">
            <p className="text-sm text-slate-600">
              No saved opportunities yet. Bookmark courses, hackathons, scholarships, or internships to keep track of them here.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('opportunities')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#1B1F4B] rounded-md"
            >
              Browse Opportunities
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {savedOpportunities.map((opp) => (
              <li
                key={opp.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="text-xs text-slate-500">
                    {opp.type} · {opp.cost} · {opp.cycleLabel}
                  </div>
                  <h3 className="text-sm sm:text-base font-semibold text-slate-900">
                    {opp.title}
                  </h3>
                  <p className="text-xs text-slate-600">{opp.summary}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <a
                    href={opp.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline"
                  >
                    Official portal
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => onToggleSaveOpportunity(opp.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-600 hover:text-red-700 border border-slate-200 rounded-md"
                  >
                    <BookmarkX className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 2. Saved Projects & Paths */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Saved Projects */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <h2 className="font-display text-lg font-semibold text-slate-900 tabular-nums">
              Saved Projects ({savedProjects.length})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="text-xs font-semibold text-[#0F766E] hover:underline"
            >
              View checklists
            </button>
          </div>

          {savedProjects.length === 0 ? (
            <div className="py-5 text-center space-y-2">
              <p className="text-sm text-slate-600">
                Save any portfolio project from your Roadmap to keep its checklist handy.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="px-3.5 py-1.5 text-xs font-semibold text-[#1B1F4B] bg-slate-100 rounded-md"
              >
                Open Project Bridge
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {savedProjects.map((proj) => {
                const done = (state.completedChecklistByProject[proj.id] || []).length;
                return (
                  <li key={proj.id} className="py-3.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-500 tabular-nums">
                        {proj.difficulty} · {done}/{proj.checklist.length} checklist items done
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleSaveProject(proj.id)}
                        className="text-xs text-slate-500 hover:text-red-700"
                      >
                        Remove
                      </button>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900">{proj.title}</h3>
                    <button
                      type="button"
                      onClick={() => onNavigate('roadmap', proj.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline"
                    >
                      Continue project checklist
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Saved Paths */}
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <h2 className="font-display text-lg font-semibold text-slate-900 tabular-nums">
              Saved Pathways ({savedPaths.length})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('paths')}
              className="text-xs font-semibold text-[#0F766E] hover:underline"
            >
              Compare paths
            </button>
          </div>

          {savedPaths.length === 0 ? (
            <div className="py-5 text-center space-y-2">
              <p className="text-sm text-slate-600">
                Save 2 or 3 streams or career pathways while you weigh your options.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('paths')}
                className="px-3.5 py-1.5 text-xs font-semibold text-[#1B1F4B] bg-slate-100 rounded-md"
              >
                Explore Paths
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {savedPaths.map((p) => (
                <li key={p.id} className="py-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500">{p.category}</span>
                    <button
                      type="button"
                      onClick={() => onToggleSavePath(p.id)}
                      className="text-xs text-slate-500 hover:text-red-700"
                    >
                      Remove
                    </button>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900">{p.name}</h3>
                  <p className="text-xs text-slate-600">
                    {p.stageGuidance[state.profile.stage]}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
