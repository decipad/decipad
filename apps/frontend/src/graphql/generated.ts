import gql from 'graphql-tag';
import * as Urql from 'urql';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: string;
  String: string;
  Boolean: boolean;
  Int: number;
  Float: number;
  /** A date-time string at UTC, such as 2007-12-03T10:15:30Z, compliant with the `date-time` format outlined in section 5.6 of the RFC 3339 profile of the ISO 8601 standard for representation of dates and times using the Gregorian calendar. */
  DateTime: any;
};

export type Attachment = {
  __typename?: 'Attachment';
  createdAt?: Maybe<Scalars['DateTime']>;
  fileName: Scalars['String'];
  fileSize: Scalars['Int'];
  fileType: Scalars['String'];
  id: Scalars['ID'];
  pad?: Maybe<Pad>;
  uploadedBy?: Maybe<User>;
  url: Scalars['String'];
};

export type CreateAttachmentForm = {
  __typename?: 'CreateAttachmentForm';
  fields: Array<KeyValue>;
  handle: Scalars['String'];
  url: Scalars['String'];
};

export type ExternalDataSource = {
  __typename?: 'ExternalDataSource';
  access: ExternalDataSourceAccess;
  authUrl: Scalars['String'];
  dataUrl: Scalars['String'];
  externalId: Scalars['String'];
  id: Scalars['ID'];
  name: Scalars['String'];
  padId: Scalars['ID'];
  provider: ExternalProvider;
};

export type ExternalDataSourceAccess = {
  __typename?: 'ExternalDataSourceAccess';
  roles: Array<RoleAccess>;
  users: Array<UserAccess>;
};

export type ExternalDataSourceCreateInput = {
  externalId: Scalars['String'];
  name: Scalars['String'];
  padId: Scalars['ID'];
  provider: ExternalProvider;
};

export type ExternalDataSourceUpdateInput = {
  name?: InputMaybe<Scalars['String']>;
};

export type ExternalKey = {
  __typename?: 'ExternalKey';
  createdAt: Scalars['DateTime'];
  expiresAt?: Maybe<Scalars['DateTime']>;
  id: Scalars['ID'];
  lastError?: Maybe<Scalars['String']>;
  lastUsedAt?: Maybe<Scalars['DateTime']>;
};

export enum ExternalProvider {
  Googlesheets = 'googlesheets',
  Testdatasource = 'testdatasource'
}

export type KeyValue = {
  __typename?: 'KeyValue';
  key: Scalars['String'];
  value: Scalars['String'];
};

export type Mutation = {
  __typename?: 'Mutation';
  addTagToPad?: Maybe<Scalars['Boolean']>;
  attachFileToPad?: Maybe<Attachment>;
  createExternalDataSource?: Maybe<ExternalDataSource>;
  createPad: Pad;
  createRole: Role;
  createUserViaMagicLink: User;
  createWorkspace: Workspace;
  doNothing?: Maybe<Scalars['Boolean']>;
  duplicatePad: Pad;
  importPad: Pad;
  inviteUserToRole: Array<RoleInvitation>;
  pretendUser?: Maybe<Scalars['Boolean']>;
  removeAttachmentFromPad?: Maybe<Scalars['Boolean']>;
  removeExternalDataSource?: Maybe<Scalars['Boolean']>;
  removePad?: Maybe<Scalars['Boolean']>;
  removeRole?: Maybe<Scalars['Boolean']>;
  removeSelfFromRole?: Maybe<Scalars['Boolean']>;
  removeTagFromPad?: Maybe<Scalars['Boolean']>;
  removeUserFromRole?: Maybe<Scalars['Boolean']>;
  removeWorkspace?: Maybe<Scalars['Boolean']>;
  resendRegistrationMagicLinkEmail?: Maybe<Scalars['Boolean']>;
  setPadPublic: Pad;
  shareExternalDataSourceWithEmail?: Maybe<Scalars['Boolean']>;
  shareExternalDataSourceWithRole?: Maybe<Scalars['Boolean']>;
  shareExternalDataSourceWithUser?: Maybe<Scalars['Boolean']>;
  sharePadWithEmail?: Maybe<Scalars['Boolean']>;
  sharePadWithRole?: Maybe<Scalars['Boolean']>;
  sharePadWithSecret: Scalars['String'];
  sharePadWithUser?: Maybe<Scalars['Boolean']>;
  unshareExternalDataSourceWithRole?: Maybe<Scalars['Boolean']>;
  unshareExternalDataSourceWithUser?: Maybe<Scalars['Boolean']>;
  unshareNotebookWithSecret?: Maybe<Scalars['Boolean']>;
  unsharePadWithRole?: Maybe<Scalars['Boolean']>;
  unsharePadWithUser?: Maybe<Scalars['Boolean']>;
  updateExternalDataSource?: Maybe<ExternalDataSource>;
  updatePad: Pad;
  updateSelf: User;
  updateWorkspace: Workspace;
};


export type MutationAddTagToPadArgs = {
  padId: Scalars['ID'];
  tag: Scalars['String'];
};


export type MutationAttachFileToPadArgs = {
  handle: Scalars['ID'];
};


export type MutationCreateExternalDataSourceArgs = {
  dataSource: ExternalDataSourceCreateInput;
};


export type MutationCreatePadArgs = {
  pad: PadInput;
  workspaceId: Scalars['ID'];
};


export type MutationCreateRoleArgs = {
  role?: InputMaybe<RoleInput>;
};


export type MutationCreateUserViaMagicLinkArgs = {
  email: Scalars['String'];
};


export type MutationCreateWorkspaceArgs = {
  workspace: WorkspaceInput;
};


export type MutationDuplicatePadArgs = {
  document?: InputMaybe<Scalars['String']>;
  id: Scalars['ID'];
  targetWorkspace: Scalars['ID'];
};


export type MutationImportPadArgs = {
  source: Scalars['String'];
  workspaceId: Scalars['ID'];
};


export type MutationInviteUserToRoleArgs = {
  permission: PermissionType;
  roleId: Scalars['ID'];
  userId: Scalars['ID'];
};


export type MutationPretendUserArgs = {
  userId: Scalars['ID'];
};


export type MutationRemoveAttachmentFromPadArgs = {
  attachmentId: Scalars['ID'];
};


export type MutationRemoveExternalDataSourceArgs = {
  id: Scalars['ID'];
};


export type MutationRemovePadArgs = {
  id: Scalars['ID'];
};


export type MutationRemoveRoleArgs = {
  roleId: Scalars['ID'];
};


export type MutationRemoveSelfFromRoleArgs = {
  roleId: Scalars['ID'];
};


export type MutationRemoveTagFromPadArgs = {
  padId: Scalars['ID'];
  tag: Scalars['String'];
};


export type MutationRemoveUserFromRoleArgs = {
  roleId: Scalars['ID'];
  userId: Scalars['ID'];
};


export type MutationRemoveWorkspaceArgs = {
  id: Scalars['ID'];
};


export type MutationResendRegistrationMagicLinkEmailArgs = {
  email: Scalars['String'];
};


export type MutationSetPadPublicArgs = {
  id: Scalars['ID'];
  isPublic: Scalars['Boolean'];
};


export type MutationShareExternalDataSourceWithEmailArgs = {
  email?: InputMaybe<Scalars['String']>;
  id: Scalars['ID'];
  permissionType: PermissionType;
};


export type MutationShareExternalDataSourceWithRoleArgs = {
  id: Scalars['ID'];
  permissionType: PermissionType;
  roleId: Scalars['ID'];
};


export type MutationShareExternalDataSourceWithUserArgs = {
  id: Scalars['ID'];
  permissionType: PermissionType;
  userId: Scalars['ID'];
};


export type MutationSharePadWithEmailArgs = {
  canComment: Scalars['Boolean'];
  email: Scalars['String'];
  id: Scalars['ID'];
  permissionType: PermissionType;
};


export type MutationSharePadWithRoleArgs = {
  canComment: Scalars['Boolean'];
  id: Scalars['ID'];
  permissionType: PermissionType;
  roleId: Scalars['ID'];
};


export type MutationSharePadWithSecretArgs = {
  canComment: Scalars['Boolean'];
  id: Scalars['ID'];
  permissionType: PermissionType;
};


export type MutationSharePadWithUserArgs = {
  canComment: Scalars['Boolean'];
  id: Scalars['ID'];
  permissionType: PermissionType;
  userId: Scalars['ID'];
};


export type MutationUnshareExternalDataSourceWithRoleArgs = {
  id: Scalars['ID'];
  roleId: Scalars['ID'];
};


export type MutationUnshareExternalDataSourceWithUserArgs = {
  id: Scalars['ID'];
  userId: Scalars['ID'];
};


export type MutationUnshareNotebookWithSecretArgs = {
  id: Scalars['ID'];
  secret: Scalars['String'];
};


export type MutationUnsharePadWithRoleArgs = {
  id: Scalars['ID'];
  roleId: Scalars['ID'];
};


export type MutationUnsharePadWithUserArgs = {
  id: Scalars['ID'];
  userId: Scalars['ID'];
};


export type MutationUpdateExternalDataSourceArgs = {
  dataSource: ExternalDataSourceUpdateInput;
  id: Scalars['ID'];
};


export type MutationUpdatePadArgs = {
  id: Scalars['ID'];
  pad: PadInput;
};


export type MutationUpdateSelfArgs = {
  props: UserInput;
};


export type MutationUpdateWorkspaceArgs = {
  id: Scalars['ID'];
  workspace: WorkspaceInput;
};

export type Pad = {
  __typename?: 'Pad';
  access: PadAccess;
  attachments: Array<Attachment>;
  createdAt?: Maybe<Scalars['DateTime']>;
  icon?: Maybe<Scalars['String']>;
  id: Scalars['ID'];
  isPublic?: Maybe<Scalars['Boolean']>;
  myPermissionType?: Maybe<PermissionType>;
  name: Scalars['String'];
  tags: Array<Scalars['String']>;
  workspace?: Maybe<Workspace>;
};

export type PadAccess = {
  __typename?: 'PadAccess';
  roles?: Maybe<Array<RoleAccess>>;
  secrets?: Maybe<Array<SecretAccess>>;
  users?: Maybe<Array<UserAccess>>;
};

export type PadChanges = {
  __typename?: 'PadChanges';
  added: Array<Pad>;
  removed: Array<Scalars['ID']>;
  updated: Array<Pad>;
};

export type PadInput = {
  icon?: InputMaybe<Scalars['String']>;
  name?: InputMaybe<Scalars['String']>;
  tags?: InputMaybe<Array<Scalars['String']>>;
};

export type PageInput = {
  cursor?: InputMaybe<Scalars['String']>;
  maxItems: Scalars['Int'];
};

export type Pageable = ExternalDataSource | SharedResource;

export type PagedPadResult = {
  __typename?: 'PagedPadResult';
  count: Scalars['Int'];
  cursor?: Maybe<Scalars['String']>;
  hasNextPage: Scalars['Boolean'];
  items: Array<Pad>;
};

export type PagedResult = {
  __typename?: 'PagedResult';
  count: Scalars['Int'];
  cursor?: Maybe<Scalars['String']>;
  hasNextPage: Scalars['Boolean'];
  items: Array<Pageable>;
};

export type Permission = {
  __typename?: 'Permission';
  canComment: Scalars['Boolean'];
  createdAt?: Maybe<Scalars['DateTime']>;
  givenBy: User;
  id: Scalars['ID'];
  resource: Scalars['String'];
  type: PermissionType;
  user: User;
};

export enum PermissionType {
  Admin = 'ADMIN',
  Read = 'READ',
  Write = 'WRITE'
}

export type Query = {
  __typename?: 'Query';
  getCreateAttachmentForm: CreateAttachmentForm;
  getExternalDataSource: ExternalDataSource;
  getExternalDataSources: PagedResult;
  getPadById?: Maybe<Pad>;
  getWorkspaceById?: Maybe<Workspace>;
  me?: Maybe<User>;
  pads: PagedPadResult;
  padsByTag: PagedPadResult;
  self?: Maybe<User>;
  tags: Array<Scalars['String']>;
  version?: Maybe<Scalars['String']>;
  workspaces: Array<Workspace>;
};


export type QueryGetCreateAttachmentFormArgs = {
  fileName: Scalars['String'];
  fileType: Scalars['String'];
  padId: Scalars['ID'];
};


export type QueryGetExternalDataSourceArgs = {
  id: Scalars['ID'];
};


export type QueryGetExternalDataSourcesArgs = {
  page: PageInput;
};


export type QueryGetPadByIdArgs = {
  id: Scalars['ID'];
};


export type QueryGetWorkspaceByIdArgs = {
  id: Scalars['ID'];
};


export type QueryPadsArgs = {
  page: PageInput;
  workspaceId: Scalars['ID'];
};


export type QueryPadsByTagArgs = {
  page: PageInput;
  tag: Scalars['String'];
  workspaceId: Scalars['ID'];
};


export type QueryTagsArgs = {
  workspaceId: Scalars['ID'];
};

export type Role = {
  __typename?: 'Role';
  createdAt?: Maybe<Scalars['DateTime']>;
  id: Scalars['ID'];
  name: Scalars['String'];
  users: Array<User>;
  workspace: Workspace;
};

export type RoleAccess = {
  __typename?: 'RoleAccess';
  canComment: Scalars['Boolean'];
  permission: PermissionType;
  role: Role;
};

export type RoleInput = {
  name: Scalars['String'];
  workspaceId: Scalars['ID'];
};

export type RoleInvitation = {
  __typename?: 'RoleInvitation';
  expires_at?: Maybe<Scalars['DateTime']>;
  id: Scalars['ID'];
  role: Role;
  user: User;
};

export type SecretAccess = {
  __typename?: 'SecretAccess';
  canComment: Scalars['Boolean'];
  permission: PermissionType;
  secret: Scalars['String'];
};

export type ShareInvitation = {
  __typename?: 'ShareInvitation';
  email?: Maybe<Scalars['String']>;
};

export type SharedResource = {
  __typename?: 'SharedResource';
  canComment?: Maybe<Scalars['Boolean']>;
  permission: PermissionType;
  resource: Scalars['String'];
};

export type SharedWith = {
  __typename?: 'SharedWith';
  pendingInvitations: Array<ShareInvitation>;
  roles: Array<SharedWithRole>;
  users: Array<SharedWithUser>;
};

export type SharedWithRole = {
  __typename?: 'SharedWithRole';
  canComment: Scalars['Boolean'];
  permissionType: PermissionType;
  role: Role;
};

export type SharedWithUser = {
  __typename?: 'SharedWithUser';
  canComment: Scalars['Boolean'];
  permissionType: PermissionType;
  user: User;
};

export type Subscription = {
  __typename?: 'Subscription';
  hello?: Maybe<Scalars['String']>;
  padsChanged: PadChanges;
  subscribeToNothing?: Maybe<Scalars['Boolean']>;
  tagsChanged: TagChanges;
  workspacesChanged: WorkspacesChanges;
};


export type SubscriptionPadsChangedArgs = {
  workspaceId: Scalars['ID'];
};


export type SubscriptionTagsChangedArgs = {
  workspaceId: Scalars['ID'];
};

export type TagChanges = {
  __typename?: 'TagChanges';
  added: Array<TagRecord>;
  removed: Array<TagRecord>;
};

export type TagRecord = {
  __typename?: 'TagRecord';
  tag: Scalars['String'];
  workspaceId: Scalars['ID'];
};

export type User = {
  __typename?: 'User';
  createdAt?: Maybe<Scalars['DateTime']>;
  email?: Maybe<Scalars['String']>;
  id: Scalars['ID'];
  image?: Maybe<Scalars['String']>;
  name: Scalars['String'];
};

export type UserAccess = {
  __typename?: 'UserAccess';
  canComment: Scalars['Boolean'];
  permission: PermissionType;
  user: User;
};

export type UserInput = {
  name?: InputMaybe<Scalars['String']>;
};

export type Workspace = {
  __typename?: 'Workspace';
  createdAt?: Maybe<Scalars['DateTime']>;
  id: Scalars['ID'];
  isPublic?: Maybe<Scalars['Boolean']>;
  name: Scalars['String'];
  pads: PagedPadResult;
  roles: Array<Role>;
};


export type WorkspacePadsArgs = {
  page: PageInput;
};

export type WorkspaceInput = {
  name: Scalars['String'];
};

export type WorkspacesChanges = {
  __typename?: 'WorkspacesChanges';
  added: Array<Workspace>;
  removed: Array<Scalars['ID']>;
  updated: Array<Workspace>;
};

export type CreateNotebookMutationVariables = Exact<{
  workspaceId: Scalars['ID'];
  name: Scalars['String'];
}>;


export type CreateNotebookMutation = { __typename?: 'Mutation', createPad: { __typename?: 'Pad', id: string, name: string } };

export type CreateWorkspaceMutationVariables = Exact<{
  name: Scalars['String'];
}>;


export type CreateWorkspaceMutation = { __typename?: 'Mutation', createWorkspace: { __typename?: 'Workspace', id: string, name: string } };

export type DeleteNotebookMutationVariables = Exact<{
  id: Scalars['ID'];
}>;


export type DeleteNotebookMutation = { __typename?: 'Mutation', removePad?: boolean | null };

export type DeleteWorkspaceMutationVariables = Exact<{
  id: Scalars['ID'];
}>;


export type DeleteWorkspaceMutation = { __typename?: 'Mutation', removeWorkspace?: boolean | null };

export type DuplicateNotebookMutationVariables = Exact<{
  id: Scalars['ID'];
  targetWorkspace: Scalars['ID'];
  document?: InputMaybe<Scalars['String']>;
}>;


export type DuplicateNotebookMutation = { __typename?: 'Mutation', duplicatePad: { __typename?: 'Pad', id: string, name: string } };

export type ImportNotebookMutationVariables = Exact<{
  workspaceId: Scalars['ID'];
  source: Scalars['String'];
}>;


export type ImportNotebookMutation = { __typename?: 'Mutation', importPad: { __typename?: 'Pad', id: string, name: string } };

export type RenameWorkspaceMutationVariables = Exact<{
  id: Scalars['ID'];
  name: Scalars['String'];
}>;


export type RenameWorkspaceMutation = { __typename?: 'Mutation', updateWorkspace: { __typename?: 'Workspace', id: string, name: string } };

export type SetNotebookPublicMutationVariables = Exact<{
  id: Scalars['ID'];
  isPublic: Scalars['Boolean'];
}>;


export type SetNotebookPublicMutation = { __typename?: 'Mutation', setPadPublic: { __typename?: 'Pad', id: string, isPublic?: boolean | null } };

export type ShareNotebookWithSecretMutationVariables = Exact<{
  id: Scalars['ID'];
  permissionType: PermissionType;
  canComment: Scalars['Boolean'];
}>;


export type ShareNotebookWithSecretMutation = { __typename?: 'Mutation', sharePadWithSecret: string };

export type UnshareNotebookWithSecretMutationVariables = Exact<{
  id: Scalars['ID'];
  secret: Scalars['String'];
}>;


export type UnshareNotebookWithSecretMutation = { __typename?: 'Mutation', unshareNotebookWithSecret?: boolean | null };

export type UpdateNotebookIconMutationVariables = Exact<{
  id: Scalars['ID'];
  icon: Scalars['String'];
}>;


export type UpdateNotebookIconMutation = { __typename?: 'Mutation', updatePad: { __typename: 'Pad' } };

export type GetNotebookByIdQueryVariables = Exact<{
  id: Scalars['ID'];
}>;


export type GetNotebookByIdQuery = { __typename?: 'Query', getPadById?: { __typename?: 'Pad', id: string, name: string, myPermissionType?: PermissionType | null, icon?: string | null, isPublic?: boolean | null, access: { __typename?: 'PadAccess', users?: Array<{ __typename?: 'UserAccess', permission: PermissionType, user: { __typename?: 'User', id: string, name: string } }> | null, secrets?: Array<{ __typename?: 'SecretAccess', permission: PermissionType, secret: string }> | null }, workspace?: { __typename?: 'Workspace', id: string, name: string } | null } | null };

export type GetWorkspacesIDsQueryVariables = Exact<{ [key: string]: never; }>;


export type GetWorkspacesIDsQuery = { __typename?: 'Query', workspaces: Array<{ __typename?: 'Workspace', id: string, name: string }> };

export type GetWorkspacesQueryVariables = Exact<{ [key: string]: never; }>;


export type GetWorkspacesQuery = { __typename?: 'Query', workspaces: Array<{ __typename?: 'Workspace', id: string, name: string, pads: { __typename?: 'PagedPadResult', items: Array<{ __typename?: 'Pad', id: string, name: string, icon?: string | null, createdAt?: any | null }> } }> };


export const CreateNotebookDocument = gql`
    mutation CreateNotebook($workspaceId: ID!, $name: String!) {
  createPad(workspaceId: $workspaceId, pad: {name: $name}) {
    id
    name
  }
}
    `;

export function useCreateNotebookMutation() {
  return Urql.useMutation<CreateNotebookMutation, CreateNotebookMutationVariables>(CreateNotebookDocument);
};
export const CreateWorkspaceDocument = gql`
    mutation CreateWorkspace($name: String!) {
  createWorkspace(workspace: {name: $name}) {
    id
    name
  }
}
    `;

export function useCreateWorkspaceMutation() {
  return Urql.useMutation<CreateWorkspaceMutation, CreateWorkspaceMutationVariables>(CreateWorkspaceDocument);
};
export const DeleteNotebookDocument = gql`
    mutation DeleteNotebook($id: ID!) {
  removePad(id: $id)
}
    `;

export function useDeleteNotebookMutation() {
  return Urql.useMutation<DeleteNotebookMutation, DeleteNotebookMutationVariables>(DeleteNotebookDocument);
};
export const DeleteWorkspaceDocument = gql`
    mutation DeleteWorkspace($id: ID!) {
  removeWorkspace(id: $id)
}
    `;

export function useDeleteWorkspaceMutation() {
  return Urql.useMutation<DeleteWorkspaceMutation, DeleteWorkspaceMutationVariables>(DeleteWorkspaceDocument);
};
export const DuplicateNotebookDocument = gql`
    mutation DuplicateNotebook($id: ID!, $targetWorkspace: ID!, $document: String) {
  duplicatePad(id: $id, targetWorkspace: $targetWorkspace, document: $document) {
    id
    name
  }
}
    `;

export function useDuplicateNotebookMutation() {
  return Urql.useMutation<DuplicateNotebookMutation, DuplicateNotebookMutationVariables>(DuplicateNotebookDocument);
};
export const ImportNotebookDocument = gql`
    mutation ImportNotebook($workspaceId: ID!, $source: String!) {
  importPad(workspaceId: $workspaceId, source: $source) {
    id
    name
  }
}
    `;

export function useImportNotebookMutation() {
  return Urql.useMutation<ImportNotebookMutation, ImportNotebookMutationVariables>(ImportNotebookDocument);
};
export const RenameWorkspaceDocument = gql`
    mutation RenameWorkspace($id: ID!, $name: String!) {
  updateWorkspace(id: $id, workspace: {name: $name}) {
    id
    name
  }
}
    `;

export function useRenameWorkspaceMutation() {
  return Urql.useMutation<RenameWorkspaceMutation, RenameWorkspaceMutationVariables>(RenameWorkspaceDocument);
};
export const SetNotebookPublicDocument = gql`
    mutation setNotebookPublic($id: ID!, $isPublic: Boolean!) {
  setPadPublic(id: $id, isPublic: $isPublic) {
    id
    isPublic
  }
}
    `;

export function useSetNotebookPublicMutation() {
  return Urql.useMutation<SetNotebookPublicMutation, SetNotebookPublicMutationVariables>(SetNotebookPublicDocument);
};
export const ShareNotebookWithSecretDocument = gql`
    mutation ShareNotebookWithSecret($id: ID!, $permissionType: PermissionType!, $canComment: Boolean!) {
  sharePadWithSecret(
    id: $id
    permissionType: $permissionType
    canComment: $canComment
  )
}
    `;

export function useShareNotebookWithSecretMutation() {
  return Urql.useMutation<ShareNotebookWithSecretMutation, ShareNotebookWithSecretMutationVariables>(ShareNotebookWithSecretDocument);
};
export const UnshareNotebookWithSecretDocument = gql`
    mutation UnshareNotebookWithSecret($id: ID!, $secret: String!) {
  unshareNotebookWithSecret(id: $id, secret: $secret)
}
    `;

export function useUnshareNotebookWithSecretMutation() {
  return Urql.useMutation<UnshareNotebookWithSecretMutation, UnshareNotebookWithSecretMutationVariables>(UnshareNotebookWithSecretDocument);
};
export const UpdateNotebookIconDocument = gql`
    mutation UpdateNotebookIcon($id: ID!, $icon: String!) {
  updatePad(id: $id, pad: {icon: $icon}) {
    __typename
  }
}
    `;

export function useUpdateNotebookIconMutation() {
  return Urql.useMutation<UpdateNotebookIconMutation, UpdateNotebookIconMutationVariables>(UpdateNotebookIconDocument);
};
export const GetNotebookByIdDocument = gql`
    query GetNotebookById($id: ID!) {
  getPadById(id: $id) {
    id
    name
    myPermissionType
    icon
    isPublic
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

export function useGetNotebookByIdQuery(options: Omit<Urql.UseQueryArgs<GetNotebookByIdQueryVariables>, 'query'>) {
  return Urql.useQuery<GetNotebookByIdQuery>({ query: GetNotebookByIdDocument, ...options });
};
export const GetWorkspacesIDsDocument = gql`
    query GetWorkspacesIDs {
  workspaces {
    id
    name
  }
}
    `;

export function useGetWorkspacesIDsQuery(options?: Omit<Urql.UseQueryArgs<GetWorkspacesIDsQueryVariables>, 'query'>) {
  return Urql.useQuery<GetWorkspacesIDsQuery>({ query: GetWorkspacesIDsDocument, ...options });
};
export const GetWorkspacesDocument = gql`
    query GetWorkspaces {
  workspaces {
    id
    name
    pads(page: {maxItems: 10000}) {
      items {
        id
        name
        icon
        createdAt
      }
    }
  }
}
    `;

export function useGetWorkspacesQuery(options?: Omit<Urql.UseQueryArgs<GetWorkspacesQueryVariables>, 'query'>) {
  return Urql.useQuery<GetWorkspacesQuery>({ query: GetWorkspacesDocument, ...options });
};