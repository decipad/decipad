export const ensureExtractLoadDestination = async (workspaceId: string) => {
  const destination = await getWorkspaceExtractLoadDestination(workspaceId);
};
