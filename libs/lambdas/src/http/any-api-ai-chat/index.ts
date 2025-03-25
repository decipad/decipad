import { services } from '@architect/functions';
import handle from '../handle';

export const handler = handle(async () => {
  const servicesResponse = await services();
  return {
    statusCode: 200,
    body: JSON.stringify(servicesResponse),
  };
});
