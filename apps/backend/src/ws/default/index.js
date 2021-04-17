let arc = require('@architect/functions')
let { nanoid } = require('nanoid')

/**
 * append a timestamp and echo the message back to the connectionId
 */
exports.handler = async function ws(event) {

  const [op, topic] = JSON.parse(event.body)

  const tables = await arc.tables()

  const connection = await tables.connections.get({
    id: event.requestContext.connectionId
  })

  if (!connection) {
    return { statusCode: 403 }
  }

  switch (op) {
    case 'subscribe':
    await tables.collabs.put({
      id: nanoid(),
      room: topic,
      user_id: connection.user_id,
      conn: event.requestContext.connectionId
    })
    break;

    case 'unsubscribe':
    const collabs = await tables.collabs.query({
      IndexName: 'conn-index',
      KeyConditionExpression: 'conn = :conn',
      ExpressionAttributeValues: {
        ':conn': event.requestContext.connectionId
      }
    })

    for (const collab of collabs.Items) {
      if (collab.room === topic) {
        await tables.collabs.delete({ id: collab.id })
      }
    }

    break;

    default:
      console.error(`Unknown operation ${op}`)
  }

  // await arc.ws.send({
  //   id: connectionId,
  //   payload: { message: text }
  // })

  return {statusCode: 200}
}