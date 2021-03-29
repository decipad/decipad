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

@kafka-topics
topic1 10
topic2

# @aws
# profile default
# region us-west-1
