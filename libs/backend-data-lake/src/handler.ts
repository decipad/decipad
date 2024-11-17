import serverlessExpress from '@codegenie/serverless-express';
import { routes } from './routes';

const app = routes('/api/');

export const handler = serverlessExpress({ app });
