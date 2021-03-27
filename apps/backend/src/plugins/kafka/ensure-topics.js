'use strict'

const { Kafka } = require('kafkajs')

async function ensureTopics (topics) {
  const kafka = new Kafka({
    clientId: 'sandbox-client',
    brokers: ['localhost:9092']
  })

  const admin = kafka.admin()

  const existingTopics = await admin.listTopics()

  const topicsToCreate = topics.filter((topic) => {
    return existingTopics.indexOf(topic.topic) < 0
  })

  console.log('Going to create topics', topicsToCreate)

  await admin.createTopics({
    topics: topicsToCreate.map((topic) => ({
      topic: topic.topic,
      numPartitions: topic.numPartitions
    }))
  })
  await admin.disconnect()

}

module.exports = ensureTopics
