/**
 * Project operation types
 * These types define the structure for project-related operations in Linear
 */

/**
 * Document content structure for rich text descriptions
 */
export interface DocumentContent {
  /** Markdown/plain text version of the content */
  content?: string;
  /** Document state information for rich text formatting */
  contentState?: string;
}

/**
 * Project information with proper description handling
 */
export interface Project {
  id: string;
  name: string;
  /** Legacy description field (usually empty) */
  description?: string;
  /** Rich content description field (actual content) */
  documentContent?: DocumentContent;
  url: string;
  teams?: {
    nodes: Array<{
      id: string;
      name: string;
    }>;
  };
}

/**
 * Utility function to get the actual project description
 * Prioritizes documentContent.content over legacy description field
 */
export function getProjectDescription(project: Project): string {
  return project.documentContent?.content || project.description || '';
}

/**
 * Input for creating a new project
 * @example
 * ```typescript
 * const projectInput: ProjectInput = {
 *   name: "Q1 Planning",
 *   description: "Q1 2025 Planning Project",
 *   teamIds: ["team-id-1", "team-id-2"], // Required: Array of team IDs this project belongs to
 *   state: "started" // Optional: Project state
 * };
 * ```
 */
export interface ProjectInput {
  /** The name of the project */
  name: string;

  /** Optional description of the project */
  description?: string;

  /**
   * Array of team IDs this project belongs to
   * @required
   * Note: Linear API requires teamIds (array) not teamId (single value)
   */
  teamIds: string[];

  /** Optional project state */
  state?: string;
}

export interface ProjectResponse {
  projectCreate: {
    success: boolean;
    project: Project;
    lastSyncId: number;
  };
  issueBatchCreate?: {
    success: boolean;
    issues: Array<{
      id: string;
      identifier: string;
      title: string;
      url: string;
    }>;
    lastSyncId: number;
  };
}

export interface SearchProjectsResponse {
  projects: {
    nodes: Project[];
  };
}

export interface GetProjectResponse {
  project: Project;
}

/**
 * Health status for project updates
 * @see https://developers.linear.app/docs/graphql/api-reference/enums/project-update-health-type
 */
export type ProjectUpdateHealthType = 'onTrack' | 'atRisk' | 'offTrack';

/**
 * Input for creating a project update
 * @example
 * ```typescript
 * const input: ProjectUpdateCreateInput = {
 *   projectId: "project-id-1",
 *   body: "We're on track for Q1 delivery",
 *   health: "onTrack"
 * };
 * ```
 */
export interface ProjectUpdateCreateInput {
  /** The project to associate the update with (required) */
  projectId: string;
  /** The content of the project update in markdown format */
  body?: string;
  /** The health status of the project */
  health?: ProjectUpdateHealthType;
}

/**
 * Project update entity
 */
export interface ProjectUpdate {
  id: string;
  body?: string | null;
  health: ProjectUpdateHealthType;
  project: {
    id: string;
    name: string;
  };
  user: {
    id: string;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
}

/**
 * Response from creating a project update
 */
export interface ProjectUpdateCreateResponse {
  projectUpdateCreate: {
    success: boolean;
    projectUpdate: ProjectUpdate;
    lastSyncId: number;
  };
}