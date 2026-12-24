export type MonitorProject = { title: string; tasks: string[] };
export type MonitorContext = {
  fileName: string;
  caption: string;
  replies: string[];
  projects: MonitorProject[];
};
export type MonitorPoll = { wakeAgent: boolean; context: MonitorContext | null };
