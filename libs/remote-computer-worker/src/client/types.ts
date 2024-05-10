import type { RPC } from '@mixer/postmessage-rpc';

export interface ClientWorkerContext {
  rpc: RPC;
  finalizationRegistry: FinalizationRegistry<string>;
}
