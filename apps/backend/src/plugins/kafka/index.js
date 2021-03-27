const invokeLambda = require('@architect/sandbox/src/invoke-lambda')
const path = require('path')
const kafkaServer = require('../../../../../libs/kafka-lite/src/server')
const createKafkaListeners = require('./kafka-listeners')
const ensureTopics = require('./ensure-topics')

console.log('loading kafka plugin...')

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
  start: ({ arc, inventory, services }) => {
    console.log('starting kafka-lite...')
    if (services.kafka) {
      throw new Error('kafka service already defined')
    }
    if (services.kafka_listeners) {
      throw new Error('kafka listeners already defined')
    }

    const topics = arc['kafka-topics'].map((topic) => {
      if (!Array.isArray(topic)) {
        topic = [topic]
      }

      const [topicName, numPartitions = 1] = topic
      return {
        topic: topicName,
        numPartitions
      }
    })

    return new Promise(async (resolve, reject) => {
      const server = services.kafka = await kafkaServer({ nodeId: 0, clusterId: 'sandbox' })
      server.on('error', reject)
      server.listen(9092, 'localhost', () => {
        server.off('error', reject)
        resolve()
      })
    }).then(async () => {
      if (topics) {
        console.log('GOING TO ENSURE TOPICS ARE CREATED:', topics)
        return ensureTopics(topics)
      }
    }).then(async () => {
      const cwd = inventory.inv._project.src
      if (topics) {
        const config = {
          runtime: 'nodejs'
        }
        const topicsWithHandlersMap = {}
        for (const { topic } of topics) {
          topicsWithHandlersMap[topic] = (event) => {
            const src = path.join(cwd, 'src', 'kafka-consumers', topic)
            invokeLambda({ inventory, lambda: { src, config }, event }, (err) => {
              if (err) {
                throw err
              }
            })
          }
        }
        services.kafka_listeners = await createKafkaListeners(topicsWithHandlersMap)
        return services.kafka_listeners.start()
      }
    })
  },
  end: ({ arc, inventory, services }) => {
    if (!services.kafka) {
      throw new Error('kafka service is not defined')
    }
    return new Promise((resolve, reject) => {
      services.kafka.close(resolve)
    }).then(() => {
      if (services.kafka_listeners) {
        return services.kafka_listeners.stop()
      }
    })
  }
}

module.exports = {
  package: extendCloudFormation,
  pluginFunctions,
  sandbox
}