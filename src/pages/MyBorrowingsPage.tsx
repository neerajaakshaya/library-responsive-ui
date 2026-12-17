import React, { useMemo, useState } from 'react';
import { BorrowingRecord } from '../types/library';

interface MyBorrowingsPageProps {
  borrowings: BorrowingRecord[];
  onReturnBook: (loanId: string) => void;
  onRenewLoan: (loanId: string) => void;
  onPayAllFines: () => void;
  onSelectBook: (bookId: string) => void;
}

type BorrowingTab = 'all' | 'active' | 'overdue' | 'returned';

export const MyBorrowingsPage: React.FC<MyBorrowingsPageProps> = ({
  borrowings,
  onReturnBook,
  onRenewLoan,
  onPayAllFines,
  onSelectBook,
}) => {
  const [activeTab, setActiveTab] = useState<BorrowingTab>('all');
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const totalPendingFine = useMemo(
    () =>
      borrowings.reduce(
        (sum, item) => sum + (item.finePaid || item.status === 'returned' ? 0 : item.fineAmount),
        0
      ),
    [borrowings]
  );

  const filteredRecords = useMemo(() => {
    if (activeTab === 'active') return borrowings.filter((b) => b.status === 'issued' || b.status === 'due_soon');
    if (activeTab === 'overdue') return borrowings.filter((b) => b.status === 'overdue');
    if (activeTab === 'returned') return borrowings.filter((b) => b.status === 'returned');
    return borrowings;
  }, [borrowings, activeTab]);

  const handleReturn = (loan: BorrowingRecord) => {
    onReturnBook(loan.id);
    setActionMessage(
      loan.fineAmount > 0 && !loan.finePaid
        ? `Returned "${loan.bookTitle}". Pending ₹${loan.fineAmount} overdue fine settled at return.`
        : `Returned "${loan.bookTitle}" to Fergusson College Central Library.`
    );
  };

  const handleRenew = (loan: BorrowingRecord) => {
    onRenewLoan(loan.id);
    setActionMessage(`Renewed "${loan.bookTitle}" by 7 days.`);
  };

  const handlePayFines = () => {
    onPayAllFines();
    setActionMessage(`All pending library fines (₹${totalPendingFine}) marked as paid.`);
  };

  const getStatusBadge = (loan: BorrowingRecord) => {
    if (loan.status === 'due_soon') {
      return {
        label: 'Due Soon',
        className: 'bg-warning-container text-on-warning-container',
      };
    }
    if (loan.status === 'issued') {
      return {
        label: 'Issued',
        className: 'bg-secondary-container text-on-secondary-container',
      };
    }
    if (loan.status === 'overdue') {
      return {
        label: `Overdue (${loan.overdueDays ?? 1} days)`,
        className: 'bg-error-container text-on-error-container',
      };
    }
    return {
      label: 'Returned',
      className: 'bg-surface-container text-on-surface-variant',
    };
  };

  const tabs: Array<{ id: BorrowingTab; label: string; count: number }> = [
    { id: 'all', label: 'All Records', count: borrowings.length },
    {
      id: 'active',
      label: 'Active Loans',
      count: borrowings.filter((b) => b.status === 'issued' || b.status === 'due_soon').length,
    },
    {
      id: 'overdue',
      label: 'Overdue',
      count: borrowings.filter((b) => b.status === 'overdue').length,
    },
    {
      id: 'returned',
      label: 'Returned',
      count: borrowings.filter((b) => b.status === 'returned').length,
    },
  ];

  return (
    <div className="max-w-[1120px] mx-auto flex flex-col gap-gutter-lg">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-on-surface">
            My Borrowings &amp; History
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Track issued books, due dates (DD-MM-YYYY), and overdue fines in ₹.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-container-lowest border border-outline-variant/60">
            <span className="font-label text-label-md text-on-surface-variant">
              Total Pending Fine:
            </span>
            <span
              className={`font-mono text-title-md font-semibold tabular-nums ${
                totalPendingFine > 0 ? 'text-error' : 'text-secondary'
              }`}
            >
              ₹{totalPendingFine}
            </span>
          </div>

          {totalPendingFine > 0 && (
            <button
              type="button"
              onClick={handlePayFines}
              className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-container transition-colors duration-120 whitespace-nowrap shrink-0"
            >
              Pay Fine (₹{totalPendingFine})
            </button>
          )}
        </div>
      </header>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter borrowings">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-2 min-h-[40px] px-4 py-1.5 rounded-full font-label text-label-md transition-colors duration-120 whitespace-nowrap shrink-0 ${
              activeTab === tab.id
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
            }`}
          >
            <span>{tab.label}</span>
            <span className="font-mono text-label-sm tabular-nums opacity-85">{tab.count}</span>
          </button>
        ))}
      </div>

      {actionMessage && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 p-3.5 rounded-md bg-secondary-container text-on-secondary-container font-body text-body-md"
        >
          <span>{actionMessage}</span>
          <button
            type="button"
            onClick={() => setActionMessage(null)}
            className="font-label text-label-md underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {filteredRecords.length === 0 ? (
        <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-gutter-xl text-center flex flex-col items-center gap-2">
          <span className="material-symbols-outlined text-[36px] text-on-surface-variant" aria-hidden="true">
            menu_book
          </span>
          <h2 className="font-headline text-headline-sm text-on-surface">No records in this view</h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Switch tabs or explore the library catalog to borrow a new book.
          </p>
        </section>
      ) : (
        <>
          {/* Desktop Table */}
          <section
            aria-label="Borrowing history table"
            className="hidden md:block w-full overflow-x-auto rounded-lg border border-outline-variant/60 bg-surface-container-lowest shadow-[0_2px_12px_rgba(1,45,29,0.05)]"
          >
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant/60">
                <tr>
                  <th scope="col" className="px-4 py-3.5 font-label text-label-md text-on-surface-variant">
                    Book Name
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-label text-label-md text-on-surface-variant">
                    Issue Date
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-label text-label-md text-on-surface-variant">
                    Due Date
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-label text-label-md text-on-surface-variant">
                    Return Status
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3.5 font-label text-label-md text-on-surface-variant text-right"
                  >
                    Overdue Fine (₹)
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3.5 font-label text-label-md text-on-surface-variant text-right"
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40">
                {filteredRecords.map((loan) => {
                  const badge = getStatusBadge(loan);
                  const effectiveFine =
                    loan.finePaid || loan.status === 'returned' ? 0 : loan.fineAmount;

                  return (
                    <tr
                      key={loan.id}
                      className="hover:bg-surface-container-low/60 transition-colors duration-120"
                    >
                      <td className="px-4 py-4">
                        <button
                          type="button"
                          onClick={() => onSelectBook(loan.bookId)}
                          className="font-title text-title-md text-on-surface hover:text-secondary transition-colors text-left"
                        >
                          {loan.bookTitle}
                        </button>
                      </td>
                      <td className="px-4 py-4 font-mono text-mono-md text-on-surface-variant tabular-nums">
                        {loan.issueDate}
                      </td>
                      <td className="px-4 py-4 font-mono text-mono-md text-on-surface-variant tabular-nums">
                        {loan.dueDate}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full font-label text-label-sm whitespace-nowrap ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td
                        className={`px-4 py-4 font-mono text-mono-md text-right tabular-nums ${
                          effectiveFine > 0 ? 'text-error font-semibold' : 'text-on-surface'
                        }`}
                      >
                        ₹{effectiveFine}
                      </td>
                      <td className="px-4 py-4 text-right">
                        {loan.status === 'returned' ? (
                          <span className="font-body text-body-sm text-on-surface-variant">
                            {loan.returnedDate ? `Returned ${loan.returnedDate}` : 'Completed'}
                          </span>
                        ) : (
                          <div className="inline-flex items-center justify-end gap-2">
                            {loan.status !== 'overdue' && loan.renewCount < 1 && (
                              <button
                                type="button"
                                onClick={() => handleRenew(loan)}
                                className="min-h-[34px] px-3 rounded-md border border-outline-variant bg-surface-container-lowest text-primary font-label text-label-md hover:bg-surface-container-low transition-colors duration-120 whitespace-nowrap"
                              >
                                Renew (+7d)
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleReturn(loan)}
                              className="min-h-[34px] px-3 rounded-md bg-secondary text-on-secondary font-label text-label-md hover:bg-primary transition-colors duration-120 whitespace-nowrap"
                            >
                              Return
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>

          {/* Mobile-Friendly Cards */}
          <section aria-label="Borrowing history cards" className="md:hidden flex flex-col gap-gutter-md">
            {filteredRecords.map((loan) => {
              const badge = getStatusBadge(loan);
              const effectiveFine =
                loan.finePaid || loan.status === 'returned' ? 0 : loan.fineAmount;

              return (
                <article
                  key={loan.id}
                  className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-gutter-md flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectBook(loan.bookId)}
                      className="font-title text-title-md text-on-surface text-left"
                    >
                      {loan.bookTitle}
                    </button>
                    <span
                      className={`inline-flex shrink-0 items-center px-2.5 py-1 rounded-full font-label text-label-sm ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                  <dl className="grid grid-cols-3 gap-2 pt-2 border-t border-outline-variant/40">
                    <div>
                      <dt className="font-label text-label-sm text-on-surface-variant">Issued</dt>
                      <dd className="font-mono text-mono-md text-on-surface tabular-nums">
                        {loan.issueDate}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-label text-label-sm text-on-surface-variant">Due</dt>
                      <dd className="font-mono text-mono-md text-on-surface tabular-nums">
                        {loan.dueDate}
                      </dd>
                    </div>
                    <div className="text-right">
                      <dt className="font-label text-label-sm text-on-surface-variant">Fine</dt>
                      <dd
                        className={`font-mono text-mono-md tabular-nums ${
                          effectiveFine > 0 ? 'text-error font-semibold' : 'text-on-surface'
                        }`}
                      >
                        ₹{effectiveFine}
                      </dd>
                    </div>
                  </dl>
                  {loan.status !== 'returned' && (
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-outline-variant/40">
                      {loan.status !== 'overdue' && loan.renewCount < 1 && (
                        <button
                          type="button"
                          onClick={() => handleRenew(loan)}
                          className="min-h-[40px] px-3.5 rounded-md border border-outline-variant bg-surface-container-lowest text-primary font-label text-label-md"
                        >
                          Renew (+7d)
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleReturn(loan)}
                        className="min-h-[40px] px-4 rounded-md bg-secondary text-on-secondary font-label text-label-md"
                      >
                        Return Book
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        </>
      )}
    </div>
  );
};
