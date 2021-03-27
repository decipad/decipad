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
        console.log({
          key: message.key.toString(),
          value: message.value.toString(),
          headers: message.headers,
        })
        const handler = topics[topic]
        assert(handler, `unexpected topic ${topic}`)
        handler({
          topic,
          partition,
          message
        })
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
