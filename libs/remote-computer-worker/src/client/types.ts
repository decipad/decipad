import type { SharedRPC } from '../utils/SharedRPC';

export interface ClientWorkerContext {
  rpc: SharedRPC;
  finalizationRegistry: FinalizationRegistry<string>;
}
