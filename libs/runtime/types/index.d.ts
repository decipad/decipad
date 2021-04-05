interface Workspace {
  id: string
  name: string
  permissions: Permissions
}

type Permissions = Permission[]

type Permission = {
  id: string,
  role: RoleId,
  isOwner: boolean,
  canRead: boolean,
  canWrite: boolean
}

type RoleId = string