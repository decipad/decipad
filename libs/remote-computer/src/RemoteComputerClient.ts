import type { Worker as NodeWorker } from 'node:worker_threads';
import type { RemoteWorker } from '@decipad/remote-computer-worker/client';
import { createWorkerClient } from '@decipad/remote-computer-worker/client';
import type { ComputeRequest } from '@decipad/computer-interfaces';
import type { IRemoteComputer } from './types';

export class RemoteComputerClient
  implements Pick<IRemoteComputer, 'pushCompute'>
{
  private worker: RemoteWorker<object, object>;
  constructor(worker: Worker | NodeWorker) {
    this.worker = createWorkerClient(worker);
  }

  private call<T>(method: string, params: object) {
    return this.worker.call<T>(method, params);
  }

  pushCompute(req: ComputeRequest): Promise<void> {
    return this.call('pushCompute', req);
  }
}

export const createRemoteComputerClient = (worker: NodeWorker) =>
  new RemoteComputerClient(worker);
