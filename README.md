
## MERN Content Management & Publishing System

This is a full-stack Content Management & Publishing System built with the MERN stack (MongoDB, Express.js, React, Node.js).

### Project Structure

- **server**: Node.js + Express REST API with MongoDB (Mongoose)
- **client**: React frontend (Vite) with role-based dashboards and content management UI

### Prerequisites

- Node.js (LTS)
- MongoDB instance (local or cloud, e.g. MongoDB Atlas)

### Setup

1. **Install dependencies**

   ```bash
   # Backend – requires Node.js (v16+)
   cd server
   npm install

   # Frontend – Vite React app
   cd ../client
   npm install
   ```

2. **Configure environment variables**

   - Copy `server/.env.example` to `server/.env` and fill in values (MONGO_URI, JWT_SECRET, etc.).
   - Copy `client/.env.example` to `client/.env` and set `VITE_API_BASE_URL` to your backend URL.

3. **Run the apps**

   ```bash
   # Backend (development mode)
   cd server
   npm run dev

   # Frontend
   cd client
   npm run dev
   ```

   Production deployment may use `npm start` on the server and a static build for the client.

2. **Configure environment variables**

   - Copy `server/.env.example` to `server/.env` and fill in values.
   - Copy `client/.env.example` to `client/.env` and set `VITE_API_BASE_URL`.

3. **Run the apps**

   ```bash
   # In one terminal: backend
   cd server
   npm run dev

   # In another terminal: frontend
   cd client
   npm run dev
   ```

### High-Level Features

*NOTE: The project has been extended to support multi-tenant SaaS operation. See **Operational Notes** below.*

- JWT authentication with role-based access (admin, editor, viewer)
- Post CRUD with draft/published states
- Categories/tags, optional comments
- Image uploads for posts
- Search, filtering, pagination
- Activity logs and basic notifications

https://github.com/MohamedAbuthalha/jo-project.git

version 1

Summary of what’s implemented
Backend (Node + Express + MongoDB)
Modular server folder with:
server/src/app.js, server/src/server.js, server/package.json, .env.example, .gitignore.
Config & utilities
Mongo connection: connectDB in config/db.js.
Simple console logger: config/logger.js.
Roles: utils/roles.js.
JWT generation: utils/generateToken.js.
Slug utility: utils/slugify.js.
Activity logger helper: utils/activityLogger.js.
Models (MongoDB schemas)
User with role (admin / editor / viewer), secure password hashing (bcryptjs): models/User.js.
Post with draft/published state, tags, categories, views, allowComments: models/Post.js.
Category: models/Category.js.
Optional Comment: models/Comment.js.
ActivityLog for auditing: models/ActivityLog.js.
Middleware
JWT auth: authRequired in middleware/authMiddleware.js.
Role-based access: authorizeRoles in middleware/roleMiddleware.js.
Error handling + 404: middleware/errorMiddleware.js.
Image upload (Multer, size/type validation, uploads dir): middleware/uploadMiddleware.js.
Controllers
Auth: controllers/authController.js
register (first user becomes admin, others viewer).
login.
getMe.
Users (admin-only): controllers/userController.js
getUsers with pagination + search.
updateUser (role, active flag).
deleteUser.
Posts: controllers/postController.js
createPost, getPosts (private, with search/filter/pagination), getPublicPosts.
getPostById, getPublicPostById (increments views).
updatePost, deletePost with author/admin permissions.
Categories: controllers/categoryController.js (CRUD).
Comments: controllers/commentController.js (optional feature).
Uploads: controllers/uploadController.js (returns image URL).
Activity logs (admin): controllers/activityController.js.
Routes (REST API)
/api/auth → register, login, me: routes/authRoutes.js.
/api/users → admin user management: routes/userRoutes.js.
/api/posts → private post management and /public for published posts: routes/postRoutes.js.
/api/categories → list + protected CRUD: routes/categoryRoutes.js.
/api/comments → public list per post, auth create/delete: routes/commentRoutes.js.
/api/uploads → protected image upload: routes/uploadRoutes.js.
/api/activity → admin-only activity log: routes/activityRoutes.js.
/api/health for health checks.
Other backend features
Static file serving for uploaded images: /uploads/....
Central error handling with stack hiding in production.
Logging of key events (user registration/login, posts, comments) in ActivityLog (now tenant‑scoped).

---

## Multi‑Tenant & Operational Notes

This codebase now supports a shared‑schema multi‑tenant architecture with the following capabilities:

1. **Tenant context** – every scoped collection includes `tenantId`. A `Tenant` model stores metadata (name, domain, plan).
2. **Migration script** – `node server/src/utils/migration.js` will create a default tenant, backfill existing documents, seed roles/permissions, and update users.
3. **RBAC redesign** – permissions and roles are stored in the database and scoped per tenant; middleware (`checkPermission()`) enforces them. A legacy `role` field remains for compatibility.
4. **Onboarding** – use the API (`POST /api/tenants`) or CLI script (`node server/src/utils/onboardTenant.js`) to provision new tenants and initial admin users.
5. **Quota & metrics** – usage tracker and quota middleware allow tenants to be rate‑limited by API calls, storage, etc. Response times are recorded per tenant.
6. **Scaling path** – code includes a `connectionManager` helper to migrate hot tenants to their own database or shard by `tenantId`.

### Running migrations

Before starting a new release, run:

```bash
bash scripts/run_migrations.sh
```

This ensures `tenantId` fields exist and roles are seeded.

### Testing

Backend tests use Jest and Supertest. Run them with:

```bash
cd server
npm test
```

A sample integration test demonstrates tenant onboarding.

### Development tips

- Use the `tenantMiddleware` in routes to populate `req.tenant`.
- Wrap queries with `scopeQuery(query, req.tenant)` or include `{ tenantId: req.tenant._id }`.
- Maintain both `role` (string) and `roles` (refs) until all code migrates.
- Add new migrations to `server/src/utils` and call them from `scripts/run_migrations.sh`.

> **Troubleshooting**
>
> If you see a `Tenant context required` error while an authenticated
> tenant administrator is trying to create data, it usually means the
> request lacked a valid tenant context.  This can happen when:
>
> * The user record has no `tenantId` (common after migrating a
>   pre‑multi‑tenant database).
> * There is no default tenant in the database yet.
>
> The middleware now handles both cases:
> it will lazily create a `default` tenant if one doesn’t exist, then
> assign it to any legacy user and persist the change.  That means the
> error should disappear even if you forgot to run the migration script,
> though you should still execute `bash scripts/run_migrations.sh` to
> properly populate all documents.
> 
> If you continue to encounter issues, verify that the JWT returned by
> `/auth/login` includes a `tenantId` field and that the `Tenant`
> collection contains at least one document.
### CI/CD

Include the migration script as a pre‑deploy step. Provide `MONGO_URI`, `MONGO_URI_TEMPLATE`, and test database URIs as environment variables.

---

Frontend (React + Vite)
Modular client folder with Vite React template adapted.
Environment & API layer
client/.env.example with VITE_API_BASE_URL.
Axios instance and JWT header handling: src/lib/api.js.
Env helper: src/lib/env.js.
Shared roles: src/lib/roles.js.
Global state / contexts
AuthContext (src/contexts/AuthContext.jsx):
Stores user + token in localStorage.
Exposes login, register, logout, isAuthenticated, loading, error.
Automatically sets Axios Authorization: Bearer <token>.
NotificationContext (src/contexts/NotificationContext.jsx):
Simple notification/toast system (notify(message, type)).
Routing & app shell
Updated src/main.jsx to use React 18 and mount <App />.
src/App.jsx:
BrowserRouter + Routes with:
Public:
/ → PublicHomePage (list of published posts with excerpts).
/post/:id → PublicPostPage (view a single published post).
/login → LoginPage.
/register → RegisterPage.
/unauthorized → UnauthorizedPage.
Protected (JWT required via ProtectedRoute):
/dashboard with DashboardLayout and nested:
index → DashboardHome (shows quick stats).
/dashboard/posts → PostsListPage.
/dashboard/posts/new → PostEditorPage.
/dashboard/posts/:id/edit → PostEditorPage.
/dashboard/users → UsersPage (admin-only area via role-based nav; route is protected by auth and then layout’s nav shows only for admins).
/dashboard/activity → ActivityPage.
Fallback: * → NotFoundPage.
Wrapped with <AuthProvider> and <NotificationProvider>.
Auth & route protection
ProtectedRoute component (src/components/ProtectedRoute.jsx) redirects unauthenticated users to /login. It supports optional roles array; in current setup, roles are mainly enforced in backend and via layout navigation.
LoginPage and RegisterPage:
Implemented with react-hook-form, zod validation, and error/loader handling.
On success, redirect to /dashboard.
Dashboard layout & pages
DashboardLayout (src/layouts/DashboardLayout.jsx):
Left sidebar with navigation tailored by role (admin, editor, viewer).
Sign-out button (clears auth and redirects to login).
DashboardHome:
Fetches summary stats using /api/posts and /api/posts/public.
PostsListPage:
Lists posts with title, status, author, updated date.
Search (q query) and filter by status, with pagination (page param).
Link to create new post and edit existing ones.
PostEditorPage:
Rich text editor via react-quill.
Create/edit posts with title, status (draft/published), optional excerpt.
Preview mode to see rendered HTML before publishing.
Uses notifications for “Post created/updated” and handles error states.
UsersPage (admin only via nav + backend):
Paginated user list.
Controls to change role (admin, editor, viewer) and isActive flag.
Uses notifications on updates.
ActivityPage (admin):
Paginated view of activity logs from /api/activity.
Public (viewer) UI
PublicHomePage:
Lists latest published posts, with excerpts and author/date.
Links into /post/:id for detail view.
PublicPostPage:
Displays a single published post with rendered HTML content.
Shared UI components
Spinner for loading state.
ErrorBanner for showing API or validation errors.
UnauthorizedPage, NotFoundPage for clean error navigation.
How to run everything
Backend
In server/.env (copy from .env.example and adjust):
    PORT=5000    MONGO_URI=mongodb://localhost:27017/mern_cms    JWT_SECRET=your_secure_secret_here    JWT_EXPIRES_IN=7d    CLIENT_URL=http://localhost:5173    NODE_ENV=development
Then:
    cd server    npm install    npm run dev
Frontend
In client/.env:
    VITE_API_BASE_URL=http://localhost:5000/api
Then:
    cd client    npm install    npm run dev
Open the URL Vite prints (usually http://localhost:5173).
What you get with this starter
Security & auth
JWT-based authentication with password hashing and role-based authorization on the API.
Protected routes on the frontend, plus role-aware dashboard navigation.
Content management
Full CRUD for posts (draft vs published), categories, and users.
Rich text editing, image upload endpoint (backend) for integrating later into the editor toolbar if desired.
Publishing features
Public read-only site with list + detail views for published posts.
Search, filtering, and pagination for the admin/editor post list.
Observability
Activity logs for key actions.
Structured error handling and logging.
If you’d like, I can next:
Hook the image upload endpoint into the React editor (e.g., custom toolbar button).
Add category/tag selectors to the editor UI.
Add comment UI on the public post page.


version -2 plan

Enhance my existing MERN stack Content Management & Publishing System with advanced UX, integration, and demo-ready features. The backend and core dashboard already exist with authentication, RBAC, CRUD posts, categories, comments, activity logs, and public publishing.

Add the following upgrades while preserving current architecture:

EDITOR & CONTENT EXPERIENCE
- Integrate image upload into the React Quill editor toolbar:
  - Upload images via existing /api/uploads endpoint
  - Insert returned URL into editor content
  - Show upload loading state and error handling
- Add category multi-select and tag input in PostEditorPage
- Add live preview mode with split editor/preview layout
- Implement draft autosave (local storage or debounce API save)

PUBLIC FEATURES
- Comment UI on public post page:
  - Fetch comments per post
  - Auth-only comment submission
  - Delete own comments
- Add category/tag filtering and search on public posts
- Improve public post layout with author/date/meta display

DASHBOARD UX IMPROVEMENTS
- Dashboard analytics cards:
  - total posts
  - published vs draft
  - total users (admin only)
  - recent activity count
- Role-based UI restrictions:
  - hide admin-only sections for editors/viewers
  - enforce frontend route guards consistent with backend RBAC
- Toast notifications for major actions

ADMIN & MANAGEMENT ENHANCEMENTS
- Activity log timeline visualization
- Improved pagination UI controls
- Loading skeletons and empty-state components

UI POLISH
- Add dark/light theme toggle with persisted preference
- Improve layout responsiveness
- Add consistent error banners and success feedback
- Smooth transitions for page navigation

ARCHITECTURE & QUALITY
- Reusable hooks for API fetching
- Centralized error handling patterns
- Clean component separation
- Maintain existing folder structure

DELIVERABLES
- Updated React components/pages
- Editor integration code
- Dashboard analytics logic
- Comment UI integration
- Theme system
- Clear inline documentation

Follow modern React best practices, clean state management, and maintain scalability.

Do not break existing backend API contracts.
update the database of the datas of admin and editor by admin@gmail.com editor@gmail.com pass admin123 editor123