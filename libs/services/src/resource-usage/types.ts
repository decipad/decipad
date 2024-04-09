export interface ResourceTracker<TFields extends string, TUsage> {
  getUsage: (workspaceId: string) => Promise<number>;
  upsert: (
    workspaceId: string,
    field: TFields,
    consumption: number
  ) => Promise<void>;

  getLimit: (workspaceId: string) => Promise<number>;
  hasReachedLimit: (workspaceId: string) => Promise<boolean>;

  getRemainingExtraCredits: (workspaceId: string) => Promise<number>;

  reset: (workspaceId: string) => Promise<void>;

  updateWorkspaceAndUser: (props: {
    workspaceId: string;
    userId?: string;
    usage?: TUsage;
  }) => Promise<void>;
}
