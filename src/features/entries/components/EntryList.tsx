import { ReactNode } from "react";
import Loader from "@/components/ui/loader";
import EmptyState from "@/components/ui/emptyState";
import ErrorState from "@/components/ui/errorState";
import { LoadError } from "@/lib/errors";
import { formatNaira } from "@/lib/format";

export type Column<T> = {
  header: string;
  cell: (item: T) => ReactNode;
  className?: string;
};

type Props<T> = {
  title: string;
  items: T[];
  getKey: (item: T) => string;
  columns: Column<T>[];
  renderCard: (item: T) => ReactNode;
  renderActions: (item: T) => ReactNode;
  isLoading: boolean;
  loadError: LoadError;
  what: string;
  empty: { icon: ReactNode; title: string; description: string };
  hasMore: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
};

export default function EntryList<T>({
  title,
  items,
  getKey,
  columns,
  renderCard,
  renderActions,
  isLoading,
  loadError,
  what,
  empty,
  hasMore,
  isLoadingMore,
  onLoadMore,
}: Props<T>) {
  return (
    <div className="space-y-section bg-gray-100 p-card">
      <div className="border border-gray-200 bg-white rounded-3xl">
        <div className="p-card space-y-stack">
          <p className="text-black-800 font-medium">{title}</p>
          {isLoading ? (
            <Loader />
          ) : loadError.failed ? (
            <ErrorState
              what={what}
              error={loadError.error}
              onRetry={loadError.retry}
              isRetrying={loadError.isRetrying}
            />
          ) : items.length === 0 ? (
            <EmptyState
              icon={empty.icon}
              title={empty.title}
              description={empty.description}
            />
          ) : (
            <>
              {/* Mobile*/}
              <ul className="space-y-stack lg:hidden">
                {items.map((item) => (
                  <li
                    key={getKey(item)}
                    className="p-3 sm:p-4 bg-gray-100 border border-gray-200 rounded-2xl flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0 flex-1">{renderCard(item)}</div>
                    <div className="shrink-0">{renderActions(item)}</div>
                  </li>
                ))}
              </ul>

              {/* Desktop */}
              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-gray-500 border-b border-gray-200">
                      {columns.map((column) => (
                        <th
                          key={column.header}
                          scope="col"
                          className="font-medium py-stack px-3"
                        >
                          {column.header}
                        </th>
                      ))}
                      <th scope="col" className="w-10 py-stack px-3">
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr
                        key={getKey(item)}
                        className="border-b border-gray-100 last:border-0 hover:bg-gray-100/60"
                      >
                        {columns.map((column) => (
                          <td
                            key={column.header}
                            className={`py-stack px-3 text-black-800 ${column.className ?? ""}`}
                          >
                            {column.cell(item)}
                          </td>
                        ))}
                        <td className="py-stack px-3 text-right">
                          {renderActions(item)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {hasMore && (
                <div className="flex justify-center pt-2">
                  <button
                    onClick={onLoadMore}
                    disabled={isLoadingMore}
                    className="text-sm font-medium text-primary-600 hover:text-primary-700 px-4 py-2"
                  >
                    {isLoadingMore ? "Loading..." : "Show more"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
