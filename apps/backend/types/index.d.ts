/* Basic */

type URI = string;
type ID = string;

/* Business objects */

type User = {
  id: string
  name: string
  email: string
  image: string
  emailVerified?: number | Date
};

type UserWithSecret = User & {
  secret: string
  accessToken?: string
};

type UserKey = {
  id: string
  user_id: string
  validated_at?: number
  validation_msg_sent_at?: number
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

type PermissionType = 'READ' | 'WRITE' | 'ADMIN';

type Changes<T> = {
  added: Array<T>
  updated: Array<T>
  removed: string[]
};

type Resource = {
  type: string
  id: string
};


/* Data Tables */

type TableRecordIdentifier = {
  id: string
};

type TableRecordDelete = {
  table: string
  action: 'delete'
  args: TableRecordIdentifier
};

type TableRecodPut<T> = {
  table: string
  action: 'put' | 'delete'
  args: T
};

type TableRecordChanges<T> = TableRecordPut<T> | 1;

type PermissionRecord = {
  id: string
  resource_type: string
  resource_uri: string
  resource_id: string
  user_id: string
  given_by_user_id: string
  type: PermissionType
  role_id: string
  parent_resource_uri: string
  parent_permission_id: string
  can_comment: boolean
  created_at: number
};

interface DataTable<T> {
  delete(key: Key): Promise<void>
  get(key: Key): Promise<T>
  put(key: Key): Promise<void>
  query(params: any): Promise<{
    Items: Array<T>
    LastEvaluatedKey?: string
  }>
  __deci_observed__?: boolean
};

type DataTables = {
  users: DataTable<UserWithSecret>
  permissions: DataTable<PermissionRecord>
  [tableName: string]: DataTable<any>
};

interface DynamoDbQuery {
  IndexName: string
  KeyConditionExpression: string
  ExpressionAttributeValues: Record<string, string>
  ExclusiveStartKey?: string
  FilterExpression?: string
};

/* Lambda */

type WSRequest = import('aws-lambda').APIGatewayProxyEventV2 & {
  requestContext: {
    connectionId: string
  }
};