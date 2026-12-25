export type ProjectStatus =
  | "Concept"
  | "Prototype"
  | "Internal Tool"
  | "Pilot"
  | "Live Deployment";

export type SolutionType =
  | "Process & Workflow"
  | "Web Application"
  | "Integration"
  | "Reporting"
  | "Automation";

export interface SolutionEntry {
  slug: string;
  title: string;
  shortProblem: string;
  intendedContext: string;
  problemCategory: string;
  problemAreaSlug: string;
  solutionType: SolutionType;
  status: ProjectStatus;
  statusNote: string;
  summary: string;
  sampleDataLabel: string;
  whoExperiencesIt: string;
  existingSituation: string;
  proposedApproach: string[];
  boundaries: string[];
  notYetImplemented: string[];
  technologies: string[];
  validationChecklist: string[];
  imageSrc?: string;
  imageAlt?: string;
}

export const PROJECT_STATUSES: ProjectStatus[] = [
  "Concept",
  "Prototype",
  "Internal Tool",
  "Pilot",
  "Live Deployment",
];

export const STATUS_DESCRIPTIONS: Record<ProjectStatus, string> = {
  Concept: "Problem exploration and proposed design. Not yet implemented in code.",
  Prototype: "Working demonstration with limited scope and illustrative sample data.",
  "Internal Tool": "Used internally by Vector One to support its own operations.",
  Pilot: "Tested with a real organization under an agreed, bounded scope.",
  "Live Deployment": "Operating in a real business environment with permission to describe it.",
};
