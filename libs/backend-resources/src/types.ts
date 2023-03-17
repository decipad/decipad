import {
  ConcreteRecord,
  PermissionType,
  User,
  DataTable,
} from '@decipad/backendtypes';

export type BackendResourceDef<DataTableType extends ConcreteRecord> = {
  name: string;
  delegateAccessToParentResource?: boolean;
  parentResourceUriFromRecord?: (args: DataTableType) => string;
  dataTable: () => Promise<DataTable<DataTableType>>;
  isPublic?: (record: DataTableType) => boolean | undefined;
};

export type BackendResource = {
  expectAuthorized: (params: {
    recordId: string;
    minimumPermissionType: PermissionType;
    user?: User;
  }) => Promise<PermissionType>;
  getResourceIds: (recordId: string) => Promise<string[]>;
};
