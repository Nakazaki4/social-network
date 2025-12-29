# 📁 SOCIAL-NETWORK ARCHITECTURE

## 🏗️ SYSTEM OVERVIEW

This is a full-stack social networking application built with:

- **Frontend**: Next.js 14+ with TypeScript and React Server Components
- **Backend**: Go with custom HTTP server and WebSocket support
- **Database**: SQLite with migration system
- **Reverse Proxy**: Nginx with SSL/TLS support
- **Deployment**: Docker containers with docker-compose orchestration

```text
┌─────────────┐      ┌──────────┐      ┌──────────┐      ┌──────────┐
│   Client    │─────>│  Nginx   │─────>│ Frontend │      │ Backend  │
│  (Browser)  │<─────│ (HTTPS)  │<─────│ (Next.js)│<────>│   (Go)   │
└─────────────┘      └──────────┘      └──────────┘      └──────────┘
                            │                                   │
                            │                                   │
                            └───────── WebSocket ───────────────┘
                                                                │
                                                          ┌──────────┐
                                                          │  SQLite  │
                                                          │    DB    │
                                                          └──────────┘
```

---

## 🔧 BACKEND ARCHITECTURE

Built with Go following a clean, modular architecture with separation of concerns.

### Backend Directory Structure

```text
backend/
├── cmd/
│   └── main.go                      # Application entry point
├── pkg/
│   ├── api/
│   │   └── v1/
│   │       └── servMux.go           # API v1 route multiplexer
│   │
│   ├── app/
│   │   ├── server/
│   │   │   └── server.go            # HTTP server setup
│   │   ├── dependencies/
│   │   │   ├── middleware/          # Global middleware
│   │   │   │   ├── auth.go          # Authentication middleware
│   │   │   │   ├── cors.go          # CORS configuration
│   │   │   │   ├── context_injector.go
│   │   │   │   └── ratelimiter.go   # Rate limiting
│   │   │   ├── router/
│   │   │   │   └── router.go        # Route registration
│   │   │   └── signals/
│   │   │       └── signals.go       # OS signal handling
│   │   └── sockets/
│   │       ├── hub.go               # WebSocket hub/broadcaster
│   │       ├── client.go            # WebSocket client handler
│   │       ├── event.go             # Event types & handling
│   │       ├── upgrader.go          # HTTP to WebSocket upgrade
│   │       ├── services.go          # Socket business logic
│   │       ├── store.go             # Socket data access
│   │       └── queries.go           # Socket SQL queries
│   │
│   ├── services/                    # Domain services (feature-based)
│   │   ├── auth/                    # Authentication & sessions
│   │   ├── users/                   # User management
│   │   ├── posts/                   # Posts & reactions
│   │   ├── followers/               # Follow/unfollow system
│   │   ├── groups/                  # Groups & group events
│   │   ├── chat/                    # Private & group messaging
│   │   ├── notifications/           # Notification system
│   │   ├── media/                   # File upload & storage
│   │   ├── feed/                    # User feed generation
│   │   └── search/                  # Search functionality
│   │
│   ├── db/
│   │   ├── database/
│   │   │   └── sqlite.go            # Database connection
│   │   └── migrations/              # SQL migration files
│   │       ├── 000001_create_users_table.up.sql
│   │       ├── 000001_create_users_table.down.sql
│   │       └── ...                  # 24 migrations total
│   │
│   ├── config/
│   │   ├── defs.go                  # Configuration structs
│   │   └── errors.go                # Config error handling
│   │
│   └── utils/
│       ├── helpers.go               # Utility functions
│       ├── validation.go            # Input validation
│       ├── errors.go                # Error handling
│       ├── chain.go                 # Middleware chaining
│       └── id-generator.go          # Unique ID generation
│
├── Dockerfile                       # Backend container definition
├── go.mod                          # Go module dependencies
└── go.sum                          # Dependency checksums
```

### Service Architecture Pattern

Each service follows a consistent structure:

```text
service_name/
├── defs.go          # Data structures, types, and constants
├── handler.go       # HTTP request handlers
├── service.go       # Business logic layer
├── store.go         # Data access layer
├── queries.go       # SQL query strings
└── middleware.go    # Service-specific middleware
```

**Key Services:**

- **auth**: JWT-based authentication, session management, remember-me tokens
- **users**: User CRUD, profile management, privacy settings
- **posts**: Create/read/update/delete posts, reactions, comments
- **followers**: Follow requests, follower/following relationships
- **groups**: Group creation, membership, events, RSVPs
- **chat**: Real-time messaging (private & group chats)
- **notifications**: Real-time notification delivery
- **media**: File uploads (avatars, post images, message attachments)
- **feed**: Personalized content feed generation
- **search**: User and group search functionality

---

## 🎨 FRONTEND ARCHITECTURE

Built with Next.js 14+ using the App Router with a feature-based architecture.

### Frontend Directory Structure

```text
frontend/social-network/
├── app/                             # Next.js App Router
│   ├── layout.tsx                   # Root layout
│   ├── not-found.tsx               # 404 page
│   │
│   ├── (auth)/                      # Auth route group
│   │   ├── auth/
│   │   │   └── page.tsx            # Login/Signup page
│   │   └── layout.tsx              # Auth layout
│   │
│   ├── (app)/                       # Protected app route group
│   │   ├── layout.tsx              # App layout with navbar
│   │   ├── page.tsx                # Home/Feed page
│   │   ├── profile/
│   │   │   ├── page.tsx            # Own profile
│   │   │   └── [user_id]/          # Other user profiles
│   │   ├── groups/
│   │   │   ├── page.tsx            # Groups list
│   │   │   └── [id]/               # Group detail page
│   │   ├── search/
│   │   │   └── page.tsx            # Search results
│   │   ├── settings/
│   │   │   └── page.tsx            # User settings
│   │   └── error/
│   │       └── page.tsx            # Error boundary
│   │
│   ├── about/
│   │   └── page.tsx                # About page
│   ├── privacy-policy/
│   │   └── page.tsx                # Privacy policy
│   └── terms-of-service/
│       └── page.tsx                # Terms of service
│
├── features/                        # Feature-based modules
│   ├── auth/
│   │   ├── auth.client.tsx         # Auth form component
│   │   ├── login.client.tsx        # Login form
│   │   ├── signup.client.tsx       # Signup form
│   │   ├── auth.ts                 # Auth utilities
│   │   ├── types.ts                # Auth types
│   │   └── styles.module.css
│   │
│   ├── navbar/
│   │   ├── navbar.server.tsx       # Navbar server component
│   │   ├── navbar.client.tsx       # Navbar client component
│   │   ├── navbarService.ts        # Navbar API calls
│   │   ├── types.ts
│   │   └── styles.module.css
│   │
│   ├── posts/
│   │   ├── Feed.tsx                # Posts feed
│   │   ├── PostCard.tsx            # Post display card
│   │   ├── PostActions.tsx         # Like, comment, share
│   │   ├── post-media.client.tsx   # Post images/videos
│   │   ├── postsService.ts         # Posts API
│   │   └── styles.module.css
│   │
│   ├── newPost/
│   │   ├── newPost.server.tsx      # New post form (server)
│   │   ├── newPost.client.tsx      # New post form (client)
│   │   ├── postsService.ts         # Post creation API
│   │   ├── types.ts
│   │   └── styles.module.css
│   │
│   ├── profile/
│   │   ├── profile.server.tsx      # Profile page server
│   │   ├── profile.client.tsx      # Profile page client
│   │   ├── profile.provider.tsx    # Profile context
│   │   ├── privacy.client.tsx      # Privacy settings
│   │   ├── profileService.ts       # Profile API
│   │   ├── types.ts
│   │   └── styles.module.css
│   │
│   ├── profile_feed/
│   │   ├── profile_feed.server.tsx # User's posts feed
│   │   ├── posts_section.client.tsx
│   │   ├── profile_about.server.tsx
│   │   ├── profile_tabs.client.tsx
│   │   ├── profile_followers.client.tsx
│   │   └── styles.module.css
│   │
│   ├── profile_summary/
│   │   ├── profile_summary.client.tsx  # Profile summary card
│   │   ├── profile_summary.hooks.ts
│   │   ├── types.ts
│   │   └── styles.module.css
│   │
│   ├── mini_profile/
│   │   ├── mini_profile.server.tsx # Sidebar mini profile
│   │   ├── mini_profile.client.tsx
│   │   ├── mini_profile.services.ts
│   │   └── styles.module.css
│   │
│   ├── chat/
│   │   ├── chat.client.tsx         # Main chat component
│   │   ├── chat.card.client.tsx    # Chat preview card
│   │   ├── chat.conversation.client.tsx  # Private chat
│   │   ├── chat.group.conversation.client.tsx  # Group chat
│   │   ├── chat.popup.client.tsx   # Chat popup window
│   │   ├── portals.client.tsx      # Portal management
│   │   ├── typing.indicator.tsx    # Typing indicator
│   │   ├── services/
│   │   │   └── chat.ts             # Chat API & WebSocket
│   │   ├── types.ts
│   │   └── styles/                 # Chat-specific styles
│   │
│   ├── notifications/
│   │   ├── notifications.client.tsx
│   │   ├── notificationsService.ts
│   │   ├── components/             # Notification type components
│   │   │   ├── notification-item.client.tsx
│   │   │   ├── follow-notification.client.tsx
│   │   │   ├── post-liked-notification.client.tsx
│   │   │   ├── post-commented-notification.client.tsx
│   │   │   ├── group-invite-notification.client.tsx
│   │   │   ├── event-notification.client.tsx
│   │   │   └── custom-notification.client.tsx
│   │   └── types.ts
│   │
│   ├── group_card/
│   │   ├── group_card.server.tsx   # Group card display
│   │   ├── group_card.client.tsx
│   │   ├── creat_group.client.tsx  # Create group form
│   │   ├── groups_page.client.tsx  # Groups listing
│   │   ├── group_card.services.ts
│   │   ├── group_card.hooks.ts
│   │   └── styles.module.css
│   │
│   ├── group_page/
│   │   ├── group_page.server.tsx   # Group detail page
│   │   ├── group_member.server.tsx # Members list
│   │   ├── group_event.server.tsx  # Events list
│   │   ├── group_event.client.tsx  # Event card
│   │   ├── create_group_event.client.tsx
│   │   ├── Tabbed_Navigation.client.tsx
│   │   ├── group_page.services.ts
│   │   ├── group_page.hooks.ts
│   │   └── types.ts
│   │
│   ├── search/
│   │   ├── search.client.tsx       # Search interface
│   │   ├── search.hooks.ts         # Search logic
│   │   ├── types.ts
│   │   └── styles.module.css
│   │
│   ├── settings/
│   │   ├── settings.server.tsx     # Settings page
│   │   ├── settings.client.tsx     # Settings layout
│   │   ├── profile-settings.client.tsx
│   │   ├── privacy-settings.client.tsx
│   │   ├── password-settings.client.tsx
│   │   ├── device-settings.client.tsx
│   │   └── styles.module.css
│   │
│   ├── footer/
│   │   ├── footer.server.tsx
│   │   └── styles.module.css
│   │
│   └── error/
│       ├── ErrorPage.module.css
│       ├── ErrorActions.server.tsx
│       └── ErrorActions.client.tsx
│
├── components/                      # Reusable UI components
│   └── ui/
│       ├── icons.tsx               # Icon components
│       ├── avatar_holder/
│       ├── post-modal/
│       ├── PrivacySelector/
│       ├── MediaUploadButton/
│       ├── UpdatePost/
│       ├── ConfirmDelete/
│       ├── ConfirmationModal/
│       ├── AddFriends/
│       ├── comments/
│       ├── like-button/
│       ├── chats/
│       ├── snackbar/
│       └── worker.tsx              # Service Worker wrapper
│
├── providers/                       # React Context providers
│   ├── appProviders.tsx            # Combined providers
│   ├── authProvider.tsx            # Authentication state
│   ├── chatProvider.tsx            # Chat/WebSocket state
│   ├── notifsProvider.tsx          # Notifications state
│   └── userStatsContext.tsx        # User statistics
│
├── libs/                            # Shared utilities
│   ├── apiFetch.ts                 # API client with auth
│   ├── globalTypes.ts              # Global TypeScript types
│   ├── helpers.ts                  # Helper functions
│   └── debounce.ts                 # Debounce utility
│
├── styles/                          # Global styles
│   ├── globals.css                 # Global CSS
│   ├── variables.css               # CSS variables/tokens
│   ├── app.module.css
│   └── components/
│       ├── navbar.module.css
│       └── posts.module.css
│
├── public/
│   ├── favicon.ico
│   └── shared_worker.js            # Shared Web Worker
│
├── next.config.ts                  # Next.js configuration
├── tsconfig.json                   # TypeScript configuration
├── eslint.config.mjs               # ESLint configuration
├── package.json
├── Dockerfile                      # Frontend container
└── example.env                     # Environment variables template
```

### Component Architecture Pattern

**Server Components** (`*.server.tsx`):

- Fetch data on the server
- Run on server only, return markup
- No hooks or event handlers
- Better for SEO and initial load performance

**Client Components** (`*.client.tsx`):

- Begin with `"use client"` directive
- Use React hooks (useState, useEffect, etc.)
- Handle user interactions and events
- Access browser APIs
- Manage WebSocket connections

**Feature Module Pattern**:

```text
feature_name/
├── *.server.tsx        # Server components
├── *.client.tsx        # Client components
├── hooks/              # Custom hooks (optional)
├── services/           # API calls (optional)
├── types.ts            # TypeScript types
├── styles.module.css   # Scoped CSS modules
└── index.ts            # Public exports
```

---

## 🗄️ DATABASE STRUCTURE

Using SQLite with a migration-based schema management system.

### Core Tables

**Users & Authentication:**

- `users` - User accounts and profiles
- `sessions` - Active user sessions (JWT)
- `remember_me` - Persistent login tokens
- `follows` - Follower/following relationships

**Content:**

- `posts` - User posts
- `post_media` - Post attachments
- `post_allowed_viewers` - Post privacy control
- `comments` - Post comments
- `comment_media` - Comment attachments
- `post_reactions` - Post likes
- `comment_reactions` - Comment likes
- `shares` - Post shares

**Groups:**

- `groups` - Group information
- `group_members` - Group membership
- `group_events` - Group events
- `group_event_responses` - Event RSVPs

**Messaging:**

- `chats` - Chat conversations
- `chat_participants` - Chat members
- `messages` - Chat messages
- `message_media` - Message attachments

**System:**

- `notifications` - User notifications
- `media` - Uploaded files metadata
- `counters` - Various counters/stats

### Migration System

Located in `backend/pkg/db/migrations/`, using up/down migration pairs:

- 24 migration pairs total
- Naming: `XXXXXX_description.up.sql` and `XXXXXX_description.down.sql`
- Applied sequentially on application startup

---

## 🔌 REAL-TIME COMMUNICATION

### WebSocket Architecture

**Backend Hub Pattern** (`backend/pkg/app/sockets/`):

- **hub.go**: Central message broadcaster
- **client.go**: Individual WebSocket client handler
- **event.go**: Event type definitions
- **upgrader.go**: HTTP to WebSocket upgrade logic
- **services.go**: Business logic for socket events
- **store.go**: Data access for socket operations

**Event Types:**

- Chat messages (private & group)
- Typing indicators
- Notifications
- Online/offline status
- Read receipts

**Frontend WebSocket Management**:

- Managed in `providers/chatProvider.tsx`
- Automatic reconnection
- Event handlers in feature services
- Shared Worker support via `public/shared_worker.js`

---

## 🐳 DEPLOYMENT ARCHITECTURE

### Docker Compose Setup

```yaml
services:
  nginx:        # Reverse proxy with SSL/TLS
  frontend:     # Next.js application
  backend:      # Go API server
```

### Container Details

**Nginx** (`nginx/`):

- SSL/TLS termination
- Reverse proxy for frontend & backend
- WebSocket proxy support
- Static file serving
- Configuration in `nginx/conf.d/`

**Frontend Container**:

- Next.js production build
- Serves on port 3000 internally
- Environment variables from `.env`

**Backend Container**:

- Go binary execution
- Serves on port 8080 internally
- SQLite database volume mount
- Uploads volume mount

### Volumes

- `./data/sqlite` - Database persistence
- `./data/uploads` - User uploaded files
- `./logs` - Application and nginx logs

### SSL/TLS

- Certificates in `nginx/ssl/`
- Auto-generated via `generate-ssl-certs.sh`
- HTTPS on port 443

---

## 📦 PROJECT ROOT STRUCTURE

```text
social-network/
├── backend/                 # Go backend application
├── frontend/               # Next.js frontend application
├── nginx/                  # Nginx configuration
├── data/                   # Persistent data
│   ├── sqlite/            # Database files
│   └── uploads/           # User uploads
│       ├── avatars/
│       ├── posts/
│       ├── comments/
│       └── messages/
├── logs/                   # Application logs
│   ├── backend.log
│   ├── frontend.log
│   └── nginx/
├── docs/                   # Documentation
│   ├── architecture.md    # This file
│   ├── api.md            # API documentation
│   └── migrations.md     # Migration guide
├── docker-compose.yml     # Container orchestration
├── Makefile              # Build & run commands
├── generate-ssl-certs.sh # SSL certificate generator
├── creatFeature.sh       # Feature scaffolding script
├── example.env           # Environment template
├── LICENSE
└── README.md
```
