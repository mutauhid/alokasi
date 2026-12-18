import "server-only";

import { createHash } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import { getDatabase } from "@/server/db/client";
import { toDatabaseDate } from "@/modules/finance/domain";
import { FinanceDomainError } from "@/modules/finance/errors";
import {
  deliverPendingBudgetAlerts,
  queueBudgetAlertForTransaction,
} from "@/modules/telegram-integration/budget-alerts";
import {
  buildTransactionPageMeta,
  type TransactionPagination,
} from "@/modules/transactions/pagination";
import { assertNoUnconfirmedDuplicate } from "@/modules/transactions/duplicates";
import {
  queueBudgetWebPush,
  queueSharedActivityWebPush,
  safelyRefreshAndDeliverWebPush,
} from "@/modules/web-push/events";

type TransactionType = "income" | "expense" | "transfer";
export type TransactionContext = {
  workspaceId: string;
  actorId: string;
  role?: "owner" | "editor" | "viewer";
  today: Date;
};
export type TransactionInput = {
  type: TransactionType;
  title: string;
  amount: bigint;
  transactionDate: Date;
  accountId: string;
  destinationAccountId: string | null;
  categoryId: string | null;
  note: string | null;
};

function requestHash(input: TransactionInput) {
  return createHash("sha256")
    .update(
      JSON.stringify({
        type: input.type,
        title: input.title,
        amount: input.amount.toString(),
        transactionDate: input.transactionDate.toISOString().slice(0, 10),
        accountId: input.accountId,
        destinationAccountId: input.destinationAccountId,
        categoryId: input.categoryId,
        note: input.note,
      }),
    )
    .digest("hex");
}

async function validateReferences(
  tx: Parameters<
    Parameters<ReturnType<typeof getDatabase>["$transaction"]>[0]
  >[0],
  context: TransactionContext,
  input: TransactionInput,
) {
  if (input.transactionDate > context.today)
    throw new FinanceDomainError("TRANSACTION_FUTURE_DATE");
  if (input.type === "transfer") {
    if (
      !input.destinationAccountId ||
      input.destinationAccountId === input.accountId ||
      input.categoryId
    ) {
      throw new FinanceDomainError("TRANSACTION_INVALID_SHAPE");
    }
  } else if (!input.categoryId || input.destinationAccountId) {
    throw new FinanceDomainError("TRANSACTION_INVALID_SHAPE");
  }

  const accountIds = [input.accountId, input.destinationAccountId].filter(
    (value): value is string => Boolean(value),
  );
  const accounts = await tx.financialAccount.findMany({
    where: {
      workspaceId: context.workspaceId,
      id: { in: accountIds },
      archivedAt: null,
    },
  });
  if (accounts.length !== accountIds.length)
    throw new FinanceDomainError("TRANSACTION_ACCOUNT_INVALID");
  if (accounts.some((account) => input.transactionDate < account.openingDate)) {
    throw new FinanceDomainError("TRANSACTION_BEFORE_ACCOUNT");
  }

  if (input.categoryId) {
    const category = await tx.category.findFirst({
      where: {
        id: input.categoryId,
        workspaceId: context.workspaceId,
        type: input.type,
        archivedAt: null,
      },
    });
    if (!category) throw new FinanceDomainError("TRANSACTION_CATEGORY_INVALID");
  }
}

export async function createTransactionInTransaction(
  tx: Parameters<
    Parameters<ReturnType<typeof getDatabase>["$transaction"]>[0]
  >[0],
  context: TransactionContext,
  input: TransactionInput & {
    idempotencyKey: string;
    recurringTemplateId?: string;
    recurringDueDate?: Date;
    duplicateConfirmation?: string;
    skipPotentialDuplicateCheck?: boolean;
  },
) {
  await validateReferences(tx, context, input);
  if (!input.skipPotentialDuplicateCheck) {
    await assertNoUnconfirmedDuplicate(tx, context, input);
  }
  const transaction = await tx.transaction.create({
    data: {
      workspaceId: context.workspaceId,
      createdBy: context.actorId,
      updatedBy: context.actorId,
      type: input.type,
      title: input.title,
      amount: input.amount,
      transactionDate: input.transactionDate,
      accountId: input.accountId,
      destinationAccountId: input.destinationAccountId,
      categoryId: input.categoryId,
      note: input.note,
      idempotencyKey: input.idempotencyKey,
      requestHash: requestHash(input),
      recurringTemplateId: input.recurringTemplateId,
      recurringDueDate: input.recurringDueDate,
    },
  });
  await tx.auditEvent.create({
    data: {
      workspaceId: context.workspaceId,
      actorId: context.actorId,
      entityType: "transaction",
      entityId: transaction.id,
      action: "created",
      changedFields: [
        "type",
        "title",
        "amount",
        "transaction_date",
        "account_id",
        "destination_account_id",
        "category_id",
        "note",
      ],
    },
  });
  await queueBudgetAlertForTransaction(tx, context, transaction);
  try {
    await queueBudgetWebPush(tx, context.workspaceId, transaction);
    await queueSharedActivityWebPush(tx, {
      workspaceId: context.workspaceId,
      actorId: context.actorId,
      action: "created",
      transaction,
    });
  } catch {
    // Optional notification bookkeeping must not reject the transaction.
  }
  return transaction;
}

const transactionListInclude = {
  account: { select: { name: true } },
  destinationAccount: { select: { name: true } },
  category: { select: { name: true, archivedAt: true } },
  creator: {
    select: { user: { select: { displayName: true, email: true } } },
  },
} as const;

type HistoryDates = Pick<TransactionPagination, "dateFrom" | "dateTo">;

function transactionHistoryWhere(
  workspaceId: string,
  { dateFrom, dateTo }: HistoryDates,
): Prisma.TransactionWhereInput {
  return {
    workspaceId,
    deletedAt: null,
    ...(dateFrom || dateTo
      ? {
          transactionDate: {
            ...(dateFrom ? { gte: toDatabaseDate(dateFrom) } : {}),
            ...(dateTo ? { lte: toDatabaseDate(dateTo) } : {}),
          },
        }
      : {}),
  };
}

export async function listTransactionPage(
  workspaceId: string,
  pagination: TransactionPagination,
) {
  const db = getDatabase();
  const where: Prisma.TransactionWhereInput = {
    ...transactionHistoryWhere(workspaceId, pagination),
    ...(pagination.search
      ? {
          OR: [
            {
              title: { contains: pagination.search, mode: "insensitive" },
            },
            {
              category: {
                is: {
                  name: { contains: pagination.search, mode: "insensitive" },
                },
              },
            },
          ],
        }
      : {}),
  };
  const totalCount = await db.transaction.count({ where });
  const meta = buildTransactionPageMeta(totalCount, pagination);
  const items = await db.transaction.findMany({
    where,
    include: transactionListInclude,
    orderBy: [
      { transactionDate: "desc" },
      { createdAt: "desc" },
      { id: "desc" },
    ],
    skip: (meta.page - 1) * meta.pageSize,
    take: meta.pageSize,
  });

  return { ...meta, items };
}

export async function getTransactionHistorySummary(
  workspaceId: string,
  dates: HistoryDates,
) {
  const rows = await getDatabase().transaction.groupBy({
    by: ["type"],
    where: transactionHistoryWhere(workspaceId, dates),
    _sum: { amount: true },
    _count: { _all: true },
  });
  const summary = {
    count: 0,
    income: 0n,
    expense: 0n,
    transfer: 0n,
  };

  for (const row of rows) {
    summary.count += row._count._all;
    if (row.type === "income") summary.income = row._sum.amount ?? 0n;
    if (row.type === "expense") summary.expense = row._sum.amount ?? 0n;
    if (row.type === "transfer") summary.transfer = row._sum.amount ?? 0n;
  }

  return summary;
}

export async function getCalendarExpenses(workspaceId: string, month: string) {
  const start = new Date(`${month}-01T00:00:00.000Z`);
  const end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1);
  const days = await getDatabase().transaction.groupBy({
    by: ["transactionDate"],
    where: {
      workspaceId,
      deletedAt: null,
      type: "expense",
      transactionDate: { gte: start, lt: end },
    },
    _sum: { amount: true },
  });
  return Object.fromEntries(
    days.map((day) => [
      day.transactionDate.toISOString().slice(0, 10),
      (day._sum.amount ?? 0n).toString(),
    ]),
  );
}

export function listRecentTransactionsForSuggestions(workspaceId: string) {
  return getDatabase().transaction.findMany({
    where: { workspaceId, deletedAt: null },
    select: {
      title: true,
      type: true,
      categoryId: true,
      transactionDate: true,
      category: { select: { name: true, archivedAt: true } },
    },
    orderBy: [
      { transactionDate: "desc" },
      { createdAt: "desc" },
      { id: "desc" },
    ],
    take: 100,
  });
}

export async function createTransaction(
  context: TransactionContext,
  input: TransactionInput & {
    idempotencyKey: string;
    duplicateConfirmation?: string;
  },
) {
  if (context.role && !["owner", "editor"].includes(context.role)) {
    throw new FinanceDomainError("TRANSACTION_ACCESS_DENIED");
  }
  const db = getDatabase();
  const hash = requestHash(input);
  let transaction;
  try {
    transaction = await db.$transaction((tx) =>
      createTransactionInTransaction(tx, context, input),
    );
  } catch (error) {
    if (
      !error ||
      typeof error !== "object" ||
      !("code" in error) ||
      error.code !== "P2002"
    ) {
      throw error;
    }
    const raced = await db.transaction.findUnique({
      where: {
        workspaceId_createdBy_idempotencyKey: {
          workspaceId: context.workspaceId,
          createdBy: context.actorId,
          idempotencyKey: input.idempotencyKey,
        },
      },
    });
    if (!raced || raced.requestHash !== hash) {
      throw new FinanceDomainError("TRANSACTION_IDEMPOTENCY_CONFLICT");
    }
    transaction = raced;
  }
  await deliverPendingBudgetAlerts({
    workspaceId: context.workspaceId,
    userId: context.actorId,
  });
  return transaction;
}

export async function updateTransaction(
  context: TransactionContext,
  input: TransactionInput & { id: string; version: number },
) {
  if (context.role === "viewer")
    throw new FinanceDomainError("TRANSACTION_ACCESS_DENIED");
  const db = getDatabase();
  await db.$transaction(async (tx) => {
    const existing = await tx.transaction.findFirst({
      where: {
        id: input.id,
        workspaceId: context.workspaceId,
        ...(context.role === "editor" ? { createdBy: context.actorId } : {}),
        version: input.version,
        deletedAt: null,
      },
    });
    if (!existing) throw new FinanceDomainError("TRANSACTION_CONFLICT");
    await validateReferences(tx, context, input);
    const updated = await tx.transaction.updateMany({
      where: {
        id: input.id,
        workspaceId: context.workspaceId,
        version: input.version,
        deletedAt: null,
      },
      data: {
        type: input.type,
        title: input.title,
        amount: input.amount,
        transactionDate: input.transactionDate,
        accountId: input.accountId,
        destinationAccountId: input.destinationAccountId,
        categoryId: input.categoryId,
        note: input.note,
        requestHash: requestHash(input),
        updatedBy: context.actorId,
        version: { increment: 1 },
      },
    });
    if (updated.count !== 1)
      throw new FinanceDomainError("TRANSACTION_CONFLICT");
    await tx.auditEvent.create({
      data: {
        workspaceId: context.workspaceId,
        actorId: context.actorId,
        entityType: "transaction",
        entityId: input.id,
        action: "updated",
        changedFields: [
          "type",
          "title",
          "amount",
          "transaction_date",
          "account_id",
          "destination_account_id",
          "category_id",
          "note",
          "version",
        ],
      },
    });
    const transaction = {
      id: input.id,
      type: input.type,
      title: input.title,
      amount: input.amount,
      categoryId: input.categoryId,
      transactionDate: input.transactionDate,
      version: input.version + 1,
    };
    try {
      await queueBudgetWebPush(tx, context.workspaceId, transaction);
      await queueSharedActivityWebPush(tx, {
        workspaceId: context.workspaceId,
        actorId: context.actorId,
        action: "updated",
        transaction,
      });
    } catch {
      // Optional notification bookkeeping must not reject the transaction.
    }
  });
  await safelyRefreshAndDeliverWebPush(context.workspaceId);
}

export async function deleteTransaction(
  context: Pick<TransactionContext, "workspaceId" | "actorId" | "role">,
  input: { id: string; version: number },
) {
  if (context.role === "viewer")
    throw new FinanceDomainError("TRANSACTION_ACCESS_DENIED");
  await getDatabase().$transaction(async (tx) => {
    const existing = await tx.transaction.findFirst({
      where: {
        id: input.id,
        workspaceId: context.workspaceId,
        ...(context.role === "editor" ? { createdBy: context.actorId } : {}),
        version: input.version,
        deletedAt: null,
      },
      select: {
        id: true,
        type: true,
        title: true,
        amount: true,
        categoryId: true,
        transactionDate: true,
        version: true,
      },
    });
    if (!existing) throw new FinanceDomainError("TRANSACTION_CONFLICT");
    const deleted = await tx.transaction.updateMany({
      where: {
        id: input.id,
        workspaceId: context.workspaceId,
        ...(context.role === "editor" ? { createdBy: context.actorId } : {}),
        version: input.version,
        deletedAt: null,
      },
      data: {
        deletedAt: new Date(),
        updatedBy: context.actorId,
        version: { increment: 1 },
      },
    });
    if (deleted.count !== 1)
      throw new FinanceDomainError("TRANSACTION_CONFLICT");
    await tx.auditEvent.create({
      data: {
        workspaceId: context.workspaceId,
        actorId: context.actorId,
        entityType: "transaction",
        entityId: input.id,
        action: "deleted",
        changedFields: ["deleted_at", "version"],
      },
    });
    try {
      await queueSharedActivityWebPush(tx, {
        workspaceId: context.workspaceId,
        actorId: context.actorId,
        action: "deleted",
        transaction: { ...existing, version: existing.version + 1 },
      });
    } catch {
      // Optional notification bookkeeping must not reject the transaction.
    }
  });
  await safelyRefreshAndDeliverWebPush(context.workspaceId);
}
