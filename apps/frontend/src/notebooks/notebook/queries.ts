export const GET_NOTEBOOK_BY_ID = `
  query GetPadById($id: ID!) {
    getPadById(id: $id) {
      id
      name
      myPermissionType
      icon
      access {
        users {
          user {
            id
            name
          }
          permission
        }
        secrets {
          permission
          secret
        }
      }
      workspace {
        id
        name
      }
    }
  }
`;

export const UPDATE_NOTEBOOK_ICON = `
mutation UpdateNotebookIcon($id: ID!, $icon: String!) {
  updatePad(id: $id, pad: { icon: $icon }) {
    __typename
  }
}`;

export const UNSHARE_NOTEBOOK_WITH_SECRET = `
mutation UnshareNotebookWithSecret($id: ID!, $secret: String!) {
  unshareNotebookWithSecret(id: $id, secret: $secret)
}
`;

export const SHARE_NOTEBOOK_WITH_SECRET = `
mutation ShareNotebookWithSecret(
  $id: ID!
  $permissionType: PermissionType!
  $canComment: Boolean!
) {
  sharePadWithSecret(
    id: $id
    permissionType: $permissionType
    canComment: $canComment
  )
}`;

export const DUPLICATE_NOTEBOOK = `
mutation DuplicateNotebook($id: ID!, $targetWorkspace: ID, $document: String) {
  duplicatePad(
    id: $id
    targetWorkspace: $targetWorkspace
    document: $document
  ) {
    id
    name
  }
}`;

export const GET_WORKSPACES = `
query GetWorkspaces {
  workspaces {
    id
  }
}`;
