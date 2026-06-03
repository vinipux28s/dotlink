# DotLink

DotLink is a full-stack social platform for developer communities. It combines a modern React client with a Clean Architecture ASP.NET Core backend to deliver personalized feeds, profile-driven networking, real-time messaging, communities, moderation tooling, and AI-assisted content workflows.

This repository started as a backend-focused project and has evolved into a broader product build. It now reflects both product thinking and engineering depth: API design, domain modeling, CQRS, real-time communication, caching, file handling, background jobs, and a polished frontend experience.

## Screenshots

![DotLink dashboard and feed](docs/dotlink_screenshot.png)

![DotLink messaging and social experience](docs/dotlink_screenshot2.png)

## Why it stands out

- Full-stack product, not just an API demo.
- Real user flows: onboarding, authentication, profile setup, posting, commenting, following, messaging, and community creation.
- Real-time features powered by SignalR for chat, notifications, and live activity.
- Thoughtful backend structure with CQRS, MediatR, validation pipelines, repository abstractions, and layered architecture.
- Extensible infrastructure for local or Cloudinary-backed media storage, Redis caching, Hangfire jobs, and AI integrations.

## Product Highlights

### Social Experience

- Personalized feed for signed-in users, with fallback public recent posts.
- Trending posts and trending tags.
- Post creation, editing, deletion, voting, commenting, and threaded replies.
- User profiles with bio, location, website, skills, profile images, followers, followings, and profile stats.
- Community discovery, community creation, join/leave flows, and trending communities.
- Lightweight leaderboard and karma-oriented social signals.

### Real-Time Features

- Direct messaging with conversation and message history endpoints.
- SignalR chat hub for live messages and typing activity.
- SignalR notification hub for live activity and notification events.

### Security and Moderation

- JWT authentication.
- Two-factor authentication setup, enable, disable, and 2FA login flow.
- Password recovery and reset flow.
- Role-based admin actions for banning, unbanning, suspending, and lifting suspensions.
- Middleware support for handling banned users consistently.

### Creator and Platform Tooling

- Media uploads and profile picture uploads.
- Local file serving with a storage abstraction that can switch to Cloudinary.
- AI-powered post analysis through a Groq-backed service.
- Hangfire integration for background jobs.
- Redis-backed caching support.
- Swagger for API exploration during development.

## Tech Stack

### Frontend

- React 18
- TypeScript
- Vite
- SignalR client
- Radix UI primitives
- Recharts

### Backend

- ASP.NET Core 8
- Entity Framework Core
- PostgreSQL
- MediatR
- FluentValidation
- SignalR
- Hangfire
- Redis
- Serilog

## Architecture

The backend follows a layered structure:

- `DotLink.Api`: controllers, hubs, middleware, composition root, Swagger, auth wiring.
- `DotLink.Application`: CQRS commands and queries, validators, DTOs, interfaces, pipeline behaviors.
- `DotLink.Domain`: core entities and business model.
- `DotLink.Infrastructure`: EF Core persistence, repositories, identity helpers, storage, JWT, AI, email, and background services.

The frontend is a separate React application in `DotLink.Frontend`, with screens for authentication, onboarding, dashboard feed, messaging, notifications, settings, profile management, post creation, and community creation.

## Repository Structure

```text
DotLink/
+-- DotLink.Backend/
|   +-- DotLink.Api/
|   +-- DotLink.Application/
|   +-- DotLink.Domain/
|   +-- DotLink.Infrastructure/
|   `-- tests/
+-- DotLink.Frontend/
`-- scripts/
```

## Running Locally

### Prerequisites

- .NET 8 SDK
- Node.js 18+
- PostgreSQL
- Redis

### Backend setup

1. Use `DotLink.Backend/DotLink.Api/appsettings.Example.json` as the template for your local `DotLink.Backend/DotLink.Api/appsettings.json`, then fill in the required secrets.
2. Update:
   - `ConnectionStrings:DefaultConnection`
   - `Jwt`
   - `Redis:ConnectionString`
   - `Groq:ApiKey`
   - `StorageSettings`
   - `Cloudinary` if you want cloud media storage
3. Apply database migrations:

```bash
dotnet ef database update --project DotLink.Backend/DotLink.Infrastructure --startup-project DotLink.Backend/DotLink.Api
```

4. Run the API:

```bash
dotnet run --project DotLink.Backend/DotLink.Api
```

By default the API runs on `http://localhost:5024`, and Swagger is available in development at `http://localhost:5024/swagger`.

### Frontend setup

1. Install dependencies:

```bash
cd DotLink.Frontend
npm install
```

2. Start the client:

```bash
npm run dev
```

The Vite dev server is configured for `http://localhost:3000`.

## Docker

The repository includes a `docker-compose.yml` that provisions:

- DotLink API
- PostgreSQL
- Redis
- Seq

Run it with:

```bash
docker compose up --build
```

## Testing

Backend tests currently cover parts of the repository and DTO mapping layers:

```bash
dotnet test DotLink.Backend/DotLink.sln
```

## Recruiter Notes

This project demonstrates:

- Building a multi-project .NET solution with clear boundaries and extensible infrastructure.
- Translating backend capabilities into end-user product flows instead of stopping at CRUD.
- Combining synchronous API design with real-time delivery patterns.
- Working across authentication, authorization, data modeling, caching, messaging, storage, moderation, and UI implementation in one product.

## Next Areas of Growth

- Expand automated test coverage across frontend flows and more application features.
- Tighten frontend route/state architecture beyond the current view-driven shell.
- Add stronger production deployment configuration and environment management.
