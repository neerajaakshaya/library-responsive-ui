import React, { useState } from 'react';
import { Book } from '../types/library';

interface BookCoverProps {
  book: Pick<Book, 'title' | 'author' | 'category' | 'language' | 'coverUrl' | 'coverPalette'>;
  className?: string;
  compact?: boolean;
}

export const BookCover: React.FC<BookCoverProps> = ({ book, className = '', compact = false }) => {
  const [imgError, setImgError] = useState(false);

  if (book.coverUrl && !imgError) {
    return (
      <img
        src={book.coverUrl}
        alt={`${book.title} by ${book.author}`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`w-full h-full flex flex-col justify-between select-none relative overflow-hidden ${
        compact ? 'p-2' : 'p-3.5'
      } ${className}`}
      style={{
        backgroundColor: book.coverPalette.bg,
        color: book.coverPalette.text,
      }}
      aria-label={`${book.title} cover`}
    >
      {/* Subtle book spine groove */}
      <div
        className="absolute inset-y-0 left-0 w-2 opacity-25"
        style={{ backgroundColor: '#000000' }}
        aria-hidden="true"
      />
      <div
        className="relative z-10 flex items-center justify-between gap-1 pl-1.5"
        style={{ color: book.coverPalette.accent }}
      >
        <span className={`${compact ? 'text-[8px]' : 'text-[10px]'} font-label tracking-wide uppercase truncate`}>
          {book.language}
        </span>
      </div>

      <div className="relative z-10 pl-1.5 my-auto">
        <p
          className={`font-headline font-bold leading-tight text-balance ${
            compact ? 'text-[10px] line-clamp-3' : 'text-[15px] line-clamp-4'
          }`}
        >
          {book.title}
        </p>
        {!compact && (
          <div
            className="w-6 h-0.5 mt-2 rounded-full opacity-70"
            style={{ backgroundColor: book.coverPalette.accent }}
            aria-hidden="true"
          />
        )}
      </div>

      <div className="relative z-10 pl-1.5">
        <p
          className={`font-body truncate opacity-85 ${
            compact ? 'text-[8px]' : 'text-[11px]'
          }`}
        >
          {book.author}
        </p>
      </div>
    </div>
  );
};
