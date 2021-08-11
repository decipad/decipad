import {
  DataTable,
  ConcreteRecord,
  GraphqlObjectType,
} from '@decipad/backendtypes';
import { getById } from './get-by-id';
import { create } from './create';
import { update } from './update';
import { remove } from './remove';
import { shareWithUser } from './share-with-user';

export interface Resource<
  DataTableType extends ConcreteRecord,
  GraphqlType extends GraphqlObjectType,
  CreateInputType,
  UpdateInputType
> {
  resourceTypeName: string;
  dataTable: () => Promise<DataTable<DataTableType>>;
  toGraphql: (d: DataTableType) => GraphqlType;
  newRecordFrom: (d: CreateInputType) => DataTableType;
  updateRecordFrom: (
    old: DataTableType,
    input: UpdateInputType
  ) => DataTableType;
}

export default function <
  DataTableType extends ConcreteRecord,
  GraphqlType extends GraphqlObjectType,
  CreateInputType,
  UpdateInputType
>(
  resourceType: Resource<
    DataTableType,
    GraphqlType,
    CreateInputType,
    UpdateInputType
  >
) {
  return {
    getById: getById(resourceType),
    create: create(resourceType),
    update: update(resourceType),
    remove: remove(resourceType),
    shareWithUser: shareWithUser(resourceType),
  };
}
