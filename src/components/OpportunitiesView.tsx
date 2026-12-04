import { useEffect, useState } from 'react';
import {
  Bookmark,
  ExternalLink,
  Info,
  RotateCcw,
  Search,
} from 'lucide-react';
import { OPPORTUNITIES, STAGE_META } from '../data/careerData';
import {
  CostCategory,
  EducationStage,
  LocationCategory,
  ModeCategory,
  OpportunityType,
  StudentProfile,
} from '../types';
import {
  getOpportunityFitExplanation,
  getRecommendedOpportunities,
} from '../utils/recommendations';

interface OpportunitiesViewProps {
  profile: StudentProfile;
  savedOpportunityIds: string[];
  focusedId?: string;
  onToggleSaveOpportunity: (id: string) => void;
}

const TYPES: ('All' | OpportunityType)[] = [
  'All',
  'Course',
  'Hackathon',
  'Scholarship',
  'Internship',
  'Entry-Level Job',
];

export function OpportunitiesView({
  profile,
  savedOpportunityIds,
  focusedId,
  onToggleSaveOpportunity,
}: OpportunitiesViewProps) {
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState<'All' | OpportunityType>('All');
  const [selectedStage, setSelectedStage] = useState<'All' | EducationStage>('All');
  const [selectedCost, setSelectedCost] = useState<'All' | CostCategory>('All');
  const [selectedMode, setSelectedMode] = useState<'All' | ModeCategory>('All');
  const [selectedLocation, setSelectedLocation] = useState<'All' | LocationCategory>(
    'All'
  );
  const [selectedTopic, setSelectedTopic] = useState<string>('All');
  const [isLoading, setIsLoading] = useState(false);

  const topics = ['All', ...Array.from(new Set(OPPORTUNITIES.map((o) => o.topic)))];

  // If navigated directly to a specific opportunity ID, ensure filters don't hide it
  useEffect(() => {
    if (focusedId) {
      setSelectedType('All');
      setSelectedStage('All');
      setSelectedCost('All');
      setSelectedMode('All');
      setSelectedLocation('All');
      setSelectedTopic('All');
      setSearch('');
    }
  }, [focusedId]);

  const orderedOpportunities = getRecommendedOpportunities(profile);

  const filtered = orderedOpportunities.filter((opp) => {
    if (selectedType !== 'All' && opp.type !== selectedType) return false;
    if (selectedStage !== 'All' && !opp.eligibleStages.includes(selectedStage)) {
      return false;
    }
    if (selectedCost !== 'All' && opp.cost !== selectedCost) return false;
    if (selectedMode !== 'All' && opp.mode !== selectedMode) return false;
    if (selectedLocation !== 'All' && opp.location !== selectedLocation) {
      return false;
    }
    if (selectedTopic !== 'All' && opp.topic !== selectedTopic) return false;

    if (search.trim()) {
      const q = search.toLowerCase();
      const hay = `${opp.title} ${opp.provider} ${opp.topic} ${opp.summary}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const resetFilters = () => {
    setIsLoading(true);
    setSearch('');
    setSelectedType('All');
    setSelectedStage('All');
    setSelectedCost('All');
    setSelectedMode('All');
    setSelectedLocation('All');
    setSelectedTopic('All');
    window.setTimeout(() => setIsLoading(false), 160);
  };

  const applyMyStageFilter = () => {
    setIsLoading(true);
    setSelectedStage((prev) => (prev === profile.stage ? 'All' : profile.stage));
    window.setTimeout(() => setIsLoading(false), 140);
  };

  const hasActiveFilters =
    search.trim() !== '' ||
    selectedType !== 'All' ||
    selectedStage !== 'All' ||
    selectedCost !== 'All' ||
    selectedMode !== 'All' ||
    selectedLocation !== 'All' ||
    selectedTopic !== 'All';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Unified Opportunity Explorer · Demo Data Directory
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
            Courses, hackathons, scholarships, internships & entry roles
          </h1>
        </div>

        <button
          type="button"
          onClick={applyMyStageFilter}
          className={`px-3.5 py-2 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 self-start ${
            selectedStage === profile.stage
              ? 'bg-[#1B1F4B] text-white border-[#1B1F4B]'
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
          }`}
        >
          {selectedStage === profile.stage
            ? `Showing ${STAGE_META[profile.stage].shortLabel} Eligible`
            : `Filter to ${STAGE_META[profile.stage].shortLabel} Eligible`}
        </button>
      </div>

      {/* Honest Demo Data Notice */}
      <div className="flex items-start gap-2.5 px-4 py-3 bg-white border border-slate-200 rounded-lg text-xs text-slate-600">
        <Info className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
        <span>
          <strong className="font-semibold text-slate-800">Demo data notice:</strong>{' '}
          Listings below combine open learning portals with sample cycle entries for planning practice. NextStep never invents verified hiring deadlines—always confirm live application dates and eligibility on official provider sites.
        </span>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        {/* Type Segmented Tabs */}
        <div
          role="group"
          aria-label="Filter by opportunity type"
          className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
        >
          {TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setSelectedType(type)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedType === type
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Search + Dropdown Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="sm:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, topic, or provider..."
              aria-label="Search opportunities"
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
            />
          </div>

          <select
            aria-label="Filter by education eligibility"
            value={selectedStage}
            onChange={(e) =>
              setSelectedStage(e.target.value as 'All' | EducationStage)
            }
            className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
          >
            <option value="All">Eligibility: All stages</option>
            <option value="class10">Class 10</option>
            <option value="class12">Class 12</option>
            <option value="college">College</option>
            <option value="graduating">Graduating</option>
          </select>

          <select
            aria-label="Filter by cost"
            value={selectedCost}
            onChange={(e) =>
              setSelectedCost(e.target.value as 'All' | CostCategory)
            }
            className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
          >
            <option value="All">Cost: Any</option>
            <option value="Free">Free</option>
            <option value="Low-cost">Low-cost</option>
            <option value="Stipend / Funded">Stipend / Funded</option>
          </select>

          <select
            aria-label="Filter by mode"
            value={selectedMode}
            onChange={(e) =>
              setSelectedMode(e.target.value as 'All' | ModeCategory)
            }
            className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
          >
            <option value="All">Mode: Any</option>
            <option value="Online">Online</option>
            <option value="In-person">In-person</option>
            <option value="Hybrid">Hybrid</option>
          </select>

          <select
            aria-label="Filter by location"
            value={selectedLocation}
            onChange={(e) =>
              setSelectedLocation(e.target.value as 'All' | LocationCategory)
            }
            className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
          >
            <option value="All">Location: Any</option>
            <option value="Remote / Anywhere">Remote / Anywhere</option>
            <option value="Regional / Campus">Regional / Campus</option>
            <option value="National">National</option>
          </select>
        </div>

        {/* Topic strip + result count */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500">Topic:</span>
            <select
              aria-label="Filter by topic"
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              className="px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-md"
            >
              {topics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-600 tabular-nums">
            <span>
              Showing {filtered.length} of {OPPORTUNITIES.length} listings
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 font-semibold text-[#0F766E] hover:underline"
              >
                <RotateCcw className="w-3 h-3" />
                Reset filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Loading Skeleton State */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5" aria-busy="true">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-3 animate-pulse"
            >
              <div className="h-3 w-48 bg-slate-200 rounded" />
              <div className="h-5 w-3/4 bg-slate-200 rounded" />
              <div className="h-4 w-full bg-slate-100 rounded" />
              <div className="h-4 w-2/3 bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        /* Useful Empty State */
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            No opportunities match those exact filters
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Try clearing one or two filters (such as Cost or Mode) or reset to browse all stage-relevant courses, scholarships, hackathons, and entry roles.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#1B1F4B] hover:bg-[#272D6B] rounded-md transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset all filters
          </button>
        </div>
      ) : (
        /* Opportunity Cards Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((opp) => {
            const isSaved = savedOpportunityIds.includes(opp.id);
            const isFocused = focusedId === opp.id;
            const stageNames = opp.eligibleStages
              .map((s) => STAGE_META[s].shortLabel)
              .join(', ');

            return (
              <article
                key={opp.id}
                className={`bg-white rounded-xl p-6 border flex flex-col justify-between gap-4 ${
                  isFocused
                    ? 'border-[#0D9488] ring-1 ring-[#0D9488]/30'
                    : 'border-slate-200'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-xs text-slate-500 leading-relaxed">
                      {opp.type} · {opp.cost} · {opp.mode} · {opp.location}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleSaveOpportunity(opp.id)}
                      aria-label={
                        isSaved ? `Remove ${opp.title} from saved` : `Save ${opp.title}`
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-[#0F766E] shrink-0"
                    >
                      <Bookmark
                        className={`w-4 h-4 ${
                          isSaved ? 'fill-[#0D9488] text-[#0D9488]' : ''
                        }`}
                      />
                      {isSaved ? 'Saved' : 'Save'}
                    </button>
                  </div>

                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      {opp.title}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">{opp.provider}</p>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed">
                    {opp.summary}
                  </p>

                  <div className="pt-2 border-t border-slate-100 space-y-1 text-xs text-slate-600">
                    <p>
                      <span className="font-semibold text-slate-800">
                        Why this fits you:{' '}
                      </span>
                      {getOpportunityFitExplanation(opp, profile)}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-800">Eligibility: </span>
                      {stageNames} · Topic: {opp.topic}
                    </p>
                    <p className="tabular-nums">
                      <span className="font-semibold text-slate-800">
                        Cycle & effort:{' '}
                      </span>
                      {opp.cycleLabel} · {opp.effortOrDuration}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <a
                    href={opp.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] hover:underline"
                  >
                    Visit official portal
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={() => onToggleSaveOpportunity(opp.id)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                      isSaved
                        ? 'bg-[#F0FDFA] text-[#0F766E] border-[#0D9488]'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {isSaved ? 'Bookmarked' : 'Bookmark'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
