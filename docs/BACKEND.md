# Back-end development

Are you a developer that needs to change or add something to the Deci back-end? This is for you.

## Resources

Deci is cloud-native. It was born it the cloud and will continue to live there. As its home, it chose to live on AWS, mainly because AWS is the most reliable, featureful and cheap cloud provider.

But it's low-level as heck. Hard to do anything really. Attributes this, roles that, policy that, XML XML...

That's why we're using [Architect](https://arc.codes).

Architect does several things for us: it promotes infra-as-code, automates deployments and runs a local sandbox that emulates.

No need to use Docker, waiting minutes to bootstrap Java servers that are _still_ an emulation of the real thing.

Instead, you can simply run `yarn serve:all`.

## Resource descriptor

The file [`apps/backend/app.arc`](../apps/backend/app.arc) contains a high-level description of the resources of each instance of Deci, namely:

- Lambda functions
- API gateway HTTP interface
- API gateway Web-sockets interface
- SQS queues
- DynamoDB tables and indexes

## Building

## PR deploys
