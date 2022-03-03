import { User } from '@decipad/backendtypes';
import { authenticate, AuthResult } from '@decipad/services/authentication';
import { APIGatewayProxyEventV2 } from 'aws-lambda';

function hasUser(authResult: AuthResult): boolean {
  return !!authResult.user;
}

export default () =>
  async ({
    context,
  }: {
    context: { event: APIGatewayProxyEventV2; user: User | undefined };
  }) => {
    const auth = (await authenticate(context.event)).find(hasUser);
    if (auth) {
      context.user = auth.user;
    }

    return context;
  };
