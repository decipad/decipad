const { Kafka } = require('kafkajs')
const assert = require('assert')

async function createListeners(topics) {
  const kafka = new Kafka({
    clientId: 'sandbox-client',
    brokers: ['localhost:9092']
  })

  consumer = kafka.consumer({
    groupId: 'arc-sandbox-group',
    allowAutoTopicCreation: true
  })

  async function start() {
    await consumer.connect()

    for (let topic of topics) {
      if (Array.isArray(topic)) {
        topic = topic[0]
      }
      await consumer.subscribe({ topic })
    }

    await consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        const handler = topics[topic]
        assert(handler, `unexpected topic ${topic}`)
        const payload = {
          records: [{
            topic,
            partition,
            key: message.key.toString(),
            value: message.value,
            offset: message.offset,
            timestamp: message.timestamp
          }]
        }
        console.log('HANDLER PAYLOAD:', payload)
        handler(payload)
      }
    })
  }

  function stop() {
    return consumer.disconnect()
  }

  return {
    start,
    stop
  }

}

module.exports = createListeners
