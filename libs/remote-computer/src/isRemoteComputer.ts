// eslint-disable-next-line no-restricted-imports
import { RemoteComputerClient } from './RemoteComputerClient';

export const isRemoteComputer = (c: unknown): c is RemoteComputerClient =>
  c instanceof RemoteComputerClient;
