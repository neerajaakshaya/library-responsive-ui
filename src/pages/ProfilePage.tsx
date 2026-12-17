import React, { useState } from 'react';
import { BookLanguage, BorrowingRecord, StudentProfile } from '../types/library';
import { LANGUAGES, READING_ACTIVITY_2026 } from '../data/libraryData';
import { AvatarImage } from '../components/AvatarImage';

interface ProfilePageProps {
  profile: StudentProfile;
  borrowings: BorrowingRecord[];
  wishlistCount: number;
  onUpdatePreferredLanguages: (languages: BookLanguage[]) => void;
  onResetLibraryDemo: () => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  profile,
  borrowings,
  wishlistCount,
  onUpdatePreferredLanguages,
  onResetLibraryDemo,
}) => {
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const activeLoans = borrowings.filter((b) => b.status !== 'returned');
  const returnedCount = borrowings.filter((b) => b.status === 'returned').length;
  const totalPagesRead = READING_ACTIVITY_2026.reduce((sum, item) => sum + item.pages, 0);
  const goalProgress = Math.min(100, Math.round((totalPagesRead / profile.readingGoalPages) * 100));

  const toggleLanguage = (lang: BookLanguage) => {
    const exists = profile.preferredLanguages.includes(lang);
    if (exists && profile.preferredLanguages.length === 1) return;
    const next = exists
      ? profile.preferredLanguages.filter((l) => l !== lang)
      : [...profile.preferredLanguages, lang];
    onUpdatePreferredLanguages(next);
  };

  const handleReset = () => {
    onResetLibraryDemo();
    setResetMessage('Library loans, book copy counts, and wishlist restored to initial semester state.');
  };

  return (
    <div className="max-w-[960px] mx-auto flex flex-col gap-gutter-lg">
      <header className="flex flex-col gap-1">
        <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-on-surface">
          My Library Profile
        </h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Student membership details, reading preferences, and borrowing quota.
        </p>
      </header>

      {/* Student Card */}
      <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-gutter-lg lg:p-gutter-xl shadow-[0_2px_12px_rgba(1,45,29,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-lg">
        <div className="flex items-center gap-4">
          <AvatarImage
            src={profile.avatarUrl}
            name={profile.name}
            className="w-16 h-16 rounded-full shrink-0 border-2 border-secondary-container"
          />
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">{profile.name}</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              {profile.program} · {profile.semester} · {profile.college}
            </p>
            <p className="font-mono text-mono-md text-secondary mt-1 tabular-nums">
              Card ID: {profile.cardId} · {profile.email}
            </p>
          </div>
        </div>

        <span className="inline-flex self-start sm:self-center items-center px-3.5 py-1.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-md shrink-0">
          Active Student Member
        </span>
      </section>

      {/* Metrics Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md items-stretch">
        <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-gutter-lg flex flex-col justify-between gap-2">
          <h3 className="font-label text-label-md text-on-surface-variant">Active Loan Quota</h3>
          <p className="font-headline text-headline-lg text-on-surface tabular-nums">
            {activeLoans.length} / {profile.loanLimit}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant">
            {profile.loanLimit - activeLoans.length} slots remaining
          </p>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-gutter-lg flex flex-col justify-between gap-2">
          <h3 className="font-label text-label-md text-on-surface-variant">Annual Reading Goal</h3>
          <p className="font-headline text-headline-lg text-secondary tabular-nums">
            {goalProgress}%
          </p>
          <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
            {totalPagesRead.toLocaleString('en-IN')} /{' '}
            {profile.readingGoalPages.toLocaleString('en-IN')} pages
          </p>
        </article>

        <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-gutter-lg flex flex-col justify-between gap-2">
          <h3 className="font-label text-label-md text-on-surface-variant">Saved &amp; Returned</h3>
          <p className="font-headline text-headline-lg text-on-surface tabular-nums">
            {wishlistCount} / {returnedCount}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant">
            Wishlist titles · Returned books
          </p>
        </article>
      </section>

      {/* Preferred Languages & Data Management */}
      <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
        <div>
          <h3 className="font-headline text-headline-sm text-on-surface">
            Preferred Reading Languages
          </h3>
          <p className="font-body text-body-sm text-on-surface-variant">
            Choose the languages prioritized in your library recommendations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {LANGUAGES.map((lang) => {
            const active = profile.preferredLanguages.includes(lang);
            return (
              <button
                key={lang}
                type="button"
                onClick={() => toggleLanguage(lang)}
                className={`min-h-[40px] px-4 py-1.5 rounded-full font-label text-label-md transition-colors duration-120 ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                {lang}
              </button>
            );
          })}
        </div>

        <div className="pt-4 border-t border-outline-variant/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="font-title text-title-md text-on-surface">Reset Library Session</p>
            <p className="font-body text-body-sm text-on-surface-variant">
              Restore default Fergusson College catalog availability and sample borrowings.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="min-h-[42px] px-4 py-2 rounded-md border border-outline-variant bg-surface-container-lowest text-primary font-label text-label-md hover:bg-surface-container-low transition-colors duration-120 whitespace-nowrap shrink-0"
          >
            Restore Default Data
          </button>
        </div>

        {resetMessage && (
          <p
            role="status"
            className="p-3 rounded-md bg-secondary-container text-on-secondary-container font-body text-body-md"
          >
            {resetMessage}
          </p>
        )}
      </section>
    </div>
  );
};
