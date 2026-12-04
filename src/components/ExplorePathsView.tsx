import { useState } from 'react';
import { Bookmark, Check, Columns3, Info } from 'lucide-react';
import { CAREER_PATHS, STAGE_META } from '../data/careerData';
import { StudentProfile } from '../types';
import { getInterestLabel, getSuggestedPathsForProfile } from '../utils/recommendations';

interface ExplorePathsViewProps {
  profile: StudentProfile;
  savedPathIds: string[];
  onChooseDirection: (pathId: string) => void;
  onToggleSavePath: (pathId: string) => void;
}

export function ExplorePathsView({
  profile,
  savedPathIds,
  onChooseDirection,
  onToggleSavePath,
}: ExplorePathsViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [compareIds, setCompareIds] = useState<string[]>(() => {
    const suggested = getSuggestedPathsForProfile(profile).map((s) => s.path.id);
    const initial = [profile.chosenPathId];
    for (const id of suggested) {
      if (!initial.includes(id) && initial.length < 3) {
        initial.push(id);
      }
    }
    return initial;
  });

  const rankedPaths = getSuggestedPathsForProfile(profile);
  const filteredPaths = rankedPaths.filter(({ path }) =>
    categoryFilter === 'All' ? true : path.category === categoryFilter
  );

  const toggleCompare = (pathId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(pathId)) {
        return prev.length > 2 ? prev.filter((id) => id !== pathId) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), pathId];
      }
      return [...prev, pathId];
    });
  };

  const comparedPaths = compareIds
    .map((id) => CAREER_PATHS.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const stageLabel = STAGE_META[profile.stage].label;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Path Explorer · Academic, Vocational & Applied Routes
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
            Compare streams and career pathways side by side
          </h1>
          <p className="mt-2 text-sm text-slate-600 max-w-2xl">
            Every pathway has multiple entry points and valid outcomes. Pick any 2 or 3 paths below to compare subjects, prerequisites for {stageLabel}, and alternative routes.
          </p>
        </div>

        {/* Category segmented filter */}
        <div
          role="group"
          aria-label="Filter pathways by category"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200 self-start"
        >
          {[
            'All',
            'Academic & Technical',
            'Applied & Vocational',
            'Business & Humanities',
          ].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === cat
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Fair representation notice */}
      <div className="flex items-start gap-2.5 px-4 py-3 bg-white border border-slate-200 rounded-lg text-xs text-slate-600">
        <Info className="w-4 h-4 text-[#1B1F4B] shrink-0 mt-0.5" />
        <span>
          NextStep avoids ranking streams by hype or unverified salary promises. Real progress depends on your curiosity, steady practice, and building tangible proof—through degrees, diplomas, apprenticeships, or portfolios.
        </span>
      </div>

      {/* Side-by-Side Comparison Matrix */}
      <section
        aria-labelledby="comparison-matrix-heading"
        className="bg-white border border-slate-200 rounded-xl overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Columns3 className="w-4 h-4 text-[#0F766E]" />
            <h2
              id="comparison-matrix-heading"
              className="font-display text-base font-semibold text-slate-900"
            >
              Side-by-Side Comparison ({comparedPaths.length} selected)
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            Select up to 3 pathways from the cards below to compare
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70">
                <th className="py-3 px-5 text-xs font-semibold text-slate-500 w-44">
                  Criteria
                </th>
                {comparedPaths.map((p) => (
                  <th key={p.id} className="py-3 px-5 align-top">
                    <div className="text-xs font-normal text-slate-500">
                      {p.category}
                    </div>
                    <div className="font-display text-sm font-bold text-slate-900 mt-0.5">
                      {p.name}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
              <tr>
                <td className="py-3.5 px-5 font-medium text-slate-700 align-top">
                  Best-fit interests
                </td>
                {comparedPaths.map((p) => (
                  <td key={p.id} className="py-3.5 px-5 text-slate-700 align-top">
                    {p.interestTags.map(getInterestLabel).join(' · ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 px-5 font-medium text-slate-700 align-top">
                  Typical subjects
                </td>
                {comparedPaths.map((p) => (
                  <td key={p.id} className="py-3.5 px-5 text-slate-700 align-top">
                    {p.typicalSubjects.join(', ')}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 px-5 font-medium text-slate-700 align-top">
                  Prerequisites ({STAGE_META[profile.stage].shortLabel})
                </td>
                {comparedPaths.map((p) => (
                  <td
                    key={p.id}
                    className="py-3.5 px-5 text-slate-700 align-top leading-relaxed"
                  >
                    {p.prerequisites[profile.stage]}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 px-5 font-medium text-slate-700 align-top">
                  Example careers
                </td>
                {comparedPaths.map((p) => (
                  <td key={p.id} className="py-3.5 px-5 text-slate-700 align-top">
                    <ul className="space-y-1">
                      {p.exampleCareers.map((c) => (
                        <li key={c}>· {c}</li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 px-5 font-medium text-slate-700 align-top">
                  Learning commitment
                </td>
                {comparedPaths.map((p) => (
                  <td
                    key={p.id}
                    className="py-3.5 px-5 text-slate-700 align-top leading-relaxed"
                  >
                    {p.learningCommitment}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3.5 px-5 font-medium text-slate-700 align-top">
                  Alternative routes
                </td>
                {comparedPaths.map((p) => (
                  <td key={p.id} className="py-3.5 px-5 text-slate-700 align-top">
                    <ul className="space-y-1.5">
                      {p.alternativeRoutes.map((r) => (
                        <li key={r} className="leading-relaxed">
                          · {r}
                        </li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Path Directory Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredPaths.map(({ path, matchedInterests, whyItFits }) => {
          const isChosen = profile.chosenPathId === path.id;
          const isCompared = compareIds.includes(path.id);
          const isSaved = savedPathIds.includes(path.id);

          return (
            <article
              key={path.id}
              className={`bg-white rounded-xl p-6 border flex flex-col justify-between gap-5 ${
                isChosen ? 'border-[#0D9488]' : 'border-slate-200'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-500">
                    {path.category}
                    {matchedInterests.length > 0 && (
                      <>
                        {' · '}
                        <span className="text-[#0F766E] font-medium">
                          Suggested for your interests
                        </span>
                      </>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleSavePath(path.id)}
                    aria-label={isSaved ? `Unsave ${path.name}` : `Save ${path.name}`}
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
                  {path.name}
                </h3>

                <p className="text-sm text-slate-600 leading-relaxed">
                  {path.shortSummary}
                </p>

                <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                  <p>
                    <span className="font-semibold text-slate-800">
                      For {STAGE_META[profile.stage].shortLabel}:{' '}
                    </span>
                    {path.stageGuidance[profile.stage]}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-800">Why this fits you: </span>
                    {whyItFits}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => toggleCompare(path.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                    isCompared
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {isCompared ? 'In Comparison' : 'Compare'}
                </button>

                <button
                  type="button"
                  onClick={() => onChooseDirection(path.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    isChosen
                      ? 'bg-[#F0FDFA] text-[#0F766E] border border-[#0D9488]'
                      : 'bg-[#0D9488] text-white hover:bg-[#0F766E]'
                  }`}
                >
                  {isChosen ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Active Direction
                    </>
                  ) : (
                    'Choose as My Direction'
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
