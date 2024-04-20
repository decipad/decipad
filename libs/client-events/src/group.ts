type Group =
  | {
      groupId: string; // Unique identifier of the workspace (workspaceID)
      props: {
        name: 'workspace';
        plan?: 'FREE' | 'PLUS' | 'BUSINESS'; // Free on workspace creation, update on upgrades
        seats_number?: number; // Number of seats, initially 1 on workspace creation, update when adding or removing seats
        current_ai_credits?: number; // Current AI credits, update on workspace creation and when credits change
        current_storage_mb?: number; // Current storage in MB, update on workspace creation and when storage changes
      };
    }
  | {
      groupId: string; // Unique identifier of the notebook (notebookID)
      props: {
        name: 'notebook';
        workspace_id: string; // ID of the workspace it belongs to, update when moving workspaces
        notebook_origin?: 'imported' | 'duplicated' | 'blank' | 'new_account'; // Updated on notebook creation
        notebook_state?: 'active' | 'archived' | 'deleted'; // Make active on creation, update when archiving, unarchiving, or deleting
        publishing_status?: 'private' | 'private_url' | 'public'; // Make private and update on publishing change
        duplication_enabled?: boolean; // Indicates whether duplication is enabled, false on notebook creation, update when changed
        lifetime_duplicated?: number; // Lifetime duplication count, starts at 0, update when duplicated
      };
    };

export type GroupEvent = {
  type: 'group'; // Event type: group
} & Group;
