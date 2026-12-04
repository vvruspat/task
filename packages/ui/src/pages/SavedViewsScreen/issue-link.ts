import { createContext, type ReactNode } from "react";
import type { TaskWithProject } from "./types.js";
export const IssueLinkContext = createContext<(task: TaskWithProject) => ReactNode>(
  (task) => task.title,
);
