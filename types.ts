
export interface User {
  id: string;
  name: string;
}

export interface Project {
  id: string;
  name: string;
}

export interface TimeEntry {
  id: string;
  startTime: string; // ISO 8601 string
  endTime: string | null; // ISO 8601 string or null if running
  project: Project;
}