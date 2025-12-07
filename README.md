# Real-Time Forum

A single-page application (SPA) forum with real-time private messaging built using Golang and vanilla JavaScript with WebSocket communication.

## Overview

This project is a real-time web forum that enables users to communicate through posts, comments, and private messaging. The application features a custom JavaScript framework for the frontend SPA and a Golang backend with WebSocket support for real-time updates.

## Features

### User Authentication

#### Registration
Complete user registration form collecting:
- Nickname (username)
- Age
- Gender
- First Name
- Last Name
- Email
- Password (hashed with bcrypt)

#### Login
- Login using **nickname OR email** combined with password
- Session management with secure cookies
- Session expiration handling

#### Logout
- Available from any page
- Clears session and WebSocket connections
- Redirects to login page

#### Access Control
- Unauthenticated users can only access login/register pages
- All other pages require valid session

### Posts and Comments

#### Posts
- Create posts with title and content
- Associate categories/tags with posts
- View posts in a feed display
- Like/dislike posts
- Filter posts by category
- Filter by user's own posts
- Filter by liked posts

#### Comments
- Add comments to posts
- Comments visible when clicking on specific posts
- Like/dislike comments
- Threaded discussions

### Private Messaging System

#### User Availability
- Real-time online/offline status display
- Users organized by last message timestamp (Discord-style)
- New users with no message history sorted alphabetically
- Permanently visible user list in the interface

#### Chat Features
- Real-time message delivery via WebSockets
- Message history with previous conversations
- Initial load of 10 messages
- **Pagination**: Scrolling up loads 10 additional messages
- **Throttle implementation** prevents message spam (300ms for loading, 1000ms for typing)
- Typing indicator shows when other user is typing
- New message notifications

#### Message Format
- Timestamp indicating when sent
- Username identifying the sender
- Visual distinction between sent/received messages

### Real-Time Features

- WebSocket connection for instant updates
- Online/offline status broadcasts
- Real-time message delivery
- Typing indicators
- New user notifications
- No page refresh required

## Technology Stack

### Backend
- **Language**: Go 1.22.3
- **Database**: SQLite3
- **WebSocket**: Gorilla WebSocket
- **Password Hashing**: bcrypt (golang.org/x/crypto)
- **UUID Generation**: gofrs/uuid

### Frontend
- **JavaScript**: Vanilla JS with custom reactive framework
- **HTML/CSS**: Custom styling, no frameworks
- **Architecture**: Single Page Application (SPA)

### Custom Frontend Framework Features
- Signal-based reactivity system
- Virtual DOM-like rendering (`h` function)
- Client-side routing
- Component-based architecture
- Batch updates for performance

## Project Structure

```
real-time-forum/
├── api/                    # API endpoints
│   ├── comment.go         # Comment operations
│   ├── filter.go          # Post filtering
│   ├── getUsers.go        # User list with online status
│   ├── login.go           # Authentication
│   ├── logout.go          # Session termination
│   ├── message.go         # Message history API
│   ├── post.go            # Single post operations
│   ├── posts.go           # Post listing
│   ├── react.go           # Like/dislike handling
│   ├── register.go        # User registration
│   └── wsendpoint.go      # WebSocket handler
├── config/                 # Configuration
│   ├── auth.go            # Authentication helpers
│   ├── config.go          # App configuration
│   ├── database.go        # Database connection
│   ├── session.go         # Session management
│   └── template.go        # Template configuration
├── database/
│   ├── createTables.go    # Database schema
│   └── database.db        # SQLite database file
├── handlers/               # HTTP handlers
│   ├── filter.go
│   ├── index.go
│   ├── login.go
│   ├── logout.go
│   ├── post.go
│   ├── register.go
│   ├── response.go
│   └── static.go
├── models/                 # Data models
│   ├── comment.go
│   ├── like.go
│   ├── post.go
│   ├── tag.go
│   └── user.go
├── services/               # Business logic
│   ├── postService.go
│   └── userService.go
├── static/                 # Frontend assets
│   ├── api/               # API client modules
│   │   ├── auth.js
│   │   ├── comment.js
│   │   ├── messages.js
│   │   ├── post.js
│   │   ├── reaction.js
│   │   ├── user.js
│   │   └── ws.js
│   ├── components/        # UI components
│   │   ├── chatList.js
│   │   ├── ChatUserItem.js
│   │   ├── comment.js
│   │   ├── footer.js
│   │   ├── header.js
│   │   ├── loader.js
│   │   ├── Notifcation.js
│   │   ├── postItem.js
│   │   ├── postList.js
│   │   └── typingIndicator.js
│   ├── core/              # Custom framework core
│   │   ├── batch.js       # Batch updates
│   │   ├── createDom.js   # DOM creation
│   │   ├── For.js         # List rendering
│   │   ├── Fragment.js    # Fragment support
│   │   ├── index.js       # Core exports
│   │   ├── mount.js       # Component mounting
│   │   ├── router.js      # Client-side routing
│   │   ├── signal.js      # Reactive signals
│   │   └── view.js        # View rendering
│   ├── pages/             # Page components
│   │   ├── chat.js
│   │   ├── createPost.js
│   │   ├── error.js
│   │   ├── index.js
│   │   ├── indexPage.js
│   │   ├── login.js
│   │   ├── logout.js
│   │   ├── post.js
│   │   ├── register.js
│   │   └── test.js
│   ├── utils/             # Utility functions
│   │   ├── fetchJson.js
│   │   ├── formatDate.js
│   │   ├── initAuth.js
│   │   ├── logout.js
│   │   ├── throttle.js    # Throttle implementation
│   │   ├── users.js
│   │   ├── wait.js
│   │   └── ws.js          # WebSocket client
│   ├── app.js             # Main app entry
│   ├── state.js           # Global state
│   ├── style.css          # Main styles
│   ├── colors.css         # Color variables
│   ├── helpers.css        # Utility classes
│   └── index.html         # SPA entry point
├── template/
│   └── index.html         # Server template
├── utils/                  # Backend utilities
│   ├── getCookie.go
│   ├── initServices.go
│   ├── initTables.go
│   ├── isBetween.go
│   ├── isEmpty.go
│   ├── isValidEmail.go
│   ├── json.go
│   ├── password.go        # bcrypt operations
│   └── Redirect.go
├── Dockerfile             # Docker configuration
├── go.mod
├── go.sum
└── main.go                # Application entry point
```

## Database Schema

### Users Table
```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    age INTEGER NOT NULL,
    firstname TEXT NOT NULL,
    lastname TEXT NOT NULL,
    gender TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL
);
```

### Posts Table
```sql
CREATE TABLE posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    userId INTEGER NOT NULL,
    content TEXT NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Comments Table
```sql
CREATE TABLE comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    postId INTEGER,
    userId INTEGER,
    comment TEXT NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE
);
```

### Messages Table
```sql
CREATE TABLE messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    senderId INTEGER,
    receiverId INTEGER,
    message TEXT NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (senderId) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (receiverId) REFERENCES users(id) ON DELETE CASCADE
);
```

### Tags and Post_Tags Tables
```sql
CREATE TABLE tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
);

CREATE TABLE post_tags (
    postId INTEGER,
    tagId INTEGER,
    PRIMARY KEY (postId, tagId),
    FOREIGN KEY (postId) REFERENCES posts(id) ON DELETE CASCADE,
    FOREIGN KEY (tagId) REFERENCES tags(id) ON DELETE CASCADE
);
```

### Reactions Tables
```sql
CREATE TABLE post_reactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId TEXT NOT NULL,
    postId INTEGER NOT NULL,
    isLike INT NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(userId, postId)
);

CREATE TABLE comment_reactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    commentId INTEGER NOT NULL,
    isLike INT NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(userId, commentId)
);
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/register` | User registration |
| POST | `/api/login` | User authentication |
| POST | `/api/logout` | Session termination |
| GET | `/api/posts` | Get all posts |
| POST | `/api/post` | Create new post |
| GET | `/api/post/{id}` | Get single post with comments |
| POST | `/api/react` | Like/dislike a post |
| POST | `/api/add/comment` | Add comment to post |
| POST | `/api/like/comment` | Like/dislike a comment |
| GET | `/api/filter` | Filter posts |
| GET | `/api/users` | Get user list with online status |
| GET | `/api/msg` | Get message history |
| WS | `/ws` | WebSocket connection |

## WebSocket Events

### Client to Server
| Event | Description |
|-------|-------------|
| `message` | Send private message |
| `typing` | Notify typing status |

### Server to Client
| Event | Description |
|-------|-------------|
| `online` | User came online |
| `offline` | User went offline |
| `message` | New message received |
| `typing` | User is typing |
| `new_user` | New user registered |

## Installation

### Prerequisites
- Go 1.22 or higher
- SQLite3

### Clone and Run
```bash
# Clone the repository
git clone <repository-url>
cd real-time-forum

# Install dependencies
go mod download

# Run the application
go run main.go
```

### Docker
```bash
# Build the image
docker build -t real-time-forum .

# Run the container
docker run -p 8000:8000 real-time-forum
```

## Usage

1. **Start the server**: Run `go run main.go`
2. **Access the application**: Open `http://localhost:8000` in your browser
3. **Register**: Create a new account with required fields
4. **Login**: Use your nickname or email with password
5. **Create posts**: Share content with categories
6. **Chat**: Click on any online user to start a conversation

## Compliance with Requirements

### Core Requirements

| Requirement | Status | Notes |
|-------------|--------|-------|
| Single-page application | ✅ | Custom JS framework with routing |
| Golang backend | ✅ | Go 1.22.3 |
| JavaScript frontend | ✅ | Vanilla JS, no frameworks |
| SQLite database | ✅ | Full schema implementation |
| No React/Vue/Angular | ✅ | Custom reactive framework |

### Authentication

| Requirement | Status | Notes |
|-------------|--------|-------|
| Registration form with all fields | ✅ | Nickname, Age, Gender, First/Last Name, Email, Password |
| Login with nickname OR email | ✅ | Both supported in userService.go |
| Logout from any page | ✅ | Available in header |
| Unauthenticated see only login/register | ✅ | Route protection |

### Posts and Comments

| Requirement | Status | Notes |
|-------------|--------|-------|
| Create categorized posts | ✅ | Tag system |
| Comment on posts | ✅ | Full implementation |
| Feed display | ✅ | Post listing |
| Comments on post click | ✅ | Modal/page view |

### Private Messaging

| Requirement | Status | Notes |
|-------------|--------|-------|
| Online/offline status | ✅ | Real-time WebSocket |
| Sorted by last message time | ✅ | SQL query in getUsers.go |
| Alphabetical for new users | ✅ | Frontend sorting |
| Permanently visible user list | ✅ | SPA sidebar |
| Message history | ✅ | Full implementation |
| Load last 10 messages | ✅ | Pagination implemented |
| Scroll pagination | ✅ | Throttled loading |
| Throttle/Debounce | ✅ | throttle.js (300ms/1000ms) |
| Real-time via WebSocket | ✅ | Gorilla WebSocket |
| Timestamp on messages | ✅ | Displayed with formatting |
| Username on messages | ✅ | Sender identification |

### Allowed Dependencies

| Dependency | Status |
|------------|--------|
| Go standard library | ✅ |
| Gorilla WebSocket | ✅ |
| sqlite3 | ✅ |
| bcrypt | ✅ |
| gofrs/uuid | ✅ |

## Additional Features

- Typing indicators
- New message notifications
- Like/dislike system for posts and comments
- Post filtering by category
- Responsive design
- Error handling pages
- Docker support

## Known Limitations

1. Messages are only loaded on scroll (no real-time history sync)
2. No message read receipts
3. No file/image sharing in chat
4. No user profile pages
5. No password reset functionality

## Screenshots

### Home Page - Posts Feed
![Posts Feed](screenshots/forum1.png)

### Online Users Sidebar
![Online Users](screenshots/forum2.png)

### Post Detail with Comments
![Post Detail](screenshots/forum3.png)

### Create New Post
![Create Post](screenshots/forum4.png)

### User Registration
![Registration](screenshots/forum5.png)

## License

This project is part of the Zone01 curriculum and is intended for educational purposes.

## Authors

Developed as part of the Real-Time Forum project at Zone01 Oujda.

- **Hamza Boutaleb** - [GitHub](https://github.com/hamzaboutaleb)
- **Khalid El Amrani** - Co-developer
