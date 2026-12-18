"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  CalendarRange,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
} from "lucide-react";
import { useAmountsHidden } from "@/components/amount-privacy";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
  transactionPageHref,
  type TransactionPagination,
} from "@/modules/transactions/pagination";

type CalendarProps = {
  workspaceId: string;
  today: string;
  selectedDate: string;
  pagination: TransactionPagination;
};

const shortDate = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});
const monthName = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const compact = new Intl.NumberFormat("id-ID", {
  notation: "compact",
  maximumSignificantDigits: 3,
});
const currency = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

function offsetMonth(month: string, offset: number) {
  const date = new Date(`${month}-01`);
  date.setUTCMonth(date.getUTCMonth() + offset);
  return date.toISOString().slice(0, 7);
}

const shades = [
  "bg-muted text-foreground",
  "bg-primary/15 text-foreground",
  "bg-primary/30 text-foreground",
  "bg-primary/45 text-foreground dark:bg-primary/40",
  "bg-primary text-primary-foreground",
];

function MonthGrid({
  workspaceId,
  month,
  today,
  from,
  to,
  onChoose,
}: {
  workspaceId: string;
  month: string;
  today: string;
  from: string;
  to: string;
  onChoose: (date: string) => void;
}) {
  const hidden = useAmountsHidden();
  const [totals, setTotals] = useState<Record<string, string> | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const [tabDate, setTabDate] = useState(
    () =>
      [from, to, today].find((date) => date.startsWith(month)) ?? `${month}-01`,
  );

  useEffect(() => {
    if (hidden) return;
    const controller = new AbortController();
    const query = new URLSearchParams({ workspaceId, month });
    async function load() {
      try {
        const response = await fetch(`/api/transactions/calendar?${query}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Calendar unavailable");
        const data: Record<string, string> = await response.json();
        if (!controller.signal.aborted) {
          setFailed(false);
          setTotals(data);
        }
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    void load();
    return () => controller.abort();
  }, [workspaceId, month, hidden, attempt]);

  const first = new Date(`${month}-01`);
  const offset = (first.getUTCDay() + 6) % 7;
  const last = new Date(first);
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  const days = Array.from({ length: last.getUTCDate() }, (_, index) => {
    const date = `${month}-${String(index + 1).padStart(2, "0")}`;
    const expense = hidden || date > today ? 0n : BigInt(totals?.[date] ?? "0");
    return { date, expense };
  });
  const peak = days.reduce((a, b) => (b.expense > a.expense ? b : a));

  return (
    <div>
      <div
        role="status"
        className="mb-1 flex min-h-11 flex-wrap items-center gap-x-1 px-1 text-xs text-muted-foreground"
      >
        {hidden ? (
          "Nominal pengeluaran disembunyikan"
        ) : failed ? (
          <>
            Pengeluaran gagal dimuat.
            <button
              type="button"
              className="min-h-11 font-semibold text-primary underline"
              onClick={() => {
                setFailed(false);
                setAttempt(attempt + 1);
              }}
            >
              Coba lagi
            </button>
          </>
        ) : !totals ? (
          "Memuat pengeluaran…"
        ) : peak.expense > 0n ? (
          <>
            Pengeluaran tertinggi
            <strong className="text-foreground">
              {shortDate.format(new Date(peak.date))}
            </strong>
            <span className="break-all tabular-nums">
              · {currency.format(peak.expense)}
            </span>
          </>
        ) : (
          "Belum ada pengeluaran bulan ini."
        )}
      </div>
      <div className="grid grid-cols-7 gap-1 sm:gap-1.5 lg:gap-2">
        {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((day) => (
          <span
            key={day}
            aria-hidden="true"
            className="pb-1 text-center text-xs font-medium text-muted-foreground"
          >
            {day}
          </span>
        ))}
        {days.map(({ date, expense }, index) => {
          const future = date > today;
          const endpoint = date === from || date === to;
          const selected =
            !future &&
            Boolean(from || to) &&
            (!from || date >= from) &&
            (!to || date <= to);
          const level =
            expense > 0n ? Number((expense * 4n - 1n) / peak.expense) + 1 : 0;
          const amount =
            expense >= 1_000_000_000_000_000n
              ? "≥1rbT"
              : compact.format(expense).replace(/\s/g, "");
          return (
            <button
              type="button"
              key={date}
              ref={(button) => {
                buttons.current[index] = button;
              }}
              tabIndex={date === tabDate ? 0 : -1}
              onFocus={() => setTabDate(date)}
              onKeyDown={(event) => {
                const steps: Record<string, number> = {
                  ArrowLeft: -1,
                  ArrowRight: 1,
                  ArrowUp: -7,
                  ArrowDown: 7,
                };
                const step = steps[event.key];
                if (!step || event.altKey || event.ctrlKey || event.metaKey)
                  return;
                event.preventDefault();
                buttons.current[index + step]?.focus();
              }}
              style={index === 0 ? { gridColumnStart: offset + 1 } : undefined}
              aria-pressed={selected}
              aria-current={date === today ? "date" : undefined}
              aria-label={`${shortDate.format(new Date(date))}${expense ? `, pengeluaran ${currency.format(expense)}` : ""}`}
              disabled={future}
              onClick={() => onChoose(date)}
              className={cn(
                "relative flex min-h-12 min-w-0 flex-col items-center justify-between rounded-xl py-1.5 font-semibold tabular-nums transition-colors enabled:hover:outline-2 enabled:hover:outline-primary focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring active:scale-95 sm:min-h-14 lg:min-h-15",
                shades[level],
                future && "opacity-35",
                selected && "ring-1 ring-inset ring-primary/80",
                endpoint && "ring-2 ring-inset ring-foreground",
              )}
            >
              <span className="text-sm leading-5">{index + 1}</span>
              {date === today && (
                <span className="absolute top-1.5 right-1.5 size-1 rounded-full bg-current" />
              )}
              {expense > 0n && (
                <span
                  className={cn(
                    "leading-3 lg:text-xs",
                    amount.length > 5 ? "text-[9px]" : "text-[10px]",
                  )}
                >
                  {amount}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div className="mt-3 min-h-4">
        {!hidden && totals && peak.expense > 0n && (
          <div className="flex items-center justify-between gap-2 px-1 text-[11px] text-muted-foreground">
            <span>Pengeluaran</span>
            <div className="flex items-center gap-1">
              Sedikit
              {shades.map((shade) => (
                <span key={shade} className={cn("size-3 rounded-sm", shade)} />
              ))}
              Banyak
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function TransactionCalendar({
  workspaceId,
  today,
  selectedDate,
  pagination,
}: CalendarProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const { dateFrom, dateTo, search, pageSize } = pagination;
  const hasRange = dateFrom !== selectedDate || dateTo !== selectedDate;
  const [range, setRange] = useState(hasRange);
  const [start, setStart] = useState("");
  const [month, setMonth] = useState(selectedDate.slice(0, 7));
  const label = hasRange
    ? `${dateFrom ? shortDate.format(new Date(dateFrom)) : "Awal"} – ${dateTo ? shortDate.format(new Date(dateTo)) : "Hari ini"}`
    : shortDate.format(new Date(selectedDate));

  function apply(from: string, to = from) {
    const href = transactionPageHref(workspaceId, 1, pageSize, {
      search,
      selectedDate: from === to ? from : selectedDate,
      dateFrom: from,
      dateTo: to,
    });
    setOpen(false);
    startTransition(() => router.push(href, { scroll: false }));
  }

  function choose(date: string) {
    if (!range) apply(date);
    else if (!start) setStart(date);
    else if (date < start) apply(date, start);
    else apply(start, date);
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (next && pending) return;
        if (next) {
          setRange(hasRange);
          setStart("");
          setMonth(
            ((hasRange && (dateFrom || dateTo)) || selectedDate).slice(0, 7),
          );
        }
        setOpen(next);
      }}
    >
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="outline"
          aria-disabled={pending}
          aria-busy={pending}
          aria-label={`Buka kalender transaksi, ${label}`}
          className="h-auto min-h-11 min-w-0 flex-1 rounded-xl border-primary/30 bg-primary/5 px-2 text-primary dark:bg-primary/10 lg:min-w-56 lg:flex-none lg:justify-between lg:px-4"
        >
          {pending ? (
            <LoaderCircle className="animate-spin" aria-hidden="true" />
          ) : hasRange ? (
            <CalendarRange aria-hidden="true" />
          ) : (
            <CalendarDays aria-hidden="true" />
          )}
          <span className="min-w-0 whitespace-normal text-center leading-snug">
            {hasRange ? (
              <span className="block text-xs">Rentang tanggal</span>
            ) : (
              selectedDate === today && "Hari ini · "
            )}
            {label}
          </span>
          <ChevronDown aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="bottom"
        closeLabel="Tutup kalender"
        className="transaction-v2-dialog mx-auto max-h-[94dvh] max-w-md gap-0 overflow-y-auto overscroll-contain rounded-t-3xl bg-card px-3 pb-[calc(env(safe-area-inset-bottom)+1rem)] sm:px-5 lg:inset-0 lg:m-auto lg:h-fit lg:w-[32rem] lg:max-w-none lg:rounded-3xl lg:border lg:px-6 lg:pt-3 lg:pb-5 lg:data-[state=open]:slide-in-from-bottom-2 lg:data-[state=closed]:slide-out-to-bottom-2 lg:data-[state=open]:fade-in lg:data-[state=closed]:fade-out lg:data-[state=open]:duration-200 lg:data-[state=closed]:duration-150"
      >
        <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-muted-foreground/40 lg:hidden" />
        <div className="px-1 pt-3 pr-10">
          <SheetTitle className="text-xl tracking-tight">
            Kalender transaksi
          </SheetTitle>
          <SheetDescription
            className="mt-1 text-xs lg:text-sm"
            aria-live="polite"
          >
            {!range
              ? "Pilih tanggal untuk melihat riwayat harian."
              : start
                ? `${shortDate.format(new Date(start))} dipilih. Pilih tanggal kedua.`
                : "Pilih dua tanggal untuk memfilter riwayat."}
          </SheetDescription>
        </div>
        <div
          role="group"
          aria-label="Pilihan tanggal"
          className="mt-4 grid shrink-0 grid-cols-2 gap-1 rounded-2xl border bg-background p-1"
        >
          {[false, true].map((isRange) => {
            const Icon = isRange ? CalendarRange : CalendarDays;
            return (
              <Button
                key={String(isRange)}
                type="button"
                variant="ghost"
                aria-pressed={range === isRange}
                className="min-h-11 rounded-xl aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                onClick={() => {
                  setRange(isRange);
                  setStart("");
                }}
              >
                <Icon aria-hidden="true" />
                {isRange ? "Rentang" : "Harian"}
              </Button>
            );
          })}
        </div>
        <div className="my-2 flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-11 rounded-xl"
            aria-label="Bulan sebelumnya"
            disabled={month <= "0001-01"}
            onClick={() => setMonth(offsetMonth(month, -1))}
          >
            <ChevronLeft aria-hidden="true" />
          </Button>
          <h3 aria-live="polite" className="text-base font-semibold">
            {monthName.format(new Date(`${month}-01`))}
          </h3>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-11 rounded-xl"
            aria-label="Bulan berikutnya"
            disabled={month >= today.slice(0, 7)}
            onClick={() => setMonth(offsetMonth(month, 1))}
          >
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
        <MonthGrid
          key={month}
          workspaceId={workspaceId}
          month={month}
          today={today}
          from={range ? start || (hasRange ? dateFrom : "") : selectedDate}
          to={range ? start || (hasRange ? dateTo : "") : selectedDate}
          onChoose={choose}
        />
        {range && (
          <div className="mt-3 hidden grid-cols-2 gap-2 lg:grid">
            <Button
              type="button"
              variant="outline"
              className="rounded-xl"
              disabled={!start}
              onClick={() => apply("", start)}
            >
              Hingga {start ? shortDate.format(new Date(start)) : "tanggal ini"}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="rounded-xl"
              disabled={!start}
              onClick={() => apply(start, "")}
            >
              Sejak {start ? shortDate.format(new Date(start)) : "tanggal ini"}
            </Button>
          </div>
        )}
        <div className="mt-3 flex items-center justify-between gap-2 border-t pt-3">
          {start ? (
            <Button
              type="button"
              variant="ghost"
              className="min-h-11 rounded-xl"
              onClick={() => setStart("")}
            >
              Pilih ulang
            </Button>
          ) : (
            <Button
              type="button"
              variant="ghost"
              className="min-h-11 rounded-xl"
              onClick={() => setOpen(false)}
            >
              Batal
            </Button>
          )}
          <Button
            type="button"
            variant="secondary"
            className="min-h-11 rounded-xl"
            onClick={() => (start ? apply(start, today) : apply(today))}
          >
            <CalendarDays aria-hidden="true" />{" "}
            {start ? "Sampai hari ini" : "Hari ini"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
