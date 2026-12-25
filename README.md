# BugBoard

A MERN bug tracker for small teams. Bugs reported in chat are easy to lose, so BugBoard keeps each one with its priority, owner, status and discussion in one place.

## Features

- Landing page with features and contact sections
- Sign up and log in (hashed passwords, JWT)
- Projects with a project head, who can add members (name and email) and remove them
- Only members can see a project and its bugs
- Bugs with title, description, priority and assignee
- Board with To Do, In Progress and Done columns (drag and drop, or a dropdown)
- Filters by priority and assignee
- Comments, which can be deleted by their writer or the project head

## Technologies

- **Frontend:** React (Vite), CSS
- **Backend:** Node.js, Express
- **Database:** MongoDB Atlas with Mongoose
- **Auth:** bcryptjs, JSON Web Tokens

## Architecture

```
React (client)  →  REST API (Express)  →  MongoDB Atlas

client/src      pages, components, api.js (request helper), styles
server/
  models/       User, Project, Bug, Comment
  routes/       auth, projects, bugs (including comments)
  middleware/   token check
  app.js        Express setup and error handling
  server.js     database connection and startup
```

### API

All routes except sign up, log in and health need `Authorization: Bearer <token>`.

| Method | Route (after `/api`) | Purpose |
|---|---|---|
| GET | `/health` | Server check |
| POST | `/auth/signup`, `/auth/login` | Create account, log in |
| GET, POST | `/projects` | List and create projects |
| POST | `/projects/:id/members` | Add member (head only) |
| DELETE | `/projects/:id/members/:userId` | Remove member (head only) |
| GET, POST | `/projects/:projectId/bugs` | List/filter and create bugs |
| PATCH, DELETE | `/projects/:projectId/bugs/:bugId` | Update or delete a bug |
| GET, POST | `.../bugs/:bugId/comments` | List and add comments |
| DELETE | `.../bugs/:bugId/comments/:commentId` | Delete a comment |

## Setup

Requirements: Node.js 22.12 or newer and a MongoDB Atlas cluster (add your IP under Network Access).

```bash
git clone https://github.com/mydemonicarc/Bugboard.git
cd Bugboard
cd server
npm install
cd ../client
npm install
```

Create `server/.env`:

```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=any_long_random_string
PORT=5000
```

## Running the application

Use two terminals.

```bash
cd server
node server.js
```

```bash
cd client
npm run dev
```

Open `http://localhost:5173`.

## Demo

[Watch the demo video]([https://drive.google.com/file/d/1Ej-mlMgLxSNozPq4_plFQHEz85WL5z9k/view?usp=sharing](https://drive.google.com/file/d/1VyiC--kHG4YJ1yG_mnxODVnRNDS3O6HT/view?usp=sharing))

## Screenshots

![Landing page](docs/screenshots/landing.png)
![Features](docs/screenshots/features.png)
![Log in](docs/screenshots/login.png)
![My projects](docs/screenshots/projects.png)
![Bug board](docs/screenshots/board.png)
![Bug details](docs/screenshots/details.png)

## Testing

Testing so far is manual: API requests in Thunder Client (sign up, log in, create project, add member, create bug) and checks of the screens in the browser. There are no automated tests yet.

## AI development experience

I used Code0 for debugging during development. I also used AI assistance for code generation and the frontend.

## Known limitations

- No automated tests
- The API address is fixed to `http://localhost:5000`
- The login token is stored in `localStorage`
- No rate limiting, password reset or email verification
- Any project member can edit or delete any bug in that project
- Projects can't be renamed or deleted
- The contact form opens the visitor's email app instead of sending from the server
