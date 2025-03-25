const deploy = {
  start: async (all) => {
    return all.cloudformation;
  },
  services: ({arc, inventory}) => {
    const lambdaUrls = (arc['lambda-urls'] ?? []).map((lambda) => lambda.join(' '));
    const lambdas = lambdaUrls.map((lambda) => {
      const lambdaDef = inventory.get.http(lambda);
      if (!lambdaDef) {
        throw new Error(`Lambda ${lambda} not found`);
      }
      return lambdaDef;
    });
    console.log('lambdas', lambdas);
    return {'mykey': 'myvalue'}
  }
}

const sandbox = {
  start: () => {
    return Promise.resolve();
  },
  end: () => {
    return Promise.resolve();
  }
}

module.exports = {
  deploy,
  sandbox
}