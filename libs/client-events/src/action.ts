type Action =
  // Notebook operations
  | { action: 'notebook duplicated'; props?: undefined }
  | { action: 'notebook deleted'; props?: undefined }
  | { action: 'notebook created'; props?: undefined }
  | { action: 'notebook shared'; props: { url: string } }
  // Workspace
  | { action: 'navigation'; props: { item: string | undefined } }
  // Visitor
  | { action: 'notebook: try decipad'; props?: undefined }
  // Editor actions
  | { action: 'notebook>numberField: update'; props: { isReadOnly: boolean } }
  | { action: 'notebook: copy secret'; props?: undefined }
  | { action: 'notebook: need help?'; props?: undefined }
  | { action: 'notebook>error: check our docs'; props?: undefined }
  | { action: 'slash command'; props: { command: string } };

export type ActionEvent = {
  type: 'action';
} & Action;
