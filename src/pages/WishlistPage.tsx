import React from 'react';
import { Book, NavPage } from '../types/library';
import { BookCover } from '../components/BookCover';

interface WishlistPageProps {
  books: Book[];
  wishlistIds: string[];
  activeLoanBookIds: string[];
  onToggleWishlist: (bookId: string) => void;
  onSelectBook: (bookId: string) => void;
  onNavigate: (page: NavPage) => void;
}

export const WishlistPage: React.FC<WishlistPageProps> = ({
  books,
  wishlistIds,
  activeLoanBookIds,
  onToggleWishlist,
  onSelectBook,
  onNavigate,
}) => {
  const savedBooks = books.filter((book) => wishlistIds.includes(book.id));

  return (
    <div className="max-w-[1120px] mx-auto flex flex-col gap-gutter-lg">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-on-surface">
            Saved Wishlist
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Keep track of academic references and Indian literature titles to borrow next.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('explore')}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-md bg-secondary text-on-secondary font-label text-label-lg hover:bg-primary transition-colors duration-120 whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            explore
          </span>
          <span>Explore Catalog</span>
        </button>
      </header>

      {savedBooks.length === 0 ? (
        <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-gutter-xl text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-[40px] text-on-surface-variant" aria-hidden="true">
            favorite
          </span>
          <h2 className="font-headline text-headline-sm text-on-surface">Your wishlist is empty</h2>
          <p className="font-body text-body-md text-on-surface-variant max-w-md">
            Tap the heart icon on any book in Explore Books or Book Details to save it here for
            quick access later.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="mt-2 min-h-[44px] px-5 py-2.5 rounded-md bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors duration-120"
          >
            Browse Books
          </button>
        </section>
      ) : (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md lg:gap-gutter-lg items-stretch">
          {savedBooks.map((book) => {
            const isBorrowed = activeLoanBookIds.includes(book.id);

            return (
              <article
                key={book.id}
                className="h-full bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-gutter-md shadow-[0_2px_12px_rgba(1,45,29,0.05)] flex flex-col justify-between gap-gutter-md"
              >
                <div className="flex gap-gutter-md">
                  <button
                    type="button"
                    onClick={() => onSelectBook(book.id)}
                    className="w-24 h-32 rounded bg-surface-container-low overflow-hidden shrink-0 block"
                  >
                    <BookCover book={book} />
                  </button>
                  <div className="flex flex-col gap-1 min-w-0 flex-1">
                    <span className="font-label text-label-sm text-secondary">
                      {book.category} · {book.language}
                    </span>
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
                      {book.shelfLocation}
                    </p>
                  </div>
                </div>

                <footer className="pt-3 border-t border-outline-variant/40 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(book.id)}
                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-md border border-outline-variant text-on-surface-variant hover:text-error hover:border-error/40 font-label text-label-md transition-colors duration-120"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      delete
                    </span>
                    <span>Remove</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectBook(book.id)}
                    className="inline-flex items-center justify-center min-h-[38px] px-4 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-container transition-colors duration-120"
                  >
                    {isBorrowed ? 'Issued to You' : 'View & Borrow'}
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
