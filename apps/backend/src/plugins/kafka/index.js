const invokeLambda = require('@architect/sandbox/src/invoke-lambda')
const path = require('path')
const { readFileSync } = require('fs')
const kafkaServer = require('../../../../../libs/kafka-lite/src/server')
const createKafkaListeners = require('./kafka-listeners')
const ensureTopics = require('./ensure-topics')

console.log('loading kafka plugin...')

function extendCloudFormation({ arc, cloudformation, stage='staging', inventory }) {
  return cloudformation // do nothing for now
}

function pluginFunctions ({arc, inventory}) {
  const topics = getTopics(arc)
  const lambdas = topics.map((topic) => {
    const src = lambdaSourceFromTopic(topic.topic, inventory)
    const indexFile = path.join(src, 'index.js')
    return {
      src,
      body: readFileSync(indexFile, { encoding: 'utf8' }),
      config: {
        runtime: 'nodejs',
        timeout: 30
      }
    }
  })

  return lambdas
}

function start ({ arc, inventory, services }) {
  console.log('starting kafka-lite...')
  if (services.kafka) {
    throw new Error('kafka service already defined')
  }
  if (services.kafka_listeners) {
    throw new Error('kafka listeners already defined')
  }

  const topics = getTopics(arc)

  return new Promise(async (resolve, reject) => {
    const server = services.kafka = await kafkaServer({ nodeId: 0, clusterId: 'sandbox' })
    server.on('error', reject)
    server.listen(9092, 'localhost', () => {
      server.off('error', reject)
      resolve()
    })
  }).then(async () => {
    if (topics) {
      return ensureTopics(topics)
    }
  }).then(async () => {
    if (topics) {
      const config = {
        runtime: 'nodejs',
        timeout: 30
      }
      const topicsWithHandlersMap = {}
      for (const { topic } of topics) {
        const src = lambdaSourceFromTopic(topic, inventory)
        const handlerFile = path.join(src, 'index.js')
        topicsWithHandlersMap[topic] = (event) => {
          return new Promise((resolve, reject) => {
            console.log('INVOKING LAMBDA TO HANDLE TOPIC', topic)
            invokeLambda({ inventory, lambda: { src, config, handlerFile }, event }, (err) => {
              if (err) {
                reject(err)
              } else {
                resolve()
              }
            })
          })
        }
      }
      services.kafka_listeners = await createKafkaListeners(topicsWithHandlersMap)
      return services.kafka_listeners.start()
    }
  })
}

function end ({ arc, inventory, services }) {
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

function getTopics(arc) {
  return arc['kafka-topics'].map((topic) => {
    if (!Array.isArray(topic)) {
      topic = [topic]
    }

    const [topicName, numPartitions = 1] = topic
    return {
      topic: topicName,
      numPartitions
    }
  })
}

function lambdaSourceFromTopic (topic, inventory) {
  // const cwd = inventory.inv._project.src
  return path.join('src', 'kafka-consumers', topic)
}

const sandbox = {
  start,
  end
}

module.exports = {
  package: extendCloudFormation,
  pluginFunctions,
  sandbox
}
