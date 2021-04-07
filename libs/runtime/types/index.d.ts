declare module Sync {
  import { List, Doc } from 'automerge';
  import { Node } from 'slate';
  export { Node }
}

type Id = string

interface Session {
  user: User
}

interface User {
  id: Id
  name: string
  email: string
  avatar: string
}

interface Workspace {
  id: Id
  name: string
  permissions: Permission[]
}

interface Folder {
  id: Id
  workspaceId: string
  name: string
  permissions: Permission[]
}

interface Permission {
  id: Id
  role: RoleId
  isOwner: boolean
  canRead: boolean
  canWrite: boolean
}

interface Pad {
  id: Id
  name: string
  workspaceId: string
  folderId: string
  lastUpdatedAt: Date
}

type RoleId = string

type SyncPadValue = Sync.List<Sync.Node>

type SyncPadDoc = Sync.Doc<{ children: SyncValue }>

interface ExtendedSlateOperation {
  type: string;
  isRemote: boolean;
}