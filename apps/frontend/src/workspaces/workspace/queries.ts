export const GetWorkspacesQuery = `
query GetWorkspaces {
  workspaces {
    id
    name
    pads(page: { maxItems: 10000 }) {
      items {
        id
        name
        createdAt
      }
    }
  }
}
`;

export const CreateNotebookMutation = `
mutation CreatePad($workspaceId: ID!, $name: String!) {
  createPad(workspaceId: $workspaceId, pad: { name: $name }) {
    id
    name
  }
}
`;

export const DeleteNotebookMutation = `
mutation RemovePad($id: ID!) {
  removePad(id: $id)
}
`;
