import auth from '../auth';
import { setUser } from '@sentry/serverless';

export default () =>
  async ({ context }: { context: any }) => {
    const { user } = await auth(context.event);
    context.user = user;
    if (user) {
      setUser({ id: user.id });
    }
    return context;
  };
