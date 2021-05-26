'use strict';

const tables = require('../tables');

async function subscribe(subscriptionId, user, resource) {
  const data = await tables();
  const newSubscription = {
    id: subscriptionId,
    user_id: user.id,
    resource_url: resource,
  };
  await data.subscriptions.put(newSubscription);

  // We return a fake async iterator because, in reality,
  // updates are sent through another process.
  return fakeAsyncIterator();
}

module.exports.subscribe = subscribe;

function fakeAsyncIterator() {
  return {
    async *[Symbol.asyncIterator]() {
      // do nothing
    },
  };
}
