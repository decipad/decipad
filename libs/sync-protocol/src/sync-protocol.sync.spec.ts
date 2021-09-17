import waitForExpect from 'wait-for-expect';
import { Array as YArray, Map as YMap, Text as YText } from 'yjs';
import { getDefined } from '@decipad/utils';
import { onConnect, onMessage, WSSharedDoc } from '.';
import { SendFunction, BroadcastFunction } from './shared';
import { Replica } from './test-utils';

describe('sync protocol', () => {
  let doc: WSSharedDoc | undefined;
  let replicas: Record<string, Replica> | undefined;
  let broadcast: BroadcastFunction | undefined;
  let send: SendFunction | undefined;
  beforeAll(() => {
    replicas = {
      replica1: new Replica('replica1', 'docname'),
      replica2: new Replica('replica2', 'docname'),
      replica3: new Replica('replica3', 'docname'),
    };

    send = async (replicaName: string, message: Uint8Array) => {
      const replica = getDefined(
        getDefined(replicas)[replicaName as keyof typeof replicas],
        `no replica named ${replicaName}`
      );
      onMessage(replicaName, replica.doc, message, getDefined(send));
    };

    broadcast = async (from: string, name: string, message: Uint8Array) => {
      expect(name).toBe('docname');
      for (const replicaName of Object.keys(getDefined(replicas))) {
        getDefined(send)(replicaName, message);
      }
      // update central replica
      onMessage(from, getDefined(doc), message, getDefined(send));
    };

    doc = new WSSharedDoc('docname', 'local', broadcast);

    // set the broadcast channel
    for (const replica of Object.values(getDefined(replicas))) {
      replica.broadcast = getDefined(broadcast);
    }

    onConnect('replica1', getDefined(doc), getDefined(send));
    onConnect('replica2', getDefined(doc), getDefined(send));
    onConnect('replica3', getDefined(doc), getDefined(send));
  });

  it('can replicate a document', async () => {
    const r = getDefined(replicas).replica1;
    r.doc.transact(() => {
      const nodes = r.doc.getArray('value');
      const node = new YMap();
      nodes.push([node]);
      const children = new YArray();
      node.set('children', children);
      const textNode = new YMap();
      children.push([textNode]);
      const text = new YText('initial text content');
      textNode.set('text', text);
    });

    const allReplicas = [{ doc }].concat(Object.values(getDefined(replicas)));

    await waitForExpect(() => {
      for (const rep of allReplicas) {
        expect(getDefined(rep.doc).getArray('value').toJSON()).toMatchObject([
          {
            children: [
              {
                text: 'initial text content',
              },
            ],
          },
        ]);
      }
    }, 4500);
  });
});
