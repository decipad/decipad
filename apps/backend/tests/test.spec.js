'use strict';

/* eslint-env jest */

const tiny = require('tiny-json-http');
const sandbox = require('@architect/sandbox');
const path = require('path');
const rimraf = require('rimraf');

describe('/test', () => {
  let beforeWorkingDir;
  beforeAll(() => {
    beforeWorkingDir = process.cwd();
    process.chdir(path.join(__dirname, '..'));
  });
  beforeAll((done) => {
    rimraf(path.join(process.cwd(), '.kafka_lite_data'), done);
  });

  beforeAll(() => sandbox.start({ quiet: true }));
  afterAll(() => sandbox.end());
  afterAll(() => {
    process.chdir(beforeWorkingDir);
  });

  it('GET /test/a', () => {
    expect.assertions(1);
    return tiny.get({ url: 'http://localhost:3333/test/a' }).catch((err) => {
      expect(err).toMatchObject({ statusCode: 404 });
    });
  });

  it('POST /test', () => {
    return tiny.post({ url: 'http://localhost:3333/test?a=b' });
  });

  it('waits a bit', () => timeout(1000));

  it('GET /test/a', async () => {
    const result = await tiny.get({ url: 'http://localhost:3333/test/a' });
    expect(result.body).toMatchObject({
      key: 'a',
      value: 'b',
    });
  });
});

function timeout(ms) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(), ms);
  });
}
