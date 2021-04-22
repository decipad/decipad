const arc = require('@architect/functions')
const auth = require('@architect/shared/ws/auth')

exports.handler = async function ws(event) {
  const { user, token } = await auth(event);
  if (!user) {
    return {
      statusCode: 403
    }
  }

  const tables = await arc.tables()
  await tables.connections.put({
    id: event.requestContext.connectionId,
    user_id: user.id,
  })

  return {
    statusCode: 200,
    headers: {
      'Sec-WebSocket-Protocol': token
    }
  }
}