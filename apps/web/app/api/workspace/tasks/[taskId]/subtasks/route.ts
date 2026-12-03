import { NextResponse } from "next/server";
import {
  createServerTaskApi,
  readTaskRequestScope,
  taskApiErrorResponse,
} from "../../../../../../lib/server-task-api";

export async function POST(
  request: Request,
  context: { params: Promise<{ taskId: string }> },
): Promise<NextResponse> {
  const client = createServerTaskApi(request);
  if (client.response !== undefined) return client.response;
  const scope = readTaskRequestScope(request);
  if (scope === null)
    return NextResponse.json({ error: "workspaceId and projectId are required." }, { status: 400 });
  const body: unknown = await request.json().catch((): null => null);
  if (
    typeof body !== "object" ||
    body === null ||
    !("title" in body) ||
    typeof body.title !== "string" ||
    !body.title.trim()
  ) {
    return NextResponse.json({ error: "A subtask title is required." }, { status: 400 });
  }
  const component = "component" in body ? body.component : null;
  if (component !== null && typeof component !== "string") {
    return NextResponse.json({ error: "Component must be a string or null." }, { status: 400 });
  }
  try {
    const { taskId } = await context.params;
    const tasks = await client.api.addTaskSubtasks({
      ...scope,
      taskId,
      body: { subtasks: [{ title: body.title, component }] },
    });
    return NextResponse.json(tasks, { status: 201 });
  } catch (error: unknown) {
    return taskApiErrorResponse(error, "Unable to create subtask.");
  }
}
