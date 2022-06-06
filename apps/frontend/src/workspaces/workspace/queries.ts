export const GetWorkspacesWithPadsQuery = `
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

export const DuplicateNotebookMutation = `
mutation DuplicatePad($id: ID!, $targetWorkspace: ID, $document: String) {
  duplicatePad(
    id: $id
    targetWorkspace: $targetWorkspace
    document: $document
  ) {
    id
    name
  }
}
`;

export const ImportNotebookMutation = `
mutation ImportPad($workspaceId: ID!, $source: String!) {
  importPad(workspaceId: $workspaceId, source: $source) {
    id
    name
  }
}
`;

export const CREATE_WORKSPACE = 'createWorkspace';
export const CreateWorkspace = `
  mutation CreateWorkspace($name: String!) {
    ${CREATE_WORKSPACE}(workspace: { name: $name }) {
      id
      name
    }
  }
`;

export const RenameWorkspace = `
  mutation RenameWorkspace($id: ID!, $name: String!) {
    updateWorkspace(id: $id, workspace: { name: $name }) {
      id
      name
    }
  }
`;

export const REMOVE_WORKSPACE = 'removeWorkspace';
export const DeleteWorkspace = `
  mutation DeleteWorkspace($id: ID!) {
    removeWorkspace(id: $id)
  }
`;
