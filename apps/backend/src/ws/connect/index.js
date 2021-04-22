const arc = require('@architect/functions')
const auth = require('@architect/shared/ws/auth')

exports.handler = async function ws(event) {
  console.log('WS.CONNECT, event = ', event)
  const { user, token } = await auth(event);
  if (!user) {
    return {
      statusCode: 403
    }
  }
  console.log('WS.CONNECT, user = ', user)

  const tables = await arc.tables()
  await tables.connections.put({
    id: event.requestContext.connectionId,
    user_id: user.id,
  })

  console.log('WS.CONNECT, A')

  return {
    statusCode: 200,
    headers: {
      'Sec-WebSocket-Protocol': token
    }
  }
}