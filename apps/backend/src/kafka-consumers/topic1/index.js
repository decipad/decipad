const arc = require('@architect/functions')

exports.handler = async (event) => {
  console.log('KAFKA HANDLER EVENT', event)
  const tables = await arc.tables()
  for (const record of event.Records) {
    await tables.test.put({
      key: record.key,
      value: record.value
    })
  }

  console.log('test table updated')
}