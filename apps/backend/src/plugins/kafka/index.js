function extendCloudFormation({ arc, cloudformation, stage='staging', inventory }) {
  return cloudformation // do nothing for now
}

const newLambdas = [
  // {
  //   src: '/Users/filmaj/src/my-arc-project/src/rules/rule-one',
  //   body: 'exports.handler = async function (ruleEvent) { console.log(ruleEvent) }'
  // }
] // nothing for now

function pluginFunctions ({arc, inventory}) {
  return newLambdas
}

const sandbox = {
  start: async ({ arc, inventory, services }) => {
    if (services.kafka) {
      throw new Error('kafka service already defined')
    }
    services.kafka = new KafkaSimulation(inventory)
    await services.kafka.start()
  },
  end: async ({ arc, inventory, services }) => {
    if (!services.kafka) {
      throw new Error('kafka service is not defined')
    }
    await services.kafka.stop()
  }
}

module.exports = {
  package: extendCloudFormation,
  pluginFunctions,
  sandbox
}