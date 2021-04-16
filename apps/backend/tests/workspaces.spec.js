'use strict';

/* eslint-env jest */

const test = require('./utils/test-with-sandbox');
const box = require('./utils/call-sandbox');
const Automerge = require('automerge');

test('/test', () => {
  it('POST /workspaces/:id', () => {
    const workspace = {
      value: {
        id: 'workspaceid1',
        name: 'workspace one',
        permissions: []
      }
    }
    const doc = Automerge.from(workspace, 'agent id 1')
    return box.put('/workspaces/workspaceid1', Automerge.save(doc))
  });
});

function timeout(ms) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(), ms);
  });
}
