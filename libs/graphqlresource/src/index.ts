import {
  DataTable,
  ConcreteRecord,
  GraphqlObjectType,
} from '@decipad/backendtypes';
import { getById } from './get-by-id';
import { create } from './create';

export interface Resource<
  DataTableType extends ConcreteRecord,
  GraphqlType extends GraphqlObjectType,
  CreateInputType
> {
  resourceTypeName: string;
  dataTable: () => Promise<DataTable<DataTableType>>;
  toGraphql: (d: DataTableType) => GraphqlType;
  newRecordFrom: (d: CreateInputType) => DataTableType;
}

export default function <
  DataTableType extends ConcreteRecord,
  GraphqlType extends GraphqlObjectType,
  CreateInputType
>(resourceType: Resource<DataTableType, GraphqlType, CreateInputType>) {
  return {
    getById: getById(resourceType),
    create: create(resourceType),
  };
}
