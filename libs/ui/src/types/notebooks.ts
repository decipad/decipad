export type Notebook = {
  id: string;
  name: string;
  workspaceId?: string;
  isPublic?: boolean | null;
  icon?: string | null;
  createdAt: number;
  sectionId?: string | null;
  archived?: boolean | null;
  myPermissionType: string;
  status?: string | null;
};
