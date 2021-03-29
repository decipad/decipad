@app
decipad-backend

@http
post /graphql
post /test
get /test/:id

@tables
test
  key *String
  value String

@shared
src src/shared

@plugins
kafka

@kafka-consumer-groups
consumer1 topic1 10

# @aws
# profile default
# region us-west-1
