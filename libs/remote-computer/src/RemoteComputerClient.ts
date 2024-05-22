import type { Worker as NodeWorker } from 'node:worker_threads';
import type { RemoteWorker } from '@decipad/remote-computer-worker/client';
import { createWorkerClient } from '@decipad/remote-computer-worker/client';
import type {
  Computer,
  ComputeDeltaRequest,
} from '@decipad/computer-interfaces';

export class RemoteComputerClient
  implements Pick<Computer, 'pushComputeDelta'>
{
  private worker: RemoteWorker<object, object>;
  constructor(worker: Worker | NodeWorker) {
    this.worker = createWorkerClient(worker);
  }

  private call<T>(method: string, params: object) {
    return this.worker.call<T>(method, params);
  }

  pushComputeDelta(req: ComputeDeltaRequest): Promise<void> {
    return this.call('pushComputeDelta', req);
  }
}

export const createRemoteComputerClient = (worker: Worker | NodeWorker) =>
  new RemoteComputerClient(worker);
