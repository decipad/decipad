const invokeLambda = require('@architect/sandbox/src/invoke-lambda')
const path = require('path')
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
    return {
      src: lambdaSourceFromTopic(topic.topic, inventory),
      config: {
        runtime: 'nodejs'
      }
    }
  })

  return lambdas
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
        console.log('GOING TO ENSURE TOPICS ARE CREATED:', topics)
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
              console.log(`invoking lambda for topic ${topic}, ${JSON.stringify({ handlerFile, src })} with payload:`, event)
              invokeLambda({ inventory, lambda: { src, config, handlerFile }, event }, (err) => {
                console.log('INVOKED LAMBDA', err)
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
  const cwd = inventory.inv._project.src
  return path.join(cwd, 'src', 'kafka-consumers', topic)
}

module.exports = {
  package: extendCloudFormation,
  pluginFunctions,
  sandbox
}