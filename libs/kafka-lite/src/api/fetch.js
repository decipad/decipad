const Encoder = require('kafkajs/src/protocol/encoder')
const Decoder = require('kafkajs/src/protocol/decoder')
const errorCodes = require('../error-codes')

const MAGIC_BYTE = 2

async function fetch (request) {
  const {
    reply,
    payload,
    log
  } = request

  const decoder = new Decoder(payload)

  // replica_id => INT32
  // max_wait_ms => INT32
  // min_bytes => INT32
  // max_bytes => INT32
  // isolation_level => INT8
  // session_id => INT32
  // session_epoch => INT32
  // topics => topic [partitions]
  //   topic => STRING
  //   partitions => partition current_leader_epoch fetch_offset log_start_offset partition_max_bytes
  //     partition => INT32
  //     current_leader_epoch => INT32
  //     fetch_offset => INT64
  //     log_start_offset => INT64
  //     partition_max_bytes => INT32
  // forgotten_topics_data => topic [partitions]
  //   topic => STRING
  //   partitions => INT32

  const replicaId = decoder.readInt32()
  const maxWaitMs = decoder.readInt32()
  const minBytes = decoder.readInt32()
  const maxBytes = decoder.readInt32()
  const isolationLevel = decoder.readInt8()
  const sessionId = decoder.readInt32()
  const sessionEpoch = decoder.readInt32()

  const topicCount = decoder.readInt32()
  const topics = []
  for (let topicIndex = 0; topicIndex < topicCount; topicIndex++) {
    const topic = decoder.readString()

    const partitionCount = decoder.readInt32()
    const partitions = []
    for (let partitionIndex = 0; partitionIndex < partitionCount; partitionIndex++) {
      partitions.push({
        partition: decoder.readInt32(),
        currentLeaderEpoch: decoder.readInt32(),
        fetchOffset: decoder.readInt64(),
        logStartOffset: decoder.readInt64(),
        partitionMaxBytes: decoder.readInt32()
      })
    }

    topics.push({
      topic,
      partitions
    })
  }

  const result = await log.fetch({
    replicaId,
    maxWaitMs,
    minBytes,
    maxBytes,
    isolationLevel,
    sessionId,
    sessionEpoch,
    topics
  })

  const response = new Encoder()

  response.writeInt32(0) // throttle_time_ms
  response.writeInt16(errorCodes.NONE)
  response.writeInt32(sessionId)

  response.writeInt32(result.topics.length)
  for (const topicResponse of result.topics) {
    const { topic, partitions } = topicResponse
    response.writeString(topic)

    response.writeInt32(partitions.length)
    for (const partition of partitions) {
      response.writeInt32(partition.partition)
      response.writeInt16(partition.errorCode)
      response.writeInt64(partition.highWatermark)
      response.writeInt64(partition.lastStableOffset)
      response.writeInt64(partition.logStartOffset)

      response.writeInt32(partition.abortedTransactions.length)
      for (const abortedTransaction of partition.abortedTransactions) {
        response.writeInt64(abortedTransaction.producerId)
        response.writeInt64(abortedTransaction.firstOffset)
      }

      // messages
      const { recordBatch } = partition
      const recordBatchEncoder = new Encoder()
      recordBatchEncoder.writeInt64(recordBatch.firstOffset)

      const innerRecordEncoder = new Encoder()
      innerRecordEncoder.writeInt32(recordBatch.partitionLeaderEpoch)
      innerRecordEncoder.writeInt8(MAGIC_BYTE)
      innerRecordEncoder.writeInt32(recordBatch.crc)
      innerRecordEncoder.writeInt16(recordBatch.attributes)
      innerRecordEncoder.writeInt32(recordBatch.lastOffsetDelta)
      innerRecordEncoder.writeInt64(recordBatch.firstTimestamp)
      innerRecordEncoder.writeInt64(recordBatch.maxTimestamp)
      innerRecordEncoder.writeInt64(recordBatch.producerId)
      innerRecordEncoder.writeInt16(recordBatch.producerEpoch)
      innerRecordEncoder.writeInt32(recordBatch.firstSequence)

      const { records } = recordBatch
      innerRecordEncoder.writeInt32(records.length)
      for (const record of records) {
        const recordEncoder = new Encoder()
        recordEncoder.writeInt8(record.attributes)
        recordEncoder.writeVarLong(record.timestampDelta)
        recordEncoder.writeVarInt(record.offsetDelta)
        recordEncoder.writeVarIntBytes(record.key)
        recordEncoder.writeVarIntBytes(record.value)
        recordEncoder.writeInt32(record.headers.length)
        for (const header of record.headers) {
          recordEncoder.writeVarIntString(header.key)
          recordEncoder.writeVarIntBytes(header.value)
        }

        innerRecordEncoder.writeVarIntBytes(recordEncoder.buffer)
      }

      const innerRecordBuffer = innerRecordEncoder.buffer
      recordBatchEncoder.writeInt32(innerRecordBuffer.length)
      recordBatchEncoder.writeBuffer(innerRecordBuffer)

      const recordBatchBuffer = recordBatchEncoder.buffer
      response.writeInt32(recordBatchBuffer.length)
      response.writeBuffer(recordBatchBuffer)
    }
  }

  reply(response.buffer)
}

module.exports = fetch
