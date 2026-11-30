# BlogSphere – AI-Assisted Multimedia Content Sharing Platform

BlogSphere is a modern, full-stack multimedia content-sharing and discovery platform where users can create, publish, explore, and interact with content. It provides a space for sharing articles, images, and videos while connecting users through social and content-discovery features.

The platform combines a clean, responsive interface with secure authentication, multimedia uploads, user profiles, and personalized content discovery.

**Project Status:** Core application developed and deployed.

---

## 🌐 Live Application

- **Live Website:** [https://blogsphere-5qx3ua85f-mahi05-gupta.vercel.app]
- **Backend API:** https://blogsphere-api-lyp8.onrender.com
- **API Health Check:** https://blogsphere-api-lyp8.onrender.com/api/health
- **GitHub Repository:** https://github.com/mahi05-gupta/blogsphere

---

## ✨ Features

### 1. User Authentication
- User registration and login
- Secure password hashing using bcrypt
- JWT-based authentication
- Protected routes
- Persistent login sessions
- Automatic session validation
- Secure logout functionality

### 2. Posts and Multimedia Sharing
- Create and publish posts
- Add titles, descriptions, and categories
- Upload images and videos
- Support for multiple media files in a post
- View published content
- Edit and delete posts
- Dedicated post cards and content views

### 3. Social Interactions
- Like and unlike posts
- Comment on posts
- Bookmark posts
- Follow and unfollow users
- View user profiles and their content

### 4. User Profiles
- Personalized user profiles
- Profile photo upload and update
- Edit profile information
- User bio and location
- Followers and following information
- User posts and bookmarked content

### 5. Content Discovery
- Search for content and users
- Browse posts by categories
- Explore different content topics
- Personalized content recommendations
- Discover posts from other users

### 6. Notifications
- Notifications for social interactions
- Follow-related notifications
- Like and comment notifications

### 7. Responsive User Interface
- Modern and clean interface
- Responsive layouts
- Mobile-friendly navigation
- Consistent design system
- Light and dark theme support

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Styling | Tailwind CSS, CSS |
| UI Components | Lucide React |
| Routing | React Router |
| API Communication | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JSON Web Token (JWT), bcryptjs |
| File Upload | Multer |
| Media Storage | Cloudinary |
| Deployment – Frontend | Vercel |
| Deployment – Backend | Render |
| Version Control | Git and GitHub |

---

## 🎨 Design System

BlogSphere uses a consistent visual design system to provide a clean and modern user experience.

### Color Palette

| Color | Hex Code | Purpose |
|---|---|---|
| Signal Indigo | `#5850EC` | Primary color |
| Pulse Teal | `#00C2A8` | Accent color |
| Light Background | `#FAFAFC` | Light theme |
| Dark Background | `#0E0E16` | Dark theme |

### Typography
- **Sora:** Headings and display text
- **Inter:** Body text and general interface content

### UI Design
- Reusable components
- Consistent buttons and input fields
- Card-based layouts
- Responsive navigation
- Light and dark theme support

---

## 🏗️ Project Architecture

BlogSphere follows a full-stack client-server architecture.

```text
                    BlogSphere
                         |
              +----------+----------+
              |                     |
          Frontend                Backend
          React.js              Node.js
          Vite                  Express.js
              |                     |
              |                REST API
              |                     |
              +----------+----------+
                         |
                 +-------+-------+
                 |               |
             MongoDB          Cloudinary
             Atlas            Media Storage
```

### Frontend
The React frontend handles:
- User interface and navigation
- Authentication state
- API requests
- Post creation and interaction
- Profile management
- Content discovery

### Backend
The Express backend handles:
- Authentication and authorization
- User management
- Post management
- Likes and comments
- Bookmarks and follows
- Notifications
- Media upload processing
- Database operations

### Database
MongoDB Atlas stores application data, including:
- User information
- Posts and media references
- Comments
- Likes
- Bookmarks
- Follow relationships
- Notifications

### Media Storage
Cloudinary is used to store uploaded profile pictures and post media. The backend processes uploads using Multer and the Cloudinary SDK.

---

## 📁 Project Structure

The following is a high-level representation of the project structure. Individual files may vary as the application evolves.

```text
blogsphere/
│
├── client/
│   ├── public/
│   │
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   │   ├── db.js
│   │   └── cloudinary.js
│   │
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── uploads/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── .gitignore
└── README.md
```

---

## 🔐 Authentication and Security

BlogSphere uses JWT-based authentication to protect user accounts and private application operations.

The authentication flow includes:

1. Users register or log in using their credentials.
2. The backend validates the credentials.
3. Passwords are stored as secure hashes using bcrypt.
4. A JWT is generated after successful authentication.
5. The frontend stores the authentication token.
6. Axios attaches the token to protected API requests.
7. Protected backend routes verify the token before processing requests.
8. Invalid or expired sessions are cleared automatically.

Sensitive environment variables and credentials should never be committed to the public GitHub repository.

---

## ☁️ Deployment Architecture

BlogSphere is deployed using the following services:

| Service | Purpose |
|---|---|
| Vercel | Frontend hosting |
| Render | Backend hosting |
| MongoDB Atlas | Cloud database |
| Cloudinary | Image and video storage |
| GitHub | Source code and version control |

### Deployment Flow

```text
          User Browser
                |
                v
          Vercel Frontend
                |
                v
          Render Backend
                |
          +-----+------+
          |            |
          v            v
     MongoDB Atlas  Cloudinary
      Database      Media
```

The frontend communicates with the deployed backend through REST API requests. The backend connects to MongoDB Atlas for application data and Cloudinary for media storage.

---

## ⚙️ Installation and Local Setup

Follow these steps to run BlogSphere locally.

### Prerequisites

Make sure you have installed:

- Node.js 18 or later
- npm
- Git
- MongoDB Atlas account or local MongoDB instance
- Cloudinary account

### 1. Clone the Repository

```bash
git clone https://github.com/mahi05-gupta/blogsphere.git
cd blogsphere
```

### 2. Set Up the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder.

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Add any other environment variables required by your current backend configuration.

Start the backend:

```bash
npm run dev
```

The backend should run at:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

### 3. Set Up the Frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` folder.

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend should run at:

```text
http://localhost:5173
```

### 4. Open the Application

Visit:

```text
http://localhost:5173
```

Register a new account or log in to start using BlogSphere.

**Important:** Replace the example environment values with your own credentials. Never share or commit actual `.env` files.

---

## 🧪 Testing Checklist

The following areas should be tested before a release:

- [ ] User registration
- [ ] Login with valid credentials
- [ ] Login with invalid credentials
- [ ] Logout functionality
- [ ] Session persistence after refresh
- [ ] Protected routes
- [ ] Create and publish posts
- [ ] Upload images and videos
- [ ] Upload multiple media files
- [ ] Edit and delete posts
- [ ] Like and unlike posts
- [ ] Add and view comments
- [ ] Bookmark and remove bookmarks
- [ ] Follow and unfollow users
- [ ] Edit profile information
- [ ] Upload profile pictures
- [ ] Search functionality
- [ ] Browse categories
- [ ] Notifications
- [ ] Recommendations
- [ ] Responsive mobile layout
- [ ] Light and dark themes

---

## 🚀 Future Enhancements

Potential improvements for future versions include:

- AI-powered content recommendations
- AI-assisted writing and content suggestions
- Smart content discovery
- Advanced search and filtering
- Polls and interactive posts
- User badges and activity streaks
- Improved notification preferences
- Performance and accessibility improvements

---

## 👩‍💻 Author

**Mahi Gupta**

Bachelor of Computer Applications (BCA)

GL Bajaj Institute of Management, Greater Noida

GitHub: [mahi05-gupta](https://github.com/mahi05-gupta)

---

## 📄 License

This project is developed for educational and portfolio purposes.

A formal open-source license can be added if the project is intended for public reuse.

---

**BlogSphere – Share Ideas. Create Stories. Discover Perspectives.**
