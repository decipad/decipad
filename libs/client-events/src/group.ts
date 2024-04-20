type Group =
  | {
      groupId: string; // workspaceID
      props?: { name: 'workspace'; plan: 'FREE' | 'PLUS' | 'BUSINESS' };
    }
  | {
      groupId: string; // notebookID
      props?: { name: 'notebook' };
    };

export type GroupEvent = {
  type: 'group';
} & Group;
