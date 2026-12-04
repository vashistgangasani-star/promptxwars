import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NavTab } from '../types';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onEditProfile: () => void;
  savedCount: number;
}

const NAV_ITEMS: { id: NavTab; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'paths', label: 'Explore Paths' },
  { id: 'roadmap', label: 'My Roadmap' },
  { id: 'opportunities', label: 'Opportunities' },
  { id: 'saved', label: 'Saved' },
];

export function Navbar({
  activeTab,
  onSelectTab,
  onEditProfile,
  savedCount,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (tab: NavTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#1B1F4B] text-white border-b border-indigo-950/60">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark only */}
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] rounded"
        >
          NextStep
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            const label =
              item.id === 'saved' && savedCount > 0
                ? `${item.label} (${savedCount})`
                : item.label;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-4 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] rounded-sm ${
                  isActive
                    ? 'text-white font-semibold'
                    : 'text-indigo-200 hover:text-white'
                }`}
              >
                {label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#2DD4BF]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onEditProfile}
            className="hidden md:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-[#0F172A] bg-[#2DD4BF] hover:bg-[#5EEAD4] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Update Profile
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-indigo-100 hover:text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#171A3F] border-t border-indigo-900/70 px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            const label =
              item.id === 'saved' && savedCount > 0
                ? `${item.label} (${savedCount})`
                : item.label;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-white/10 text-white font-semibold'
                    : 'text-indigo-200 hover:bg-white/5 hover:text-white'
                }`}
              >
                {label}
              </button>
            );
          })}
          <div className="pt-2 border-t border-indigo-900/70">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onEditProfile();
              }}
              className="w-full px-4 py-2.5 text-sm font-semibold text-[#0F172A] bg-[#2DD4BF] hover:bg-[#5EEAD4] rounded-md transition-colors"
            >
              Update Profile
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
