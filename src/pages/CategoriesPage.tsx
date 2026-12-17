import React from 'react';
import { Book, BookCategory } from '../types/library';
import { CATEGORIES } from '../data/libraryData';

interface CategoriesPageProps {
  books: Book[];
  onSelectCategory: (category: BookCategory) => void;
}

const CATEGORY_METADATA: Record<
  BookCategory,
  { icon: string; shelf: string; description: string }
> = {
  Programming: {
    icon: 'code',
    shelf: 'Floor 1 · Aisle C',
    description: 'C, Java, Python, clean software craftsmanship, and systems engineering texts.',
  },
  'Computer Science': {
    icon: 'memory',
    shelf: 'Floor 1 · Aisle C',
    description: 'Algorithms, operating systems, databases, computer networks, and theory of computation.',
  },
  Mathematics: {
    icon: 'calculate',
    shelf: 'Floor 1 · Aisle A',
    description: 'Engineering mathematics, discrete structures, linear algebra, and probability.',
  },
  Science: {
    icon: 'science',
    shelf: 'Floor 3 · Aisle B',
    description: 'Physics, aerospace engineering biographies, environmental studies, and research.',
  },
  Fiction: {
    icon: 'auto_stories',
    shelf: 'Floor 2 · Aisles B–F',
    description: 'Indian English classics, Hindi sahitya, Telugu novels, and campus fiction.',
  },
  History: {
    icon: 'history_edu',
    shelf: 'Floor 2 · Aisle E',
    description: 'Ancient & medieval Indian dynasties, Tamil historical epics, and modern India.',
  },
  'Competitive Exams': {
    icon: 'workspace_premium',
    shelf: 'Floor 3 · Aisle A',
    description: 'UPSC Civil Services, MPSC, GATE CS, and Indian Polity & Economy references.',
  },
};

export const CategoriesPage: React.FC<CategoriesPageProps> = ({ books, onSelectCategory }) => {
  return (
    <div className="max-w-[1120px] mx-auto flex flex-col gap-gutter-lg">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-on-surface">
          Browse by Category
        </h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Explore Fergusson College Central Library shelves organized by academic discipline and
          regional literature.
        </p>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md lg:gap-gutter-lg items-stretch">
        {CATEGORIES.map((category) => {
          const meta = CATEGORY_METADATA[category];
          const categoryBooks = books.filter((b) => b.category === category);
          const availableCount = categoryBooks.reduce((sum, b) => sum + b.availableCopies, 0);
          const languages = Array.from(new Set(categoryBooks.map((b) => b.language))).join(' · ');

          return (
            <button
              key={category}
              type="button"
              onClick={() => onSelectCategory(category)}
              className="h-full text-left bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-gutter-lg shadow-[0_2px_12px_rgba(1,45,29,0.05)] hover:border-secondary transition-all duration-150 hover:-translate-y-0.5 flex flex-col justify-between gap-gutter-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="w-10 h-10 rounded-md bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                      {meta.icon}
                    </span>
                  </span>
                  <span className="font-mono text-mono-md text-on-surface-variant">{meta.shelf}</span>
                </div>
                <div>
                  <h2 className="font-headline text-headline-sm text-on-surface">{category}</h2>
                  <p className="font-body text-body-md text-on-surface-variant mt-1">
                    {meta.description}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-outline-variant/40 flex items-center justify-between gap-2 w-full">
                <span className="font-label text-label-sm text-secondary">
                  {languages || 'English'}
                </span>
                <span className="font-mono text-mono-md text-on-surface tabular-nums">
                  {categoryBooks.length} {categoryBooks.length === 1 ? 'title' : 'titles'} ·{' '}
                  {availableCount} copies
                </span>
              </div>
            </button>
          );
        })}
      </section>
    </div>
  );
};
