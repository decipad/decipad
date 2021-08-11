import {
  DataTable,
  ConcreteRecord,
  GraphqlObjectType,
} from '@decipad/backendtypes';
import { getById } from './get-by-id';

export interface Resource<
  DataTableType extends ConcreteRecord,
  GraphqlType extends GraphqlObjectType
> {
  resourceTypeName: string;
  dataTable: () => Promise<DataTable<DataTableType>>;
  toGraphql: (d: DataTableType) => GraphqlType;
}

export default function <
  DataTableType extends ConcreteRecord,
  GraphqlType extends GraphqlObjectType = DataTableType
>(resource: Resource<DataTableType, GraphqlType>) {
  return {
    getById: getById(resource),
  };
}
