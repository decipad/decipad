type User = {
  id: string
  name: string
  email: string
  image: string
  emailVerified?: number | Date
};

type UserWithSecret = User & {
  secret: string
};

type Role = {
  id: string
  name: string
  workspace: Workspace
  users: User[]
};

type RoleAccess = {
  role: Role
  permission: PermissionType
  canComment: Boolean
};

type RoleInvitation = {
  id: string
  role: Role
  user: User
  expires_at: Date
};

type Workspace = {
  id: string
  name: string
  roles: Role[]
};

type UserAccess = {
  user: User
  permission: PermissionType
  canComment: Boolean
};

type PadAccess = {
  roles: RoleAccess[]
  users: UserAccess[]
};

type Pad = {
  id: string
  name: string
  access: PadAccess
  workspace: Workspace
};

type VerificationRequest = {
  id: string
  identifier: string
  token: string
  baseUrl: string
  expires: number
};

type Changes<T> = {
  added: Array<T>
  updated: Array<T>
  removed: string[]
}