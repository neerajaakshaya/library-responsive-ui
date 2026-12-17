export type NavPage =
  | 'dashboard'
  | 'explore'
  | 'book-details'
  | 'borrowings'
  | 'wishlist'
  | 'categories'
  | 'profile';

export type BookLanguage = 'English' | 'Hindi' | 'Telugu' | 'Tamil';

export type BookCategory =
  | 'Programming'
  | 'Computer Science'
  | 'Mathematics'
  | 'Science'
  | 'Fiction'
  | 'History'
  | 'Competitive Exams';

export interface Book {
  id: string;
  title: string;
  author: string;
  publisher: string;
  isbn: string;
  category: BookCategory;
  language: BookLanguage;
  availableCopies: number;
  totalCopies: number;
  shelfLocation: string;
  loanPeriodDays: number;
  lateFinePerDay: number;
  coverUrl?: string;
  coverPalette: {
    bg: string;
    accent: string;
    text: string;
  };
  synopsis: string;
  pages: number;
  edition: string;
  popularityRank: number;
  isRecommended?: boolean;
}

export type BorrowingStatus = 'due_soon' | 'issued' | 'overdue' | 'returned';

export interface BorrowingRecord {
  id: string;
  bookId: string;
  bookTitle: string;
  coverUrl?: string;
  issueDate: string; // DD-MM-YYYY
  dueDate: string; // DD-MM-YYYY
  returnedDate?: string; // DD-MM-YYYY
  status: BorrowingStatus;
  overdueDays?: number;
  fineAmount: number;
  finePaid?: boolean;
  renewCount: number;
}

export interface MonthlyReadingPoint {
  month: string;
  pages: number;
  barHeightPercent: number;
  highlight?: 'primary' | 'secondary' | 'secondary-soft' | 'neutral';
}

export interface StudentProfile {
  name: string;
  firstName: string;
  program: string;
  semester: string;
  college: string;
  campusAddress: string;
  cardId: string;
  email: string;
  avatarUrl: string;
  loanLimit: number;
  preferredLanguages: BookLanguage[];
  readingGoalPages: number;
}
