import { useEffect, useState } from 'react';
import {
  Book,
  BookCategory,
  BookLanguage,
  BorrowingRecord,
  NavPage,
  StudentProfile,
} from './types/library';
import {
  INITIAL_BOOKS,
  INITIAL_BORROWINGS,
  INITIAL_WISHLIST_IDS,
  STUDENT_PROFILE,
} from './data/libraryData';
import { Sidebar } from './components/Sidebar';
import { MobileNav } from './components/MobileNav';
import { DashboardPage } from './pages/DashboardPage';
import { ExploreBooksPage } from './pages/ExploreBooksPage';
import { BookDetailsPage } from './pages/BookDetailsPage';
import { MyBorrowingsPage } from './pages/MyBorrowingsPage';
import { WishlistPage } from './pages/WishlistPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { ProfilePage } from './pages/ProfilePage';

const STORAGE_KEY = 'booknest_india_state_v1';

interface PersistedLibraryState {
  books: Book[];
  borrowings: BorrowingRecord[];
  wishlistIds: string[];
  waitlistIds: string[];
  profile: StudentProfile;
}

function formatDDMMYYYY(date: Date): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
}

function parseDDMMYYYY(str: string): Date {
  const [dd, mm, yyyy] = str.split('-').map(Number);
  return new Date(yyyy, (mm || 1) - 1, dd || 1);
}

function addDaysDDMMYYYY(str: string, days: number): string {
  const date = parseDDMMYYYY(str);
  date.setDate(date.getDate() + days);
  return formatDDMMYYYY(date);
}

function loadInitialState(): PersistedLibraryState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedLibraryState>;
      if (parsed.books && parsed.borrowings && parsed.profile) {
        return {
          books: parsed.books,
          borrowings: parsed.borrowings,
          wishlistIds: parsed.wishlistIds ?? INITIAL_WISHLIST_IDS,
          waitlistIds: parsed.waitlistIds ?? [],
          profile: parsed.profile,
        };
      }
    }
  } catch {
    // Fallback to initial seeded state
  }
  return {
    books: INITIAL_BOOKS,
    borrowings: INITIAL_BORROWINGS,
    wishlistIds: INITIAL_WISHLIST_IDS,
    waitlistIds: [],
    profile: STUDENT_PROFILE,
  };
}

export default function App() {
  const [state, setState] = useState<PersistedLibraryState>(loadInitialState);
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [previousPage, setPreviousPage] = useState<NavPage>('explore');
  const [selectedBookId, setSelectedBookId] = useState<string>(INITIAL_BOOKS[0].id);
  const [selectedCategory, setSelectedCategory] = useState<BookCategory | 'all'>('all');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const activeLoans = state.borrowings.filter((b) => b.status !== 'returned');
  const activeLoanBookIds = activeLoans.map((b) => b.bookId);

  const handleNavigate = (page: NavPage) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectBook = (bookId: string) => {
    if (activePage !== 'book-details') {
      setPreviousPage(activePage);
    }
    setSelectedBookId(bookId);
    setActivePage('book-details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleWishlist = (bookId: string) => {
    setState((prev) => {
      const exists = prev.wishlistIds.includes(bookId);
      return {
        ...prev,
        wishlistIds: exists
          ? prev.wishlistIds.filter((id) => id !== bookId)
          : [...prev.wishlistIds, bookId],
      };
    });
  };

  const handleToggleWaitlist = (bookId: string) => {
    setState((prev) => {
      const exists = prev.waitlistIds.includes(bookId);
      return {
        ...prev,
        waitlistIds: exists
          ? prev.waitlistIds.filter((id) => id !== bookId)
          : [...prev.waitlistIds, bookId],
      };
    });
  };

  const handleBorrowBook = (bookId: string): { ok: boolean; message: string } => {
    const book = state.books.find((b) => b.id === bookId);
    if (!book) {
      return { ok: false, message: 'Book record could not be found.' };
    }
    if (activeLoans.length >= state.profile.loanLimit) {
      return {
        ok: false,
        message: `You have reached the maximum limit of ${state.profile.loanLimit} active loans. Return a book before borrowing another.`,
      };
    }
    if (activeLoanBookIds.includes(bookId)) {
      return { ok: false, message: 'You already have an active loan for this book.' };
    }
    if (book.availableCopies <= 0) {
      return { ok: false, message: 'No copies are currently available for borrowing.' };
    }

    const today = new Date(2026, 11, 17); // 17-12-2026 matching library calendar
    const issueDate = formatDDMMYYYY(today);
    const pickupDeadline = addDaysDDMMYYYY(issueDate, 1);
    const dueDate = addDaysDDMMYYYY(issueDate, book.loanPeriodDays);

    const newLoan: BorrowingRecord = {
      id: `loan-${Date.now()}`,
      bookId: book.id,
      bookTitle: book.title,
      coverUrl: book.coverUrl,
      issueDate,
      dueDate,
      status: 'issued',
      fineAmount: 0,
      renewCount: 0,
    };

    setState((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === bookId ? { ...b, availableCopies: Math.max(0, b.availableCopies - 1) } : b
      ),
      borrowings: [newLoan, ...prev.borrowings],
    }));

    return {
      ok: true,
      message: `Book reserved for pickup! Collect from Counter 2 before ${pickupDeadline}. Due date will be ${dueDate}.`,
    };
  };

  const handleReturnBook = (loanId: string) => {
    const loan = state.borrowings.find((l) => l.id === loanId);
    if (!loan || loan.status === 'returned') return;

    const returnedDate = '17-12-2026';

    setState((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === loan.bookId
          ? { ...b, availableCopies: Math.min(b.totalCopies, b.availableCopies + 1) }
          : b
      ),
      borrowings: prev.borrowings.map((l) =>
        l.id === loanId
          ? {
              ...l,
              status: 'returned',
              returnedDate,
              finePaid: true,
            }
          : l
      ),
    }));
  };

  const handleRenewLoan = (loanId: string) => {
    setState((prev) => ({
      ...prev,
      borrowings: prev.borrowings.map((l) => {
        if (l.id !== loanId || l.status === 'returned' || l.status === 'overdue') return l;
        return {
          ...l,
          dueDate: addDaysDDMMYYYY(l.dueDate, 7),
          status: 'issued',
          renewCount: l.renewCount + 1,
        };
      }),
    }));
  };

  const handlePayAllFines = () => {
    setState((prev) => ({
      ...prev,
      borrowings: prev.borrowings.map((l) =>
        l.fineAmount > 0 ? { ...l, finePaid: true } : l
      ),
    }));
  };

  const handleSelectCategoryFromDirectory = (category: BookCategory) => {
    setSelectedCategory(category);
    setActivePage('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdatePreferredLanguages = (languages: BookLanguage[]) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        preferredLanguages: languages,
      },
    }));
  };

  const handleResetLibraryDemo = () => {
    const fresh: PersistedLibraryState = {
      books: INITIAL_BOOKS,
      borrowings: INITIAL_BORROWINGS,
      wishlistIds: INITIAL_WISHLIST_IDS,
      waitlistIds: [],
      profile: STUDENT_PROFILE,
    };
    setState(fresh);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const selectedBook = state.books.find((b) => b.id === selectedBookId) ?? state.books[0];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface text-on-surface">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        activeBorrowingsCount={activeLoans.length}
        wishlistCount={state.wishlistIds.length}
        profile={state.profile}
      />

      <main className="flex-1 min-w-0 px-gutter-md py-gutter-lg lg:px-gutter-xl lg:py-gutter-xl pb-24 lg:pb-gutter-xl">
        {activePage === 'dashboard' && (
          <DashboardPage
            profile={state.profile}
            books={state.books}
            borrowings={state.borrowings}
            onNavigate={handleNavigate}
            onSelectBook={handleSelectBook}
          />
        )}

        {activePage === 'explore' && (
          <ExploreBooksPage
            books={state.books}
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
            wishlistIds={state.wishlistIds}
            activeLoanBookIds={activeLoanBookIds}
            waitlistBookIds={state.waitlistIds}
            onToggleWishlist={handleToggleWishlist}
            onSelectBook={handleSelectBook}
          />
        )}

        {activePage === 'book-details' && selectedBook && (
          <BookDetailsPage
            key={selectedBook.id}
            book={selectedBook}
            isWishlisted={state.wishlistIds.includes(selectedBook.id)}
            isAlreadyBorrowed={activeLoanBookIds.includes(selectedBook.id)}
            isWaitlisted={state.waitlistIds.includes(selectedBook.id)}
            activeLoanCount={activeLoans.length}
            loanLimit={state.profile.loanLimit}
            onBack={() => handleNavigate(previousPage === 'book-details' ? 'explore' : previousPage)}
            onToggleWishlist={handleToggleWishlist}
            onBorrowBook={handleBorrowBook}
            onToggleWaitlist={handleToggleWaitlist}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'borrowings' && (
          <MyBorrowingsPage
            borrowings={state.borrowings}
            onReturnBook={handleReturnBook}
            onRenewLoan={handleRenewLoan}
            onPayAllFines={handlePayAllFines}
            onSelectBook={handleSelectBook}
          />
        )}

        {activePage === 'wishlist' && (
          <WishlistPage
            books={state.books}
            wishlistIds={state.wishlistIds}
            activeLoanBookIds={activeLoanBookIds}
            onToggleWishlist={handleToggleWishlist}
            onSelectBook={handleSelectBook}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'categories' && (
          <CategoriesPage
            books={state.books}
            onSelectCategory={handleSelectCategoryFromDirectory}
          />
        )}

        {activePage === 'profile' && (
          <ProfilePage
            profile={state.profile}
            borrowings={state.borrowings}
            wishlistCount={state.wishlistIds.length}
            onUpdatePreferredLanguages={handleUpdatePreferredLanguages}
            onResetLibraryDemo={handleResetLibraryDemo}
          />
        )}
      </main>

      <MobileNav
        activePage={activePage}
        onNavigate={handleNavigate}
        activeBorrowingsCount={activeLoans.length}
      />
    </div>
  );
}
