import { randomUUID } from "node:crypto";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowLeftRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ReceiptText,
  Search,
  X,
} from "lucide-react";
import { listActiveAccountOptions } from "@/modules/accounts/service";
import { listActiveCategoryOptions } from "@/modules/categories/service";
import {
  getTransactionHistorySummary,
  listRecentTransactionsForSuggestions,
  listTransactionPage,
} from "@/modules/transactions/service";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TransactionForm } from "@/components/transaction-form";
import { DeleteTransactionButton } from "@/components/delete-transaction-button";
import { TransactionActions } from "@/components/transaction-actions";
import { ReceiptScanPanel } from "@/components/receipt-scan-panel";
import { RecurringTransactionsSection } from "@/components/recurring-transactions-section";
import { TransactionViewTabs } from "@/components/transaction-view-tabs";
import { Button } from "@/components/ui/button";
import type { WorkspaceAccess } from "@/modules/workspaces/service";
import { buildTransactionSuggestions } from "@/modules/transactions/suggestions";
import {
  transactionPageHref,
  type TransactionPagination,
} from "@/modules/transactions/pagination";
import { TransactionCalendar } from "@/components/transaction-calendar";
import { TransactionPageSizeControl } from "@/components/transaction-page-size-control";
import { TransactionCategoryIcon } from "@/components/transaction-category-icon";
import { AutomationGuideDialog } from "@/components/automation-guide-dialog";
import { CreateTransactionDialog } from "@/components/create-transaction-dialog";
import { getActiveReceiptDraft } from "@/modules/receipts/service";
import { receiptDraftView } from "@/modules/receipts/form-state";
import { SensitiveAmount } from "@/components/amount-privacy";
import { TransactionTools } from "@/components/transaction-tools";

const messages: Record<string, string> = {
  "transaction-invalid":
    "Periksa judul, jenis, nominal, tanggal, akun, dan kategori.",
  "transaction-future": "Tanggal transaksi tidak boleh berada di masa depan.",
  "transaction-shape":
    "Kombinasi akun dan kategori tidak sesuai jenis transaksi.",
  "transaction-account": "Akun tidak tersedia atau sudah diarsipkan.",
  "transaction-before-account":
    "Tanggal transaksi mendahului tanggal mulai akun.",
  "transaction-category": "Kategori tidak sesuai atau sudah diarsipkan.",
  "transaction-idempotency": "Permintaan duplikat memiliki isi yang berbeda.",
  "transaction-conflict":
    "Transaksi sudah berubah. Muat ulang lalu coba kembali.",
  "transaction-failed": "Transaksi belum dapat disimpan.",
  "transaction-created": "Transaksi berhasil disimpan.",
  "transaction-updated": "Transaksi berhasil diperbarui.",
  "transaction-deleted":
    "Transaksi berhasil dihapus dan saldo telah diperbarui.",
  "receipt-submitted":
    "Draf struk telah diperiksa dan disimpan sebagai satu pengeluaran.",
};

const typeDetails = {
  income: { label: "Pemasukan", sign: "+" },
  expense: { label: "Pengeluaran", sign: "−" },
  transfer: { label: "Transfer", sign: "" },
} as const;

function rupiah(value: bigint) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

function dateValue(date: Date) {
  return date.toISOString().slice(0, 10);
}

function displayDate(date: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function historyDateLabel({ dateFrom, dateTo }: TransactionPagination) {
  if (!dateFrom && !dateTo) return "Seluruh riwayat";
  if (!dateFrom) return `Hingga ${displayDate(new Date(dateTo))}`;
  if (!dateTo) return `Sejak ${displayDate(new Date(dateFrom))}`;
  const start = displayDate(new Date(dateFrom));
  return dateFrom === dateTo
    ? start
    : `${start} – ${displayDate(new Date(dateTo))}`;
}

export async function TransactionsSection({
  access,
  today,
  error,
  success,
  view = "history",
  pagination,
  openCreateTransaction = false,
  openReceiptScan = false,
}: {
  access: WorkspaceAccess;
  today: Date;
  error?: string;
  success?: string;
  view?: "history" | "reminders";
  pagination: TransactionPagination;
  openCreateTransaction?: boolean;
  openReceiptScan?: boolean;
}) {
  if (view === "reminders") {
    return (
      <RecurringTransactionsSection
        access={access}
        today={today}
        error={error}
        success={success}
      />
    );
  }

  const todayDate = dateValue(today);
  const selectedDate = pagination.selectedDate || todayDate;
  const selectedDateValue = new Date(`${selectedDate}T00:00:00.000Z`);
  const previousDate = dateValue(
    new Date(selectedDateValue.getTime() - 24 * 60 * 60 * 1000),
  );
  const nextDate = dateValue(
    new Date(selectedDateValue.getTime() + 24 * 60 * 60 * 1000),
  );
  const canGoForward = selectedDate < todayDate;

  const [
    accounts,
    categories,
    transactionPage,
    summary,
    suggestionSource,
    activeReceiptDraft,
  ] = await Promise.all([
    listActiveAccountOptions(access.workspaceId),
    listActiveCategoryOptions(access.workspaceId),
    listTransactionPage(access.workspaceId, pagination),
    getTransactionHistorySummary(access.workspaceId, pagination),
    listRecentTransactionsForSuggestions(access.workspaceId),
    access.role !== "viewer"
      ? getActiveReceiptDraft({ ...access, today })
      : Promise.resolve(null),
  ]);
  const transactions = transactionPage.items;
  const suggestions = buildTransactionSuggestions(suggestionSource);
  const status = error ?? success;
  const hasSearch = Boolean(pagination.search);
  const isToday = selectedDate === todayDate;
  const hasRangeFilter =
    pagination.dateFrom !== selectedDate || pagination.dateTo !== selectedDate;
  const hasFilters = hasSearch || !isToday || hasRangeFilter;
  const dateLabel = historyDateLabel(pagination);

  return (
    <div className="transactions-v2 space-y-4 sm:space-y-5">
      {access.role === "viewer" && (
        <TransactionViewTabs
          workspaceId={access.workspaceId}
          current="history"
        />
      )}
      {status && messages[status] && (
        <p
          role={error ? "alert" : "status"}
          className={
            error
              ? "rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
              : "rounded-lg bg-secondary p-3 text-sm"
          }
        >
          {messages[status]}
        </p>
      )}
      {access.role !== "viewer" && (
        <TransactionTools
          leading={
            <TransactionViewTabs
              workspaceId={access.workspaceId}
              current="history"
            />
          }
          scanDescription={
            activeReceiptDraft
              ? activeReceiptDraft.sourceKind === "ios_shortcut"
                ? "Draf privat dari iPhone siap diperiksa"
                : "Draf privat hasil OCR siap diperiksa"
              : undefined
          }
          defaultOpen={Boolean(activeReceiptDraft) || openReceiptScan}
          focusScanOnMount={openReceiptScan}
          createAction={
            <CreateTransactionDialog
              workspaceId={access.workspaceId}
              accounts={accounts}
              categories={categories}
              idempotencyKey={randomUUID()}
              defaultDate={todayDate}
              suggestions={suggestions}
              defaultOpen={openCreateTransaction}
              timeZone={access.timezone}
            />
          }
          scanContent={
            <ReceiptScanPanel
              compact
              workspaceId={access.workspaceId}
              accounts={accounts}
              categories={categories
                .filter((category) => category.type === "expense")
                .map(({ id, name }) => ({ id, name }))}
              suggestions={suggestions}
              timeZone={access.timezone}
              initialState={
                activeReceiptDraft
                  ? receiptDraftView(activeReceiptDraft)
                  : undefined
              }
            />
          }
        />
      )}
      <section
        aria-labelledby="transaction-summary-title"
        className="rounded-2xl border bg-card p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div aria-live="polite" aria-atomic="true">
            <h2
              id="transaction-summary-title"
              className="font-semibold tracking-[-0.02em]"
            >
              {hasRangeFilter ? "Ringkasan periode" : "Ringkasan harian"}
            </h2>
            {hasRangeFilter && (
              <p className="mt-1 text-sm text-muted-foreground">{dateLabel}</p>
            )}
          </div>
          <div className="flex w-full items-center gap-2 lg:w-auto">
            {selectedDate === "0001-01-01" ? (
              <Button
                variant="outline"
                size="icon"
                className="size-11 rounded-xl"
                disabled
                aria-label="Tanggal sebelumnya tidak tersedia"
              >
                <ChevronLeft aria-hidden="true" />
              </Button>
            ) : (
              <Button
                asChild
                variant="outline"
                size="icon"
                className="size-11 rounded-xl"
              >
                <Link
                  scroll={false}
                  href={transactionPageHref(
                    access.workspaceId,
                    1,
                    transactionPage.pageSize,
                    {
                      search: pagination.search,
                      selectedDate: previousDate,
                      dateFrom: previousDate,
                      dateTo: previousDate,
                    },
                  )}
                  aria-label="Lihat transaksi satu hari sebelumnya"
                  title="Hari sebelumnya"
                >
                  <ChevronLeft aria-hidden="true" />
                </Link>
              </Button>
            )}
            <TransactionCalendar
              key={access.workspaceId}
              workspaceId={access.workspaceId}
              today={todayDate}
              selectedDate={selectedDate}
              dateLabel={dateLabel}
              pagination={pagination}
            />
            {canGoForward ? (
              <Button
                asChild
                variant="outline"
                size="icon"
                className="size-11 rounded-xl"
              >
                <Link
                  scroll={false}
                  href={transactionPageHref(
                    access.workspaceId,
                    1,
                    transactionPage.pageSize,
                    {
                      search: pagination.search,
                      selectedDate: nextDate,
                      dateFrom: nextDate,
                      dateTo: nextDate,
                    },
                  )}
                  aria-label="Lihat transaksi satu hari berikutnya"
                  title="Hari berikutnya"
                >
                  <ChevronRight aria-hidden="true" />
                </Link>
              </Button>
            ) : (
              <Button
                variant="outline"
                size="icon"
                className="size-11 rounded-xl"
                disabled
                aria-label="Tanggal berikutnya belum tersedia"
                title="Tanggal berikutnya belum tersedia"
              >
                <ChevronRight aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          <div className="min-w-0 rounded-xl border bg-muted/20 p-3 sm:p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Pemasukan
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold tabular-nums text-primary sm:text-base">
              <ArrowDownRight className="size-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0 break-words">
                <SensitiveAmount>{rupiah(summary.income)}</SensitiveAmount>
              </span>
            </p>
          </div>
          <div className="min-w-0 rounded-xl border bg-muted/20 p-3 sm:p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Pengeluaran
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold tabular-nums text-destructive sm:text-base">
              <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0 break-words">
                <SensitiveAmount>{rupiah(summary.expense)}</SensitiveAmount>
              </span>
            </p>
          </div>
          <div className="min-w-0 rounded-xl border bg-muted/20 p-3 sm:p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Transfer internal
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold tabular-nums sm:text-base">
              <ArrowLeftRight
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <span className="min-w-0 break-words">
                <SensitiveAmount>{rupiah(summary.transfer)}</SensitiveAmount>
              </span>
            </p>
          </div>
          <div className="min-w-0 rounded-xl border bg-muted/20 p-3 sm:p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Transaksi tercatat
            </p>
            <p className="mt-1 text-sm font-semibold tabular-nums sm:text-base">
              {summary.count}
              <span className="ml-1 font-normal text-muted-foreground">
                transaksi
              </span>
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          {hasSearch &&
            "Ringkasan mencakup semua transaksi dalam periode ini, termasuk yang tidak cocok dengan pencarian. "}
          Transfer internal tidak dihitung sebagai pemasukan atau pengeluaran.
        </p>
      </section>
      <Card className="transactions-v2-card gap-0 overflow-hidden rounded-2xl py-0 shadow-none">
        <CardHeader className="border-b p-4 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle className="text-lg tracking-[-0.02em] sm:text-xl">
                Riwayat transaksi
              </CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                {transactionPage.totalCount} transaksi
                {hasSearch ? " sesuai pencarian" : ""} · {dateLabel}
              </p>
            </div>
          </div>
          <form
            action="/transactions"
            method="get"
            key={`${access.workspaceId}-${selectedDate}-${pagination.search}-${pagination.dateFrom}-${pagination.dateTo}`}
            className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"
          >
            <input
              type="hidden"
              name="workspaceId"
              value={access.workspaceId}
            />
            <input type="hidden" name="page" value="1" />
            <input
              type="hidden"
              name="pageSize"
              value={transactionPage.pageSize}
            />
            <label className="min-w-0 text-xs font-medium text-muted-foreground">
              <span>Cari transaksi berdasarkan judul atau kategori</span>
              <span className="relative mt-1.5 block">
                <Search
                  className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  name="search"
                  defaultValue={pagination.search}
                  maxLength={100}
                  placeholder="Judul atau kategori"
                  className="min-h-11 w-full rounded-xl border bg-background py-2 pl-9 pr-3 text-sm text-foreground shadow-xs transition-colors focus:border-primary"
                />
              </span>
            </label>
            <input type="hidden" name="date" value={selectedDate} />
            {hasRangeFilter && (
              <>
                <input type="hidden" name="from" value={pagination.dateFrom} />
                <input type="hidden" name="to" value={pagination.dateTo} />
              </>
            )}
            <div className="flex flex-wrap gap-2 lg:justify-end">
              <Button
                type="submit"
                variant="outline"
                className="min-h-11 flex-1 rounded-xl lg:flex-none"
              >
                Cari
              </Button>
              {hasRangeFilter && (
                <Button
                  asChild
                  variant="outline"
                  className="hidden min-h-11 rounded-xl lg:inline-flex"
                >
                  <Link
                    scroll={false}
                    href={transactionPageHref(
                      access.workspaceId,
                      1,
                      pagination.pageSize,
                      {
                        selectedDate,
                        dateFrom: selectedDate,
                        dateTo: selectedDate,
                        search: pagination.search,
                      },
                    )}
                  >
                    Hapus rentang
                  </Link>
                </Button>
              )}
              {hasFilters && (
                <Button
                  asChild
                  variant="ghost"
                  className="min-h-11 flex-1 rounded-xl lg:flex-none"
                >
                  <Link
                    href={transactionPageHref(
                      access.workspaceId,
                      1,
                      transactionPage.pageSize,
                      {
                        search: "",
                        selectedDate: todayDate,
                        dateFrom: todayDate,
                        dateTo: todayDate,
                      },
                    )}
                  >
                    <X aria-hidden="true" />
                    Reset
                  </Link>
                </Button>
              )}
            </div>
          </form>
        </CardHeader>
        <CardContent className="p-0">
          {transactions.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-14 text-center">
              <ReceiptText
                className="mb-3 size-7 text-primary"
                aria-hidden="true"
              />
              <p className="font-medium">
                {hasSearch
                  ? "Transaksi tidak ditemukan"
                  : hasRangeFilter
                    ? "Tidak ada transaksi pada rentang tanggal ini"
                    : "Belum ada transaksi pada tanggal ini"}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {hasSearch
                  ? "Tidak ada transaksi yang cocok dengan pencarian dan filter tanggal."
                  : hasRangeFilter
                    ? "Ubah rentang tanggal untuk melihat riwayat transaksi lain."
                    : "Pilih tanggal lain melalui kalender untuk melihat riwayat transaksi."}
              </p>
            </div>
          ) : (
            <ul className="divide-y px-3 sm:px-5">
              {transactions.map((transaction) => {
                const detail = typeDetails[transaction.type];
                const canMutate =
                  access.role === "owner" ||
                  (access.role === "editor" &&
                    transaction.createdBy === access.actorId);
                return (
                  <li
                    key={transaction.id}
                    className="py-1.5 first:pt-3 last:pb-3"
                  >
                    <TransactionActions
                      title={transaction.title}
                      heading="Detail transaksi"
                      presentation="drawer"
                      trigger={
                        <button
                          type="button"
                          className="group grid w-full cursor-pointer grid-cols-[2.5rem_minmax(0,1fr)_minmax(5.75rem,auto)] items-center gap-3 rounded-xl px-2 py-3.5 text-left transition-[background-color,box-shadow,transform] hover:bg-accent/45 active:scale-[0.995] active:bg-accent data-[state=open]:bg-accent/55 data-[state=open]:shadow-[inset_3px_0_0_var(--primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:grid-cols-[2.75rem_minmax(0,1fr)_minmax(8rem,auto)] sm:px-3"
                          aria-label={`Lihat detail transaksi ${transaction.title}`}
                        >
                          <TransactionCategoryIcon
                            categoryName={transaction.category?.name ?? null}
                            type={transaction.type}
                          />
                          <div className="min-w-0 self-center">
                            <div className="flex min-w-0 items-center gap-2">
                              <p className="truncate font-semibold leading-snug">
                                {transaction.title}
                              </p>
                              <Badge
                                variant="outline"
                                className="hidden shrink-0 sm:inline-flex"
                              >
                                {detail.label}
                              </Badge>
                            </div>
                            <Badge variant="outline" className="mt-1 sm:hidden">
                              {detail.label}
                            </Badge>
                            <p className="mt-1 truncate text-xs text-muted-foreground">
                              {transaction.account.name}
                              {transaction.destinationAccount
                                ? ` → ${transaction.destinationAccount.name}`
                                : ""}
                              {transaction.category
                                ? ` · ${transaction.category.name}`
                                : ""}
                              {` · ${displayDate(transaction.transactionDate)}`}
                              {access.workspaceType === "shared"
                                ? ` · dicatat ${transaction.creator.user.displayName ?? transaction.creator.user.email ?? "anggota"}`
                                : ""}
                            </p>
                          </div>
                          <p
                            className={`min-w-0 break-words text-right text-xs font-semibold tabular-nums sm:text-sm ${transaction.type === "expense" ? "text-destructive" : transaction.type === "income" ? "text-primary" : ""}`}
                          >
                            {detail.sign}
                            <SensitiveAmount>
                              {rupiah(transaction.amount)}
                            </SensitiveAmount>
                          </p>
                        </button>
                      }
                      editContent={
                        canMutate ? (
                          <TransactionForm
                            key={`edit-${transaction.id}`}
                            workspaceId={access.workspaceId}
                            compact
                            accounts={accounts}
                            categories={categories}
                            defaultDate={todayDate}
                            timeZone={access.timezone}
                            initial={{
                              id: transaction.id,
                              version: transaction.version,
                              type: transaction.type,
                              title: transaction.title,
                              amount: transaction.amount.toString(),
                              transactionDate: dateValue(
                                transaction.transactionDate,
                              ),
                              accountId: transaction.accountId,
                              destinationAccountId:
                                transaction.destinationAccountId ?? "",
                              categoryId: transaction.categoryId ?? "",
                              note: transaction.note ?? "",
                            }}
                          />
                        ) : undefined
                      }
                      deleteAction={
                        canMutate ? (
                          <DeleteTransactionButton
                            key={`delete-${transaction.id}`}
                            workspaceId={access.workspaceId}
                            id={transaction.id}
                            version={transaction.version}
                            iconOnly
                          />
                        ) : undefined
                      }
                    >
                      <div className="space-y-4">
                        <div className="rounded-2xl border bg-muted/25 p-5 text-center">
                          <TransactionCategoryIcon
                            categoryName={transaction.category?.name ?? null}
                            type={transaction.type}
                            className="mx-auto size-14 rounded-2xl"
                          />
                          <Badge variant="outline" className="mt-3">
                            {detail.label}
                          </Badge>
                          <p
                            className={`mt-3 break-words text-2xl font-semibold tracking-[-0.035em] tabular-nums ${transaction.type === "expense" ? "text-destructive" : transaction.type === "income" ? "text-primary" : ""}`}
                          >
                            {detail.sign}
                            <SensitiveAmount>
                              {rupiah(transaction.amount)}
                            </SensitiveAmount>
                          </p>
                        </div>
                        <dl className="divide-y rounded-2xl border px-4 text-sm">
                          <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3 py-3.5">
                            <dt className="text-muted-foreground">Tanggal</dt>
                            <dd className="break-words text-right font-medium">
                              {displayDate(transaction.transactionDate)}
                            </dd>
                          </div>
                          <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3 py-3.5">
                            <dt className="text-muted-foreground">Akun</dt>
                            <dd className="break-words text-right font-medium">
                              {transaction.account.name}
                              {transaction.destinationAccount
                                ? ` → ${transaction.destinationAccount.name}`
                                : ""}
                            </dd>
                          </div>
                          <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3 py-3.5">
                            <dt className="text-muted-foreground">Kategori</dt>
                            <dd className="break-words text-right font-medium">
                              {transaction.category?.name ?? "Tanpa kategori"}
                            </dd>
                          </div>
                          {access.workspaceType === "shared" && (
                            <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3 py-3.5">
                              <dt className="text-muted-foreground">
                                Dicatat oleh
                              </dt>
                              <dd className="break-words text-right font-medium">
                                {transaction.creator.user.displayName ??
                                  transaction.creator.user.email ??
                                  "Anggota"}
                              </dd>
                            </div>
                          )}
                        </dl>
                        {transaction.note && (
                          <div className="rounded-2xl border bg-muted/20 p-4 text-sm">
                            <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                              Catatan
                            </p>
                            <p className="mt-2 whitespace-pre-wrap break-words leading-relaxed">
                              {transaction.note}
                            </p>
                          </div>
                        )}
                      </div>
                    </TransactionActions>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="flex flex-col gap-4 border-t bg-muted/15 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <TransactionPageSizeControl
              workspaceId={access.workspaceId}
              pageSize={transactionPage.pageSize}
              search={pagination.search}
              dateFrom={pagination.dateFrom}
              dateTo={pagination.dateTo}
              selectedDate={selectedDate}
            />

            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">
                {transactionPage.from}-{transactionPage.to} dari{" "}
                {transactionPage.totalCount} | Halaman {transactionPage.page}{" "}
                dari {transactionPage.totalPages}
              </span>
              {transactionPage.page > 1 ? (
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="rounded-lg"
                >
                  <Link
                    href={transactionPageHref(
                      access.workspaceId,
                      transactionPage.page - 1,
                      transactionPage.pageSize,
                      pagination,
                    )}
                  >
                    <ChevronLeft className="size-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Sebelumnya</span>
                  </Link>
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-lg"
                  disabled
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Sebelumnya</span>
                </Button>
              )}
              {transactionPage.page < transactionPage.totalPages ? (
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="rounded-lg"
                >
                  <Link
                    href={transactionPageHref(
                      access.workspaceId,
                      transactionPage.page + 1,
                      transactionPage.pageSize,
                      pagination,
                    )}
                  >
                    <span className="hidden sm:inline">Berikutnya</span>
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-lg"
                  disabled
                >
                  <span className="hidden sm:inline">Berikutnya</span>
                  <ChevronRight className="size-4" aria-hidden="true" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
      {access.role !== "viewer" && (
        <div className="rounded-2xl border bg-card p-4 text-sm shadow-sm sm:flex sm:items-center sm:gap-4 sm:px-5">
          <span className="block leading-relaxed text-muted-foreground sm:mr-auto">
            Catat lebih praktis lewat Telegram atau Back Tap iPhone.
          </span>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-0 sm:flex sm:shrink-0">
            <AutomationGuideDialog
              kind="telegram"
              workspaceId={access.workspaceId}
              triggerLabel="Panduan Telegram"
              triggerClassName="w-full rounded-xl px-3 sm:w-auto"
            />
            <AutomationGuideDialog
              kind="iphone"
              workspaceId={access.workspaceId}
              triggerLabel="Panduan iPhone"
              triggerClassName="w-full rounded-xl px-3 sm:w-auto"
            />
          </div>
        </div>
      )}
    </div>
  );
}
