import type { URI, Resource } from '@decipad/backendtypes';

export const roomNameFromResource = (
  resource: string,
  protocol: 'sync-scenarios-1'
) => `${resource}/${protocol}`;

export const resourceFromRoomName = (roomName: string): Resource => {
  const [, type, id] = roomName.split('/');
  return {
    type,
    id,
  };
};
