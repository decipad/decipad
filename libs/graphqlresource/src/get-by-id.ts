import { UserInputError } from 'apollo-server-lambda';
import {
  ID,
  GraphqlContext,
  ConcreteRecord,
  GraphqlObjectType,
} from '@decipad/backendtypes';
import { expectAuthenticatedAndAuthorized } from './authorization';
import { Resource } from './';

export type GetByIdFunction<GraphqlT extends GraphqlObjectType> = (
  _: any,
  { id }: { id: ID },
  context: GraphqlContext
) => Promise<GraphqlT>;

export function getById<
  RecordT extends ConcreteRecord,
  GraphqlT extends GraphqlObjectType,
  CreateT,
  UpdateT
>(
  resource: Resource<RecordT, GraphqlT, CreateT, UpdateT>
): GetByIdFunction<GraphqlT> {
  return async function (_: any, { id }: { id: ID }, context: GraphqlContext) {
    console.log('A1');
    const data = await resource.dataTable();
    const record = await data.get({ id });
    console.log('A2');
    if (record == undefined) {
      throw new UserInputError(`No such ${resource.resourceTypeName}`);
    }
    console.log('A3');
    if (!resource.isPublic?.(record)) {
      console.log('A4');
      await expectAuthenticatedAndAuthorized(
        `/${resource.resourceTypeName}/${id}`,
        context,
        'READ'
      );
    } else {
      console.log('IZ PUBLIC');
    }

    return resource.toGraphql(record);
  };
}
