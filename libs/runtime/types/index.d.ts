interface Session {
  user: User
}

interface User {
  id: string
  name: string
  email: string
  avatar: string
}

interface Workspace {
  id: string
  name: string
  permissions: Permission[]
}

interface Folder {
  id: string
  parentWorkspaceId: string
  name: string
  permissions: Permission[]
}

type Permission = {
  id: string
  role: RoleId
  isOwner: boolean
  canRead: boolean
  canWrite: boolean
}

type RoleId = string