import { NextResponse } from "next/server";
import { createServerTaskApi, taskApiErrorResponse } from "../../../../../lib/server-task-api";

export async function PUT(
  request: Request,
  context: { params: Promise<{ viewId: string }> },
): Promise<NextResponse> {
  const workspaceId = new URL(request.url).searchParams.get("workspaceId")?.trim();
  if (!workspaceId)
    return NextResponse.json({ error: "workspaceId is required." }, { status: 400 });
  const result = createServerTaskApi(request);
  if (result.response !== undefined) return result.response;
  const { viewId } = await context.params;
  try {
    return NextResponse.json(await result.api.setDefaultSavedView({ workspaceId, viewId }));
  } catch (error: unknown) {
    return taskApiErrorResponse(error, "Unable to set the default view.");
  }
}
