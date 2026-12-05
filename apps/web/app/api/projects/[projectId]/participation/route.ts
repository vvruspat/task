import { NextResponse } from "next/server";
import { createServerTaskApi, taskApiErrorResponse } from "../../../../../lib/server-task-api";

type RouteContext = { params: Promise<{ projectId: string }> };

async function setParticipation(
  request: Request,
  context: RouteContext,
  participating: boolean,
): Promise<NextResponse> {
  const workspaceId = new URL(request.url).searchParams.get("workspaceId")?.trim();
  if (!workspaceId)
    return NextResponse.json({ error: "workspaceId is required." }, { status: 400 });
  const result = createServerTaskApi(request);
  if (result.response !== undefined) return result.response;
  const { projectId } = await context.params;
  try {
    return NextResponse.json(
      await result.api.setProjectParticipation({ workspaceId, projectId }, participating),
    );
  } catch (error: unknown) {
    return taskApiErrorResponse(error, "Unable to update project participation.");
  }
}

export function DELETE(request: Request, context: RouteContext): Promise<NextResponse> {
  return setParticipation(request, context, false);
}

export function PUT(request: Request, context: RouteContext): Promise<NextResponse> {
  return setParticipation(request, context, true);
}
