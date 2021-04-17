const auth = require('@architect/shared/ws/auth')

exports.handler = async function ws(event) {
  console.log(event)
  const user = await auth(event);
  if (!user) {
    return {
      statusCode: 403
    }
  }
  return { statusCode: 200 }
}