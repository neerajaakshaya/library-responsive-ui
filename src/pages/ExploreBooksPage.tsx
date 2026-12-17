import React, { useMemo, useState } from 'react';
import { Book, BookCategory, BookLanguage } from '../types/library';
import { CATEGORIES, LANGUAGES, TOTAL_COLLECTION_COUNT } from '../data/libraryData';
import { BookCover } from '../components/BookCover';

interface ExploreBooksPageProps {
  books: Book[];
  selectedCategory: BookCategory | 'all';
  onCategoryChange: (cat: BookCategory | 'all') => void;
  wishlistIds: string[];
  activeLoanBookIds: string[];
  waitlistBookIds: string[];
  onToggleWishlist: (bookId: string) => void;
  onSelectBook: (bookId: string) => void;
}

type SortOption = 'popularity' | 'title' | 'availability';

export const ExploreBooksPage: React.FC<ExploreBooksPageProps> = ({
  books,
  selectedCategory,
  onCategoryChange,
  wishlistIds,
  activeLoanBookIds,
  waitlistBookIds,
  onToggleWishlist,
  onSelectBook,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState<BookLanguage | 'all'>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'borrowed'>('all');
  const [sortBy, setSortBy] = useState<SortOption>('popularity');

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const result = books.filter((book) => {
      const matchesQuery =
        !q ||
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.isbn.toLowerCase().replaceAll('-', '').includes(q.replaceAll('-', '')) ||
        book.isbn.toLowerCase().includes(q);
      const matchesCat = selectedCategory === 'all' || book.category === selectedCategory;
      const matchesLang = languageFilter === 'all' || book.language === languageFilter;
      const matchesAvail =
        availabilityFilter === 'all' ||
        (availabilityFilter === 'available' && book.availableCopies > 0) ||
        (availabilityFilter === 'borrowed' && book.availableCopies === 0);

      return matchesQuery && matchesCat && matchesLang && matchesAvail;
    });

    return [...result].sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'availability') return b.availableCopies - a.availableCopies;
      return a.popularityRank - b.popularityRank;
    });
  }, [books, searchQuery, selectedCategory, languageFilter, availabilityFilter, sortBy]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setLanguageFilter('all');
    setAvailabilityFilter('all');
    onCategoryChange('all');
  };

  return (
    <div className="max-w-[1120px] mx-auto flex flex-col gap-gutter-lg">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-on-surface">
          Explore Books
        </h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Search across {TOTAL_COLLECTION_COUNT.toLocaleString('en-IN')} academic, competitive exam,
          and regional literature titles.
        </p>
      </header>

      {/* Search & Filter Bar */}
      <section
        aria-label="Search and filters"
        className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-gutter-md lg:p-gutter-lg shadow-[0_2px_12px_rgba(1,45,29,0.05)] flex flex-col gap-gutter-md"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <label className="relative flex items-center md:col-span-6">
            <span className="sr-only">Search by book title, author, or ISBN</span>
            <span
              className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[20px] pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by book title, author, or ISBN..."
              className="min-h-[44px] w-full rounded-md border border-outline-variant bg-surface px-11 py-2.5 text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
            />
          </label>

          <div className="md:col-span-3">
            <label htmlFor="language-filter" className="sr-only">
              Filter by language
            </label>
            <select
              id="language-filter"
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value as BookLanguage | 'all')}
              className="min-h-[44px] w-full rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-body-md text-on-surface focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
            >
              <option value="all">All Languages</option>
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang === 'Hindi'
                    ? 'Hindi (हिन्दी)'
                    : lang === 'Telugu'
                      ? 'Telugu (తెలుగు)'
                      : lang === 'Tamil'
                        ? 'Tamil (தமிழ்)'
                        : lang}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="availability-filter" className="sr-only">
              Filter by availability
            </label>
            <select
              id="availability-filter"
              value={availabilityFilter}
              onChange={(e) =>
                setAvailabilityFilter(e.target.value as 'all' | 'available' | 'borrowed')
              }
              className="min-h-[44px] w-full rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-body-md text-on-surface focus:border-secondary focus:outline-none focus:ring-2 focus:ring-secondary/20"
            >
              <option value="all">All Availability</option>
              <option value="available">Available Now</option>
              <option value="borrowed">Waitlist Only</option>
            </select>
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div
          id="categories"
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Book categories"
        >
          <button
            type="button"
            onClick={() => onCategoryChange('all')}
            className={`min-h-10 px-4 py-1.5 rounded-full font-label text-label-md transition-colors duration-120 whitespace-nowrap shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => onCategoryChange(category)}
              className={`min-h-10 px-4 py-1.5 rounded-full font-label text-label-md transition-colors duration-120 whitespace-nowrap shrink-0 ${
                selectedCategory === category
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      {/* Results Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-body text-body-md text-on-surface-variant tabular-nums">
          Showing {filteredBooks.length} {filteredBooks.length === 1 ? 'book' : 'books'}
        </p>
        <div className="flex items-center gap-2">
          <label htmlFor="sort-select" className="font-mono text-mono-md text-on-surface-variant">
            Sort:
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="rounded-md border border-outline-variant bg-surface-container-lowest px-2.5 py-1.5 font-mono text-mono-md text-on-surface focus:border-secondary focus:outline-none"
          >
            <option value="popularity">Popularity</option>
            <option value="title">Title (A–Z)</option>
            <option value="availability">Most Available</option>
          </select>
        </div>
      </div>

      {/* Book Grid or Empty State */}
      {filteredBooks.length === 0 ? (
        <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-gutter-xl text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-[36px] text-on-surface-variant" aria-hidden="true">
            menu_book
          </span>
          <h2 className="font-headline text-headline-sm text-on-surface">No matching books found</h2>
          <p className="font-body text-body-md text-on-surface-variant max-w-md">
            Try clearing one of your active language, availability, or category filters to explore the
            full Fergusson College catalog.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-2 min-h-[44px] px-5 py-2.5 rounded-md bg-secondary text-on-secondary font-label text-label-lg hover:bg-primary transition-colors duration-120"
          >
            Reset Filters
          </button>
        </section>
      ) : (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md lg:gap-gutter-lg items-stretch">
          {filteredBooks.map((book) => {
            const isWishlisted = wishlistIds.includes(book.id);
            const isBorrowed = activeLoanBookIds.includes(book.id);
            const isWaitlisted = waitlistBookIds.includes(book.id);
            const isAvailable = book.availableCopies > 0;

            return (
              <article
                key={book.id}
                className="h-full bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-gutter-md shadow-[0_2px_12px_rgba(1,45,29,0.05)] flex flex-col justify-between gap-gutter-md transition-transform duration-220 hover:-translate-y-0.5"
              >
                <div className="flex gap-gutter-md">
                  <button
                    type="button"
                    onClick={() => onSelectBook(book.id)}
                    className="w-24 h-32 rounded bg-surface-container-low overflow-hidden shrink-0 block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                  >
                    <BookCover book={book} />
                  </button>
                  <div className="flex flex-col gap-1 min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-1">
                      <span className="font-label text-label-sm text-secondary">
                        {book.category} · {book.language}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(book.id)}
                        aria-label={isWishlisted ? `Remove ${book.title} from wishlist` : `Save ${book.title} to wishlist`}
                        className={`p-1 -mr-1 -mt-1 rounded-full transition-colors duration-120 ${
                          isWishlisted
                            ? 'text-error'
                            : 'text-on-surface-variant hover:text-primary'
                        }`}
                      >
                        <span
                          className={`material-symbols-outlined text-[18px] ${
                            isWishlisted ? 'material-symbols-filled' : ''
                          }`}
                          aria-hidden="true"
                        >
                          favorite
                        </span>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectBook(book.id)}
                      className="text-left focus-visible:outline-none"
                    >
                      <h2 className="font-title text-title-md text-on-surface hover:text-secondary transition-colors">
                        {book.title}
                      </h2>
                    </button>
                    <p className="font-body text-body-sm text-on-surface-variant">{book.author}</p>
                    <p className="font-mono text-body-sm text-on-surface-variant mt-1 tabular-nums">
                      ISBN {book.isbn}
                    </p>
                  </div>
                </div>

                <footer className="pt-3 border-t border-outline-variant/40 flex items-center justify-between gap-2">
                  {isAvailable ? (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
                      {book.availableCopies}{' '}
                      {book.availableCopies === 1 ? 'Copy Available' : 'Copies Available'}
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
                      All Issued
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => onSelectBook(book.id)}
                    className={`inline-flex items-center justify-center min-h-[40px] px-4 rounded-md font-label text-label-md transition-colors duration-120 whitespace-nowrap shrink-0 ${
                      isBorrowed
                        ? 'bg-secondary-container text-on-secondary-container hover:bg-surface-variant'
                        : isAvailable
                          ? 'bg-primary text-on-primary hover:bg-primary-container'
                          : 'bg-secondary-container text-on-secondary-container hover:bg-surface-variant'
                    }`}
                  >
                    {isBorrowed
                      ? 'Issued to You'
                      : isAvailable
                        ? 'Borrow Book'
                        : isWaitlisted
                          ? 'Waitlisted ✓'
                          : 'Join Waitlist'}
                  </button>
                </footer>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
};
