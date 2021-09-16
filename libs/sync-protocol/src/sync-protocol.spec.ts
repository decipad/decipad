import { getDefined } from '@decipad/utils';
import { onConnect, onMessage, onClose, WSSharedDoc } from '.';
import { Replica } from './test-utils';

describe('sync protocol', () => {
  it('changes awareness on connect', (done) => {
    const replicas = {
      replica1: new Replica('replica1', 'docname'),
      replica2: new Replica('replica 2', 'docname'),
      replica3: new Replica('replica 3', 'docname'),
    };

    const send = async (replicaName: string, message: Uint8Array) => {
      console.log('send message to', replicaName, message);
      const replica = getDefined(
        replicas[replicaName as keyof typeof replicas],
        `no replica named ${replicaName}`
      );
      onMessage(replicaName, replica.doc, message, send);
    };

    const broadcast = async (name: string, message: Uint8Array) => {
      console.log('broadcast', message);
      expect(name).toBe('docname');
      for (const replicaName of Object.keys(replicas)) {
        send(replicaName, message);
      }
    };

    // set the broadcast channel
    for (const replica of Object.values(replicas)) {
      replica.broadcast = broadcast;
    }

    const doc = new WSSharedDoc('docname', broadcast);

    onConnect('replica1', doc, send);
    onConnect('replica2', doc, send);
    onConnect('replica3', doc, send);

    for (const replica of Object.values(replicas)) {
      replica.setLocalState({
        name: 'fake user 1',
        email: 'email 1',
      });
    }

    doc.on('update', () => {
      expect(doc.awareness.doc).toMatchInlineSnapshot(`Object {}`);
      done();
    });
  });

  it.todo('changes awareness on disconnect');

  it.todo('syncs doc changes');
});
