import { forbiddenOrigins } from './forbiddenOrigins';

export function inProd(): boolean {
  return 'location' in window && forbiddenOrigins.has(window.location.origin);
}
