import { notFound } from '@hapi/boom';
import handle from '../handle';
import { generateHandler } from './generate';
import { gifHandler } from './gif';
import { stockHandler } from './stock';
import { unsplashTrackingHandler } from './unsplashTracking';

export const handler = handle(async (event) => {
  const method = event.rawPath.replace('/api/image/', '');

  switch (method) {
    case 'generate':
      return generateHandler(event);
    case 'gif':
      return gifHandler(event);
    case 'stock':
      return stockHandler(event);
    case 'unsplash/tracking':
      return unsplashTrackingHandler(event);
    default:
      throw notFound(`Method ${method} not found`);
  }
});
