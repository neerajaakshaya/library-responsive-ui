import React, { useState } from 'react';
import { Book, BorrowingRecord, MonthlyReadingPoint, NavPage, StudentProfile } from '../types/library';
import { READING_ACTIVITY_2026, TOTAL_COLLECTION_COUNT } from '../data/libraryData';
import { BookCover } from '../components/BookCover';

interface DashboardPageProps {
  profile: StudentProfile;
  books: Book[];
  borrowings: BorrowingRecord[];
  onNavigate: (page: NavPage) => void;
  onSelectBook: (bookId: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  profile,
  books,
  borrowings,
  onNavigate,
  onSelectBook,
}) => {
  const [hoveredMonth, setHoveredMonth] = useState<MonthlyReadingPoint | null>(null);

  const activeLoans = borrowings.filter((b) => b.status !== 'returned');
  const dueSoonOrOverdue = activeLoans.filter(
    (b) => b.status === 'due_soon' || b.status === 'overdue'
  );
  const nextDueSoon = activeLoans.find((b) => b.status === 'due_soon') ?? activeLoans[0];
  const pendingFine = activeLoans.reduce(
    (sum, item) => sum + (item.finePaid ? 0 : item.fineAmount),
    0
  );

  const dueSoonDisplayList = activeLoans.slice(0, 2);
  const recommendedBooks = books.filter((b) => b.isRecommended).slice(0, 4);
  const totalPagesRead = READING_ACTIVITY_2026.reduce((sum, m) => sum + m.pages, 0);

  const getBookById = (bookId: string) => books.find((b) => b.id === bookId);

  return (
    <div className="max-w-[1120px] mx-auto flex flex-col gap-gutter-xl">
      {/* Top Mobile Brand + Header */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 lg:hidden mb-1">
            <span className="material-symbols-outlined text-primary text-[22px]" aria-hidden="true">
              local_library
            </span>
            <span className="font-headline text-headline-sm text-primary">BookNest India</span>
          </div>
          <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-on-surface text-balance">
            Welcome back, {profile.firstName}!
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">{profile.campusAddress}</p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-secondary text-on-secondary font-label text-label-lg transition-colors duration-120 ease-out hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              search
            </span>
            <span>Explore Catalog</span>
          </button>
        </div>
      </header>

      {/* KPI Stats Grid */}
      <section
        aria-label="Library overview"
        className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md lg:gap-gutter-lg items-stretch"
      >
        <article className="h-full bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-gutter-lg shadow-[0_2px_12px_rgba(1,45,29,0.05)] flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-on-surface-variant">Total Available Books</h2>
            <span className="w-9 h-9 rounded-md bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                library_books
              </span>
            </span>
          </header>
          <div>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {TOTAL_COLLECTION_COUNT.toLocaleString('en-IN')}
            </p>
            <p className="font-body text-body-sm text-secondary mt-1">
              English, Hindi, Telugu &amp; Tamil
            </p>
          </div>
        </article>

        <article className="h-full bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-gutter-lg shadow-[0_2px_12px_rgba(1,45,29,0.05)] flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-on-surface-variant">Currently Borrowed</h2>
            <span className="w-9 h-9 rounded-md bg-surface-container text-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                menu_book
              </span>
            </span>
          </header>
          <div>
            <p className="font-headline text-headline-lg text-on-surface tabular-nums">
              {activeLoans.length} {activeLoans.length === 1 ? 'Book' : 'Books'}
            </p>
            <p className="font-body text-body-sm text-on-surface-variant mt-1">
              Limit: {profile.loanLimit} active loans
            </p>
          </div>
        </article>

        <article className="h-full bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-gutter-lg shadow-[0_2px_12px_rgba(1,45,29,0.05)] flex flex-col justify-between gap-gutter-sm">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-on-surface-variant">Books Due Soon</h2>
            <span className="w-9 h-9 rounded-md bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                schedule
              </span>
            </span>
          </header>
          <div>
            <p className="font-headline text-headline-lg text-warning tabular-nums">
              {dueSoonOrOverdue.filter((b) => b.status === 'due_soon').length || dueSoonOrOverdue.length} Due
            </p>
            <p className="font-body text-body-sm text-on-surface-variant mt-1 tabular-nums">
              {nextDueSoon
                ? `Due on ${nextDueSoon.dueDate} · ₹${pendingFine === 0 ? 0 : nextDueSoon.finePaid ? 0 : nextDueSoon.fineAmount} fine`
                : 'No active due dates · ₹0 fine'}
            </p>
          </div>
        </article>
      </section>

      {/* Reading Activity Chart + Due Soon Reminder */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {/* Reading Activity Chart */}
        <div className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-gutter-lg shadow-[0_2px_12px_rgba(1,45,29,0.05)] flex flex-col justify-between gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-headline-sm text-on-surface">Reading Activity</h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                {hoveredMonth
                  ? `${hoveredMonth.month} 2026 · ${hoveredMonth.pages} pages completed`
                  : 'Pages read per month · Academic Year 2026'}
              </p>
            </div>
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-md tabular-nums">
              {totalPagesRead.toLocaleString('en-IN')} pages
            </span>
          </div>

          <div
            className="grid grid-cols-6 gap-3 items-end h-[180px] pt-4 border-b border-outline-variant/50 pb-3"
            role="img"
            aria-label="Monthly reading activity bar chart from July to December 2026"
          >
            {READING_ACTIVITY_2026.map((point) => {
              const barColorClass =
                point.highlight === 'primary'
                  ? 'bg-primary'
                  : point.highlight === 'secondary'
                    ? 'bg-secondary'
                    : point.highlight === 'secondary-soft'
                      ? 'bg-secondary/70'
                      : 'bg-surface-variant hover:bg-secondary/50';

              return (
                <button
                  key={point.month}
                  type="button"
                  onMouseEnter={() => setHoveredMonth(point)}
                  onMouseLeave={() => setHoveredMonth(null)}
                  onFocus={() => setHoveredMonth(point)}
                  onBlur={() => setHoveredMonth(null)}
                  className="flex flex-col items-center gap-2 h-full justify-end group focus-visible:outline-none"
                  aria-label={`${point.month}: ${point.pages} pages`}
                >
                  <span
                    className={`font-mono text-body-sm tabular-nums transition-colors duration-120 ${
                      point.highlight === 'primary'
                        ? 'text-primary font-semibold'
                        : 'text-on-surface-variant group-hover:text-primary'
                    }`}
                  >
                    {point.pages}
                  </span>
                  <div
                    className={`w-full max-w-[36px] rounded-t-md transition-all duration-150 ${barColorClass}`}
                    style={{ height: `${point.barHeightPercent}%` }}
                  />
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-6 gap-3 text-center">
            {READING_ACTIVITY_2026.map((point) => (
              <span
                key={point.month}
                className={`font-label text-label-md ${
                  point.highlight === 'primary' ? 'text-primary' : 'text-on-surface-variant'
                }`}
              >
                {point.month}
              </span>
            ))}
          </div>
        </div>

        {/* Due Soon Card */}
        <div className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-gutter-lg shadow-[0_2px_12px_rgba(1,45,29,0.05)] flex flex-col justify-between gap-gutter-md">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-headline-sm text-on-surface">Due Soon</h2>
            <button
              type="button"
              onClick={() => onNavigate('borrowings')}
              className="font-label text-label-md text-secondary hover:text-primary transition-colors duration-120"
            >
              View all
            </button>
          </div>

          <div className="flex flex-col gap-gutter-md">
            {dueSoonDisplayList.length === 0 ? (
              <div className="p-4 rounded-md bg-surface-container-low text-center">
                <p className="font-body text-body-md text-on-surface-variant">
                  You have no active book loans right now.
                </p>
              </div>
            ) : (
              dueSoonDisplayList.map((loan) => {
                const book = getBookById(loan.bookId);
                const statusBadge =
                  loan.status === 'due_soon'
                    ? {
                        label: 'Due in 2 days',
                        className: 'bg-warning-container text-on-warning-container',
                      }
                    : loan.status === 'overdue'
                      ? {
                          label: `Overdue (${loan.overdueDays ?? 1} days)`,
                          className: 'bg-error-container text-on-error-container',
                        }
                      : {
                          label: 'Active',
                          className: 'bg-secondary-container text-on-secondary-container',
                        };

                return (
                  <button
                    key={loan.id}
                    type="button"
                    onClick={() => onSelectBook(loan.bookId)}
                    className="flex items-start gap-3.5 p-3 rounded-md bg-surface-container-low hover:bg-surface-container transition-colors duration-120 text-left w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                  >
                    <div className="w-14 h-[72px] rounded overflow-hidden shrink-0 bg-surface-container">
                      {book ? (
                        <BookCover book={book} compact />
                      ) : (
                        <div className="w-full h-full bg-primary" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <span
                        className={`inline-flex self-start items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${statusBadge.className}`}
                      >
                        {statusBadge.label}
                      </span>
                      <h3 className="font-title text-title-md text-on-surface truncate">
                        {loan.bookTitle}
                      </h3>
                      <p className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                        Due: {loan.dueDate}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('borrowings')}
            className="inline-flex items-center justify-center min-h-[44px] w-full px-5 py-2.5 rounded-md bg-secondary-container text-on-secondary-container font-label text-label-lg hover:bg-surface-variant transition-colors duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
          >
            <span>Manage Borrowings</span>
          </button>
        </div>
      </section>

      {/* Recommended Books */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">Recommended for You</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Curated for B.Tech Computer Science &amp; Indian Literature
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="font-label text-label-lg text-secondary hover:text-primary transition-colors duration-120 whitespace-nowrap shrink-0"
          >
            See all books
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md lg:gap-gutter-lg items-stretch">
          {recommendedBooks.map((book) => {
            const isLowStock = book.availableCopies <= 1;
            const badgeText =
              book.availableCopies === 0
                ? 'Waitlist Only'
                : book.availableCopies === 1
                  ? '1 Left'
                  : `${book.availableCopies} Available`;

            return (
              <article
                key={book.id}
                className="h-full bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-gutter-md shadow-[0_2px_12px_rgba(1,45,29,0.05)] flex flex-col justify-between gap-gutter-md transition-transform duration-220 hover:-translate-y-0.5"
              >
                <div className="flex flex-col gap-gutter-sm">
                  <button
                    type="button"
                    onClick={() => onSelectBook(book.id)}
                    className="aspect-[3/4] w-full rounded bg-surface-container-low overflow-hidden block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
                  >
                    <BookCover book={book} />
                  </button>
                  <header className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-secondary">
                      {book.category} · {book.language}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectBook(book.id)}
                      className="text-left focus-visible:outline-none"
                    >
                      <h3 className="font-title text-title-md text-on-surface hover:text-secondary transition-colors">
                        {book.title}
                      </h3>
                    </button>
                    <p className="font-body text-body-sm text-on-surface-variant">{book.author}</p>
                  </header>
                </div>

                <footer className="pt-2 border-t border-outline-variant/40 flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full font-label text-label-sm ${
                      isLowStock
                        ? 'bg-warning-container text-on-warning-container'
                        : 'bg-secondary-container text-on-secondary-container'
                    }`}
                  >
                    {badgeText}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectBook(book.id)}
                    className="inline-flex items-center justify-center min-h-[36px] px-3.5 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-container transition-colors duration-120 whitespace-nowrap shrink-0"
                  >
                    View
                  </button>
                </footer>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
