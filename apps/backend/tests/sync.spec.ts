/* eslint-env jest */

import test from './utils/test-with-sandbox';
import { withAuth } from './utils/call-simple';
import auth from './utils/auth';
import Automerge from 'automerge';
import { encode } from '../lib/resource';
import { timeout } from './utils/timeout';

test('sync docs', () => {
  let call: ReturnType<typeof withAuth>;
  const pad = {
    value: {
      id: 'padid1',
      name: 'pad one',
      permissions: [],
      tags: [],
    },
  };
  let doc = Automerge.from(pad, 'agent id 1');

  beforeAll(async () => {
    call = withAuth((await auth()).token);
  });

  it('PUT /api/syncdoc/:id', () => {
    return call(`/api/syncdoc/${encode('/pads/padid')}`, {
      method: 'PUT',
      body: Automerge.save(doc),
      headers: {
        'Content-Type': 'text/plain',
      },
    });
  });

  it('waits a bit', () => timeout(1000));

  it('GET /api/syncdoc/:id', async () => {
    const doc = await (
      await call(`/api/syncdoc/${encode('/pads/padid')}`)
    ).text();
    expect(typeof doc).toBe('string');
    const pad2 = Automerge.load(doc, 'agent id 1');
    expect(pad2).toMatchObject(pad);
  });

  it('change and PUT again', async () => {
    doc = Automerge.change(doc, (doc) => {
      doc.value.name = 'pad name was changed';
    });

    return call(`/api/syncdoc/${encode('/pads/padid')}`, {
      method: 'PUT',
      body: Automerge.save(doc),
      headers: {
        'Content-Type': 'text/plain',
      },
    });
  });

  it('waits a bit', () => timeout(1000));

  it('GET /api/syncdoc/:id 2', async () => {
    const doc = await (
      await call(`/api/syncdoc/${encode('/pads/padid')}`)
    ).text();
    expect(typeof doc).toBe('string');
    const pad2 = Automerge.load(doc, 'agent id 1');
    expect(pad2).toMatchObject({
      value: {
        id: 'padid1',
        name: 'pad name was changed',
        permissions: [],
        tags: [],
      },
    });
  });

  it('PUT /api/syncdoc/:id/changes replicates only changes', async () => {
    const before = doc;
    doc = Automerge.change(doc, (doc) => {
      doc.value.name = 'pad name was changed again';
    });

    return call(`/api/syncdoc/${encode('/pads/padid')}/changes`, {
      method: 'PUT',
      body: JSON.stringify(Automerge.getChanges(before, doc)),
      headers: {
        'Content-Type': 'application/json',
      },
    });
  });

  it('waits a bit', () => timeout(1000));

  it('GET /api/syncdoc/:id', async () => {
    const doc = await (
      await call(`/api/syncdoc/${encode('/pads/padid')}`)
    ).text();
    expect(typeof doc).toBe('string');
    const pad2 = Automerge.load(doc, 'agent id 1');
    expect(pad2).toMatchObject({
      value: {
        id: 'padid1',
        name: 'pad name was changed again',
        permissions: [],
        tags: [],
      },
    });
  }, 10000);
});
