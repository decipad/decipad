import { Computer } from '@decipad/computer';
import { RemoteComputer } from './types';

export const getRemoteComputer = (): RemoteComputer => new Computer();
