export const TRANSACTION_PAGE_SIZES = [5, 10, 20, 30, 50, 100] as const;

export type TransactionPageSize = (typeof TRANSACTION_PAGE_SIZES)[number];

export type TransactionPagination = {
  page: number;
  pageSize: TransactionPageSize;
  search: string;
  selectedDate?: string;
  dateFrom: string;
  dateTo: string;
};

type PaginationQuery = {
  page?: string | string[];
  pageSize?: string | string[];
  search?: string | string[];
  date?: string | string[];
  from?: string | string[];
  to?: string | string[];
};

function singleValue(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

function validDateValue(value: string | undefined) {
  if (!value || !/^(?!0000)\d{4}-\d{2}-\d{2}$/u.test(value)) return "";
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) &&
    date.toISOString().slice(0, 10) === value
    ? value
    : "";
}

export function parseTransactionPagination(
  query: PaginationQuery,
  defaultDate?: string,
): TransactionPagination {
  const rawPage = singleValue(query.page);
  const parsedPage =
    rawPage && /^[1-9]\d*$/u.test(rawPage) ? Number(rawPage) : 1;
  const page = Number.isSafeInteger(parsedPage) ? parsedPage : 1;
  const rawPageSize = Number(singleValue(query.pageSize));
  const pageSize = TRANSACTION_PAGE_SIZES.includes(
    rawPageSize as TransactionPageSize,
  )
    ? (rawPageSize as TransactionPageSize)
    : 10;
  const search = (singleValue(query.search) ?? "")
    .normalize("NFC")
    .trim()
    .replace(/\s+/gu, " ")
    .slice(0, 100);
  const today = validDateValue(defaultDate);
  const date = validDateValue(singleValue(query.date));
  const selectedDate = date && (!today || date <= today) ? date : today;
  const from = validDateValue(singleValue(query.from));
  const to = validDateValue(singleValue(query.to));
  const hasRange =
    (from || to) &&
    !(from && to && from > to) &&
    !(today && (from > today || to > today)) &&
    (!query.from || from) &&
    (!query.to || to);

  return {
    page,
    pageSize,
    search,
    ...(selectedDate ? { selectedDate } : {}),
    dateFrom: hasRange ? from : selectedDate,
    dateTo: hasRange ? to : selectedDate,
  };
}

export function transactionPageHref(
  workspaceId: string,
  page: number,
  pageSize: number,
  filters: Pick<
    TransactionPagination,
    "search" | "selectedDate" | "dateFrom" | "dateTo"
  >,
) {
  const query = new URLSearchParams({
    workspaceId,
    page: page.toString(),
    pageSize: pageSize.toString(),
  });
  if (filters.search) query.set("search", filters.search);
  if (filters.selectedDate) query.set("date", filters.selectedDate);
  if (
    filters.dateFrom !== filters.selectedDate ||
    filters.dateTo !== filters.selectedDate
  ) {
    if (filters.dateFrom) query.set("from", filters.dateFrom);
    if (filters.dateTo) query.set("to", filters.dateTo);
  }
  return `/transactions?${query.toString()}`;
}

export function buildTransactionPageMeta(
  totalCount: number,
  pagination: Pick<TransactionPagination, "page" | "pageSize">,
) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pagination.pageSize));
  const page = Math.min(pagination.page, totalPages);

  return {
    page,
    pageSize: pagination.pageSize,
    totalCount,
    totalPages,
    from: totalCount === 0 ? 0 : (page - 1) * pagination.pageSize + 1,
    to: Math.min(page * pagination.pageSize, totalCount),
  };
}
