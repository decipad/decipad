type Action =
  // Notebook operations
  | { action: 'notebook duplicated'; props?: undefined }
  | { action: 'notebook deleted'; props?: undefined }
  | { action: 'notebook created'; props?: undefined }
  | { action: 'notebook shared'; props: { url: string } }
  // Notebook visitor
  | { action: 'notebook visitor'; props: { signal: string } }
  // Workspace
  | { action: 'navigation'; props: { item: string | undefined } }
  // Editor actions
  | { action: 'notebook: copy secret'; props?: undefined }
  | { action: 'notebook: "Need help?"'; props?: undefined }
  | { action: 'notebook>error: "Check our docs'; props?: undefined }
  | { action: 'slash command'; props: { command: string } };

export type ActionEvent = {
  type: 'action';
} & Action;
