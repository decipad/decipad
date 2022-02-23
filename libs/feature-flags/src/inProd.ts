import { forbiddenOrigins } from './forbiddenOrigins';

export function inProd(): boolean {
  return (
    'window' in global &&
    'location' in window &&
    forbiddenOrigins.has(window.location.origin)
  );
}
