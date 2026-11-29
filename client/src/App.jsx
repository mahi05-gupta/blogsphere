import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Profile from "./pages/Profile";
import Search from "./pages/Search";
import Categories from "./pages/Categories";
import Navbar from "./components/Navbar";
import ScrollToTop from "./components/ScrollToTop";
import ProtectedRoute from "./components/ProtectedRoute";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import CreatePost from "./pages/CreatePost";
import PostDetails from "./pages/PostDetails";
import EditPost from "./pages/EditPost";
import Dashboard from "./pages/Dashboard";
import Notifications from "./pages/Notifications";
import Explore from "./pages/Explore";
import Trending from "./pages/Trending";
import { useAuth } from "./context/AuthContext";

export default function App() {
  const { isAuthenticated, initializing } = useAuth();

  return (
    <div className="min-h-screen">
      <Toaster position="top-center" />
      <ScrollToTop />
      <Navbar />

      <Routes>
        <Route
          path="/"
          element={
            initializing ? null : isAuthenticated ? (
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            ) : (
              <Landing />
            )
          }
        />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route path="/posts/:id" element={<PostDetails />} />

        <Route
          path="/create"
          element={
            <ProtectedRoute>
              <CreatePost />
            </ProtectedRoute>
          }
        />

        <Route
          path="/posts/:id/edit"
          element={
            <ProtectedRoute>
              <EditPost />
            </ProtectedRoute>
          }
        />

        {/* Own profile */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Any user's public profile */}
        <Route path="/users/:id" element={<Profile />} />

        {/* Search results */}
        <Route path="/search" element={<Search />} />

        {/* Browse by category */}
        <Route path="/categories" element={<Categories />} />

        {/* Discover content (public) */}
        <Route path="/explore" element={<Explore />} />
        <Route path="/trending" element={<Trending />} />

        {/* Signed-in user's activity overview */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Full notifications list */}
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
}