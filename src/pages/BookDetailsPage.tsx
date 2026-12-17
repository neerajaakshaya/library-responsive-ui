import React, { useState } from 'react';
import { Book, NavPage } from '../types/library';
import { BookCover } from '../components/BookCover';

interface BookDetailsPageProps {
  book: Book;
  isWishlisted: boolean;
  isAlreadyBorrowed: boolean;
  isWaitlisted: boolean;
  activeLoanCount: number;
  loanLimit: number;
  onBack: () => void;
  onToggleWishlist: (bookId: string) => void;
  onBorrowBook: (bookId: string) => { ok: boolean; message: string };
  onToggleWaitlist: (bookId: string) => void;
  onNavigate: (page: NavPage) => void;
}

export const BookDetailsPage: React.FC<BookDetailsPageProps> = ({
  book,
  isWishlisted,
  isAlreadyBorrowed,
  isWaitlisted,
  activeLoanCount,
  loanLimit,
  onBack,
  onToggleWishlist,
  onBorrowBook,
  onToggleWaitlist,
  onNavigate,
}) => {
  const [feedback, setFeedback] = useState<{ type: 'success' | 'warning'; message: string } | null>(
    null
  );

  const handleBorrowClick = () => {
    if (book.availableCopies === 0 && !isAlreadyBorrowed) {
      onToggleWaitlist(book.id);
      setFeedback({
        type: 'success',
        message: isWaitlisted
          ? 'Removed from the waitlist for this title.'
          : 'Added to priority waitlist! We will notify Priya Sharma at Counter 2 as soon as a copy is returned.',
      });
      return;
    }

    if (isAlreadyBorrowed) {
      onNavigate('borrowings');
      return;
    }

    const res = onBorrowBook(book.id);
    setFeedback({
      type: res.ok ? 'success' : 'warning',
      message: res.message,
    });
  };

  const isWaitlistOnly = book.availableCopies === 0 && !isAlreadyBorrowed;
  const limitReached = activeLoanCount >= loanLimit && !isAlreadyBorrowed;

  return (
    <div className="max-w-[960px] mx-auto flex flex-col gap-gutter-lg">
      {/* Contextual Back Header */}
      <header className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-md text-primary hover:bg-surface-container-low font-label text-label-lg transition-colors duration-120"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            arrow_back
          </span>
          <span>Back to Explore Books</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleWishlist(book.id)}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`inline-flex items-center justify-center w-11 h-11 rounded-full border border-outline-variant bg-surface-container-lowest transition-colors duration-120 ${
            isWishlisted ? 'text-error' : 'text-on-surface-variant hover:text-primary'
          }`}
        >
          <span
            className={`material-symbols-outlined text-[20px] ${
              isWishlisted ? 'material-symbols-filled' : ''
            }`}
            aria-hidden="true"
          >
            favorite
          </span>
        </button>
      </header>

      {/* Book Detail Card */}
      <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-gutter-lg lg:p-gutter-xl shadow-[0_2px_12px_rgba(1,45,29,0.05)] grid grid-cols-1 md:grid-cols-12 gap-gutter-xl items-start">
        {/* Book Cover */}
        <div className="md:col-span-4 flex flex-col gap-gutter-md">
          <div className="aspect-[3/4] w-full max-w-[260px] mx-auto rounded-md overflow-hidden border border-outline-variant/50 shadow-[0_6px_20px_rgba(1,45,29,0.10)] bg-surface-container-low">
            <BookCover book={book} />
          </div>
          <div className="p-3 rounded-md bg-surface-container-low text-center">
            <p className="font-label text-label-sm text-on-surface-variant">Shelf Location</p>
            <p className="font-mono text-mono-md text-on-surface mt-0.5">{book.shelfLocation}</p>
          </div>
        </div>

        {/* Metadata & Borrow Action */}
        <div className="md:col-span-8 flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                role="status"
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-label text-label-md ${
                  book.availableCopies > 0
                    ? 'bg-secondary-container text-on-secondary-container'
                    : 'bg-warning-container text-on-warning-container'
                }`}
              >
                <span>
                  {book.availableCopies > 0
                    ? `${book.availableCopies} of ${book.totalCopies} Copies Available`
                    : `0 of ${book.totalCopies} Available · Waitlist Only`}
                </span>
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-surface-container text-on-surface-variant font-label text-label-md">
                {book.category}
              </span>
            </div>

            <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-on-surface mt-1">
              {book.title}
            </h1>
            <p className="font-body text-body-lg text-on-surface-variant">
              By <strong className="font-semibold text-on-surface">{book.author}</strong> ·{' '}
              {book.publisher}
            </p>
          </div>

          {/* Key Attributes Grid */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md p-gutter-md rounded-md bg-surface-container-low border border-outline-variant/40">
            <div>
              <dt className="font-label text-label-sm text-on-surface-variant">ISBN-13</dt>
              <dd className="font-mono text-mono-md text-on-surface mt-0.5 tabular-nums">
                {book.isbn}
              </dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-on-surface-variant">Language</dt>
              <dd className="font-title text-title-md text-on-surface mt-0.5">{book.language}</dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-on-surface-variant">Loan Period</dt>
              <dd className="font-title text-title-md text-on-surface mt-0.5 tabular-nums">
                {book.loanPeriodDays} Days
              </dd>
            </div>
            <div>
              <dt className="font-label text-label-sm text-on-surface-variant">Late Fine</dt>
              <dd className="font-mono text-mono-md text-on-surface mt-0.5 tabular-nums">
                ₹{book.lateFinePerDay} / day
              </dd>
            </div>
          </dl>

          <div className="flex flex-col gap-2">
            <h2 className="font-headline text-headline-sm text-on-surface">About this book</h2>
            <p className="font-body text-body-md text-on-surface-variant text-pretty max-w-prose">
              {book.synopsis}
            </p>
            <p className="font-mono text-mono-md text-on-surface-variant mt-1 tabular-nums">
              {book.edition} · {book.pages} pages
            </p>
          </div>

          {feedback && (
            <div
              role="status"
              className={`p-3.5 rounded-md font-body text-body-md ${
                feedback.type === 'success'
                  ? 'bg-secondary-container text-on-secondary-container'
                  : 'bg-warning-container text-on-warning-container'
              }`}
            >
              {feedback.message}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleBorrowClick}
              disabled={limitReached && !isWaitlistOnly}
              className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-md font-label text-label-lg transition-colors duration-120 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary whitespace-nowrap shrink-0 ${
                isAlreadyBorrowed
                  ? 'bg-primary text-on-primary hover:bg-primary-container'
                  : limitReached && !isWaitlistOnly
                    ? 'bg-surface-container text-on-surface-variant cursor-not-allowed'
                    : isWaitlistOnly
                      ? 'bg-secondary-container text-on-secondary-container hover:bg-surface-variant'
                      : 'bg-secondary text-on-secondary hover:bg-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {isAlreadyBorrowed ? 'check_circle' : 'menu_book'}
              </span>
              <span>
                {isAlreadyBorrowed
                  ? 'Borrowed ✓'
                  : limitReached && !isWaitlistOnly
                    ? `Loan Limit Reached (${activeLoanCount}/${loanLimit})`
                    : isWaitlistOnly
                      ? isWaitlisted
                        ? 'Waitlisted ✓'
                        : 'Join Waitlist'
                      : 'Borrow Book'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('borrowings')}
              className="inline-flex items-center justify-center min-h-[48px] px-5 py-3 rounded-md border border-outline-variant bg-surface-container-lowest text-primary font-label text-label-lg hover:bg-surface-container-low transition-colors duration-120 whitespace-nowrap shrink-0"
            >
              <span>View My Borrowings</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
