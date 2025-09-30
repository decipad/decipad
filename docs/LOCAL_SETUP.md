# Local Development Setup

This guide provides comprehensive instructions for setting up a local development environment for Decipad, including prerequisites, configuration, debugging, and advanced features.

> **New to Decipad?** Start with our [New Developer Guide](README.md#new-developer-guide) for a step-by-step walkthrough.

## Quick Navigation

- [Prerequisites](#prerequisites) - Required software and tools
- [Initial Setup](#initial-setup) - Get the code and install dependencies
- [Development Server](#development-server) - Start coding
- [Debugging](#debugging) - Troubleshoot issues
- [Testing](#testing) - Run tests and verify changes
- [Advanced Features](#advanced-features) - SSR, AI features, and more

## Prerequisites

Before setting up the development environment, ensure you have the following installed:

### Required Software

- **Node.js**: Version 18.16.0 or higher ([Download](https://nodejs.org/))
- **Yarn**: Package manager ([Installation guide](https://yarnpkg.com/getting-started/install))
- **Git**: Version control ([Download](https://git-scm.com/downloads))
- **Rust**: For WebAssembly compilation ([Installation guide](https://rustup.rs/))
- **wasm-pack**: WebAssembly packaging tool
  ```bash
  curl https://rustwasm.github.io/wasm-pack/installer/init.sh -sSf | sh
  ```

### Optional but Recommended

- **Docker**: For containerized development
- **VS Code**: With recommended extensions
- **Postman**: For API testing

## Initial Setup

### 1. Clone the Repository

```bash
git clone https://github.com/decipad/decipad.git
cd decipad
```

### 2. Install Dependencies

```bash
yarn install
```

This will install all dependencies and automatically:

- Build the WebAssembly modules
- Apply necessary patches
- Build the backend

### 3. Environment Configuration

Copy the example environment files and configure them:

```bash
# Copy main environment file
cp .env.example .env

# Copy backend environment file
cp apps/backend/.env.example apps/backend/.env
```

## AWS Configuration

### AWS CLI Setup

To develop locally, you'll need access to a Decipad development AWS account:

1. **Install AWS CLI**:

   ```bash
   # macOS
   brew install awscli

   # Or download from https://aws.amazon.com/cli/
   ```

2. **Configure AWS credentials**:
   ```bash
   aws configure
   ```
   - Use `eu-west-2` as the default region
   - Enter your AWS Access Key ID and Secret Access Key

### Required AWS Services

The development environment uses the following AWS services:

- **DynamoDB**: For data storage
- **S3**: For file storage
- **Lambda**: For serverless functions
- **API Gateway**: For HTTP endpoints
- **SQS**: For message queues

## Development Server

### Starting the Development Environment

To start both frontend and backend services:

```bash
yarn start
```

This command will:

- Start the backend server on `http://localhost:3333`
- Start the frontend development server on `http://localhost:3000`
- Enable hot reloading for both services

### Individual Services

You can also start services individually:

```bash
# Backend only
yarn serve:backend

# Frontend only
yarn serve:frontend

# Documentation site
yarn serve:docs

# Storybook (UI components)
yarn serve:storybook
```

## Database Configuration

### Local Database Persistence

To persist the database between development sessions:

```bash
export ARC_DB_PATH=/tmp/decipad-db
```

The database will be stored in the specified directory. To clear the database:

```bash
rm -rf /tmp/decipad-db
```

### Database Seeding

The development environment automatically seeds the database with initial data when starting the backend server.

## Port Configuration

### macOS AirPlay Conflict

On newer macOS versions (Monterey+), Apple's AirPlay Receiver uses port 5000, which conflicts with the Architect development server.

To resolve this, set the following environment variable:

```bash
export ARC_TABLES_PORT=6000
```

Add this to your shell configuration file (`.bashrc`, `.zshrc`, etc.) to make it permanent.

## GraphQL Development

### GraphQL Playground

Access the GraphQL playground at `http://localhost:3000/graphql` to:

- Explore the API schema
- Test queries and mutations
- Debug GraphQL operations

### GraphQL Code Generation

When modifying GraphQL schemas or operations:

1. **Build the schema**:

   ```bash
   yarn build:graphql
   ```

2. **Generate TypeScript types**:
   ```bash
   yarn build:graphql:queries
   ```

This generates TypeScript files in `libs/queries` for type-safe GraphQL operations.

### GraphQL Realms

The GraphQL API is organized into realms in `libs/graphqlserver`:

- **Users**: User management and authentication
- **Workspaces**: Workspace and organization management
- **Pads**: Notebook management
- **Permissions**: Access control and roles

## Debugging

### Backend Debugging

Enable debug logging using the `DEBUG` environment variable:

```bash
# All debug logs
DEBUG=@decipad/* yarn start

# Specific modules
DEBUG=@decipad/graphqlserver,@decipad/backend-auth yarn start
```

Key debug modules:

- `@decipad/graphqlserver`: GraphQL server operations
- `@decipad/tables`: Database operations
- `@decipad/backend-auth`: Authentication flows
- `@decipad/backend-search`: Search functionality

### Frontend Debugging

- **React DevTools**: Install browser extension for React debugging
- **Redux DevTools**: For state management debugging
- **Network Tab**: Monitor GraphQL queries and API calls

### Error Tracking

- **Sentry**: Error tracking is configured for production
- **Console Logs**: Check browser console for client-side errors
- **Server Logs**: Monitor terminal output for backend errors

## Testing

### Running Tests

```bash
# All tests
yarn test

# Specific test suites
yarn test:coverage  # With coverage report
yarn e2e           # End-to-end tests
```

### Test Configuration

- **Unit Tests**: Vitest configuration in `vitest.*.config.ts`
- **E2E Tests**: Playwright configuration in `apps/e2e/`
- **Test Utilities**: Helper functions in `libs/testutils/`

## Development Tools

### Code Quality

```bash
# Linting
yarn lint

# Type checking
yarn typecheck

# Formatting
yarn format
```

### Build Commands

```bash
# Build all packages
yarn build

# Build specific packages
yarn build:frontend
yarn build:backend
yarn build:docs

# Watch mode for development
yarn build:backend:watch
```

### Icon Management

Icons are stored in `libs/ui/src/icons/assets` as SVG files:

1. Add new SVG files (use `#000` color for proper inheritance)
2. Build icons into React components:
   ```bash
   nx run ui:build-icons
   ```

## Advanced Features

### Server-Side Rendering (SSR)

Enable SSR for development:

```bash
# Build SSR lambdas
yarn build:backend:ssr

# Start with SSR enabled
yarn serve:all:ssr
```

### External Data Sources

Configure external data connections in the development environment:

- Database connections
- API integrations
- File uploads

### AI Features

AI features require additional configuration:

- OpenAI API key for code assistance
- Proper environment variables for AI services

## Troubleshooting

### Common Issues

1. **Port conflicts**: Use `ARC_TABLES_PORT=6000` for macOS
2. **Memory issues**: Increase Node.js memory limit
3. **Build failures**: Clear cache with `yarn clean`
4. **Database issues**: Reset with `rm -rf /tmp/decipad-db`

### Getting Help

- **Documentation**: Check the main README and docs
- **Issues**: Search existing GitHub issues
- **Discord**: Join the community Discord for help
- **Email**: Contact support@decipad.com

## Performance Optimization

### Development Performance

- **Hot Reloading**: Enabled by default for fast development
- **Incremental Builds**: Nx provides efficient incremental builds
- **Caching**: Yarn and Nx caches speed up subsequent builds

### Memory Management

- **Node.js Memory**: Increase if needed with `NODE_OPTIONS="--max-old-space-size=4096"`
- **Watch Mode**: Use `yarn build:backend:watch` for efficient rebuilding

## Next Steps

After setting up your development environment:

1. **Explore the Codebase**: Start with `docs/CODE_STRUCTURE.md`
2. **Read the Architecture**: Review `docs/ARCHITECTURE.md`
3. **Check Contributing Guidelines**: See `CONTRIBUTING.md`
4. **Join the Community**: Connect with other developers
