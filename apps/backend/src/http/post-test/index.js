const { producer } = require('@architect/shared/kafka')

exports.handler = async (event) => {
  const p = await producer()
  const messages = Object.entries(event.queryStringParameters)
    .map(([key, value]) => ({ key, value }))

  await p.send({
    topic: 'topic1',
    messages
  })
}
