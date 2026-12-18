import { z } from "zod";
import { getCalendarExpenses } from "@/modules/transactions/service";
import { WorkspaceDomainError } from "@/modules/workspaces/errors";
import { requireWorkspaceAccess } from "@/modules/workspaces/service";
import { getVerifiedIdentity } from "@/server/auth/identity";

const headers = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
  const identity = await getVerifiedIdentity();
  if (!identity?.emailVerified)
    return new Response(null, { status: 401, headers });

  const params = new URL(request.url).searchParams;
  const workspaceId = params.get("workspaceId");
  const month = params.get("month");
  if (
    !workspaceId ||
    !z.uuid().safeParse(workspaceId).success ||
    !month ||
    !/^(?!0000)\d{4}-(0[1-9]|1[0-2])$/u.test(month)
  ) {
    return new Response(null, { status: 400, headers });
  }

  try {
    const access = await requireWorkspaceAccess(identity, workspaceId);
    const expenses = await getCalendarExpenses(access.workspaceId, month);
    return Response.json(expenses, { headers });
  } catch (error) {
    if (error instanceof WorkspaceDomainError) {
      return new Response(null, { status: 403, headers });
    }
    throw error;
  }
}
