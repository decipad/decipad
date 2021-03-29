const arc = require('@architect/functions')

exports.handler = async (req) => {
  console.log(req)
  const tables = await arc.tables()
  const value = await tables.test.get({ key: req.pathParameters.id })
  if (!value) return {
    status: 404
  }
  return value.value
}