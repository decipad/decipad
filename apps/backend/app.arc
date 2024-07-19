@app
decipad-backend

@sandbox
useAws false
no-hydrate true
livereload false

@sandbox-startup
node scripts/sandbox_seed_db.js

@http
any /*
any /docs
any /docs/*
any /.storybook
any /.storybook/*

any /graphql

get /api/version

get /api/oembed

# Auth
post /api/auth/signin/:provider
get /api/auth/callback/:provider
get /api/auth/token
post /api/auth/signout
any /api/auth/*

get /api/invites/:inviteid/accept
get /api/userkeyvalidations/:userkeyvalidationid/validate
get /api/externaldatasources/:id/auth
get /api/externaldatasources/callback
get /api/externaldatasources/:id/data
any /api/externaldatasources/db/:id/data
any /api/externaldatasources/db/testconn

get /api/pads/:padid/attachments/:attachmentid
get /api/workspaces/:workspaceid/attachments/:attachmentid

post /api/pads/:padid/images
any /api/pads/:padid/export
get /api/pads/:padid/logs
get /api/pads/:padid/backups/export
post /api/pads/:padid/backups
get /api/pads/:padid
post /api/pads/:padid/fetch
post /api/discord
get /api/ws
get /api/import/url
get /api/clear
any /api/notebook/:action

# AI endpoints
any /api/ai/generate-sql
any /api/ai/rewrite-paragraph
any /api/ai/generate-fetch-js
any /api/ai/complete-column
post /api/ai/feedback
post /api/ai/names/:padid

# Feature Feedback
post /api/feature/feedback

# Image endpoints
any /api/image/generate
any /api/image/gif
any /api/image/stock
any /api/image/unsplash/tracking

# Server-side rendering
# get /n/:notebookid

# Stripe endpoints
post /api/stripe/webhook

@static
folder public
spa true

@ws

@tables
workspacesubscriptions
  id *String # Stripe's subscription id

users
  id *String
  name String
  description String
  last_login Number
  image String
  email String
  secret String
  encrypt true
  hide_checklist Boolean
  onboarded Boolean

userprofiles
  user_id *String
  github_login String
  encrypt true

userkeys
  id *String
  user_id String
  validated_at Number
  validation_msg_sent_at Number
  encrypt true

userkeyvalidations
  id *String
  userkey_id: String
  expires_at TTL
  encrypt true

connections
  id *String
  room String
  user_id String
  encrypt true
  expires_at TTL

collabs
  id *String
  user_id String
  room String
  encrypt true

permissions
  id *String
  resource_type String
  resource_uri String
  resource_id String
  user_id String
  given_by_user_id String
  type String
  role_id String
  secret String
  parent_resource_uri String
  parent_permission_id String
  can_comment Boolean
  created_at Number
  encrypt true

invites
  id *String
  permission_id String
  resource_type String
  resource_id String
  resource_uri String
  user_id String
  role_id String
  invited_by_user_id String
  permission String
  parent_resource_uri String
  email String
  can_comment Boolean
  expires_at TTL
  encrypt true

verificationrequests
  id *String
  identifier String
  token String
  baseUrl: String
  sent: Boolean
  expires TTL
  encrypt true

workspaces
  id *String
  name String
  encrypt true

workspaceroles
  id *String
  name String
  permission String
  workspace_id String
  encrypt true

subscriptions
  id *String
  connection_id String
  user_id String
  gqltype String
  filter String

pads
  id *String
  name String
  icon String
  workspace_id String

sections
  id *String
  name String
  color String
  workspace_id String

tags
  id *String
  tag String
  resource_uri String

usertags
  id *String
  workspace_id String
  user_id String
  tag String

usertaggedresources
  id *String
  user_id String
  tag String
  workspace_id String
  resource_uri String

futurefileattachments
  id *String
  user_id String
  resource_uri String
  filename String
  filetype String
  expires_at TTL

fileattachments
  id *String
  user_id String
  resource_uri String
  filename String
  filetype String
  filesize Number

externaldatasources
  id *String
  expires_at TTL
  encrypt true

externaldatasourcekeys
  id *String
  resource_uri String
  user_id String
  status_code String
  expiresAt TTL
  encrypt true

externaldatasnapshots
  id *String
  external_data_id String
  external_data_url String
  published_snapshot_id String
  resource_uri String

docsync
  id *String

docsyncupdates
  id *String
  seq **String

docsyncsnapshots
  id *String
  docsync_id String
  name String
  data String

userbackups
  id *String
  pad_id: String
  user_id: String
  file_name String
  datetime String
  session_token String
  user_agent String
  expires_at TTL

allowlist
  id *String

superadminusers
  id *String

logs
  resource *String
  seq **String
  user_id String
  content String
  expiresAt TTL

secrets
  id *String # /workspace/:id/secret/#name
  workspace_id String
  secret String
  encrypt true

annotations
  id *String
  comment String
  suggestion String
  scenario_id String
  user_id String
  pad_id String
  block_id String
  dateUpdated Number

anonusers
  id *String
  secret String
  username String
  pad_id String

scenarios
  id *String
  scenario_name String
  pad_id String
  user_id String

# Big composite key
# /resource_type/sub_type/field_name/[users/workspaces]/id
# /openai/gpt-4-1106/users
resourceusages
  id *String
  consumption Number

resourceusagehistory
  id *String

# Temporal Service Configuration
TemporalExecutions:
  AttributeDefinitions:
    - AttributeName: ShardId
      AttributeType: S
  KeySchema:
    - AttributeName: ShardId
      KeyType: HASH
  ProvisionedThroughput:
    ReadCapacityUnits: 5
    WriteCapacityUnits: 5

TemporalNamespaces:
  AttributeDefinitions:
    - AttributeName: Namespace
      AttributeType: S
  KeySchema:
    - AttributeName: Namespace
      KeyType: HASH
  ProvisionedThroughput:
    ReadCapacityUnits: 5
    WriteCapacityUnits: 5

TemporalTasks:
  AttributeDefinitions:
    - AttributeName: TaskQueue
      AttributeType: S
  KeySchema:
    - AttributeName: TaskQueue
      KeyType: HASH
  ProvisionedThroughput:
    ReadCapacityUnits: 5
    WriteCapacityUnits: 5

TemporalActivityInfo:
  AttributeDefinitions:
    - AttributeName: ActivityID
      AttributeType: S
  KeySchema:
    - AttributeName: ActivityID
      KeyType: HASH
  ProvisionedThroughput:
    ReadCapacityUnits: 5
    WriteCapacityUnits: 5

@tables-indexes
workspacesubscriptions
  workspace_id *String
  name byWorkspace

users
  secret *String
  name bySecret

users
  email *String
  name byEmail

anonusers
  secret *String
  name bySecret

connections
  room *String
  name byRoom

collabs
  room *String

collabs
  conn *String

invites
  resource_uri *String
  name byResource

invites
  user_id *String
  name byUser

pads
  workspace_id *String
  sequence **Number
  name byWorkspace

pads
  workspace_id *String
  name byWorkspaceOnly

pads
  isTemplate *Number
  name byIsTemplate

sections
  workspace_id *String
  name byWorkspace

pads
  section_id *String
  name bySection

permissions
  resource_uri *String
  name byResource

permissions
  resource_uri *String
  user_id **String
  name byResourceAndUser

permissions
  resource_uri *String
  secret **String
  name byResourceAndSecret

permissions
  secret *String
  name bySecret

permissions
  user_id *String
  resource_type **String
  name byUserId

permissions
  user_id *String
  role_id **String
  name byUserAndRole

permissions
  parent_permission_id *String
  name byParentPermission

userkeys
  user_id *String
  name byUserId

userkeyvalidations
  userkey_id *String
  name byUserKeyId

verificationrequests
  identifier *String
  name byIdentifier

workspaceroles
  workspace_id *String
  name byWorkspaceId


subscriptions
  user_id *String
  gqltype **String
  name byUserAndType

subscriptions
  connection_id *String
  name byConnection

tags
  resource_uri *String
  name byResource

usertags
  user_id *String
  workspace_id **String
  name byUserAndWorkspace

usertaggedresources
  user_id *String
  tag **String
  name byUserAndTag

usertaggedresources
  resource_uri *String
  tag **String
  name byResourceAndTag

usertaggedresources
  resource_uri *String
  user_id **String
  name byResourceAndUser

fileattachments
  resource_uri *String
  name byResource

externaldatasources
  padId *String
  name byPadId

externaldatasources
  workspace_id *String
  name byWorkspace

externaldatasourcekeys
  resource_uri *String
  name byResource

externaldatasnapshots
  external_data_id *String
  external_data_url **String
  name byExternalData

docsyncsnapshots
  docsync_id *String
  name byDocsyncId

docsyncsnapshots
  docsync_id *String
  snapshotName **String
  name byDocsyncIdAndSnapshotName

secrets
  workspace_id *String
  name byWorkspace

annotations
  pad_id *String
  name byPadId

annotations
  scenario_id *String
  name byScenarioId

scenarios
  pad_id *String
  name byPadId

scenarios
  pad_id *String
  scenario_name **String
  name byPadIdAndName
resourceusagehistory
  resource_uri *String
  name byResource

@queues
sendemail
notify-subscriptions
userkeys-changes
permissions-changes
pads-changes
tags-changes
usertaggedresources-changes
fileattachments-changes
docsyncupdates-changes
sync-after-connect
docsyncsnapshots-changes
chat-agent-message

@search
availabilityZoneCount 1
instanceCount 1
instanceType t3.small.search
volumeSize 50

@plugins
s3
custom-domain
nasa-gcn/architect-plugin-search
nasa-gcn/architect-functions-search

@aws
region eu-west-2
timeout 60
runtime nodejs18.x

# Temporal Service Configuration
@services
temporal:
  memory: 1024
  cpu: 512
  docker: true
  env:
    DB: dynamodb
    DYNAMODB_TABLE: TemporalExecutions
    DYNAMODB_NAMESPACE_TABLE: TemporalNamespaces
    DYNAMODB_TASK_TABLE: TemporalTasks
    DYNAMODB_ACTIVITY_TABLE: TemporalActivityInfo
  ports:
    - "7233:7233"
  image: temporalio/auto-setup:1.9.0
  subnets:
    - subnet-0bd4b680f82cf30c9
    - subnet-0c38dc6c7bceec394
    - subnet-0c0ef034c345f5de6
    ## Production values - figure out how to switch between environments
    # - subnet-11f2d178
    # - subnet-0d680be2f587d9d2e
    # - subnet-504e212a
    # - subnet-04c4364781c4cc563
    # - subnet-1efa4752
    # - subnet-05a9729f3d4a238d0
  securityGroups:
    - sg-0b9980c94a4064cf6
  ## Production values - figure out how to switch between environments
    # - sg-0353413f93ff127d7
    # - sg-d2a000aa
  assignPublicIp: ENABLED
