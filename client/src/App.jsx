import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { NotificationProvider } from "./contexts/NotificationContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { ROLES } from "./lib/roles";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { PublicHomePage } from "./pages/PublicHomePage";
import { PublicPostPage } from "./pages/PublicPostPage";
import { DashboardLayout } from "./layouts/DashboardLayout";
import { DashboardHome } from "./pages/DashboardHome";
import { PostsListPage } from "./pages/PostsListPage";
import { PostEditorPage } from "./pages/PostEditorPage";
import { CategoriesPage } from "./pages/CategoriesPage";
import { UsersPage } from "./pages/UsersPage";
import { ActivityPage } from "./pages/ActivityPage";
import { UnauthorizedPage } from "./pages/UnauthorizedPage";
import { NotFoundPage } from "./pages/NotFoundPage";

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<PublicHomePage />} />
            <Route path="/post/:id" element={<PublicPostPage />} />

            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<DashboardLayout />}>
                <Route index element={<DashboardHome />} />
                <Route
                  path="posts"
                  element={
                    <ProtectedRoute roles={[ROLES.ADMIN, ROLES.EDITOR]}>
                      <PostsListPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="posts/new"
                  element={
                    <ProtectedRoute roles={[ROLES.ADMIN, ROLES.EDITOR]}>
                      <PostEditorPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="posts/:id/edit"
                  element={
                    <ProtectedRoute roles={[ROLES.ADMIN, ROLES.EDITOR]}>
                      <PostEditorPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="categories"
                  element={
                    <ProtectedRoute roles={[ROLES.ADMIN, ROLES.EDITOR]}>
                      <CategoriesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="users"
                  element={
                    <ProtectedRoute roles={[ROLES.ADMIN]}>
                      <UsersPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="activity"
                  element={
                    <ProtectedRoute roles={[ROLES.ADMIN]}>
                      <ActivityPage />
                    </ProtectedRoute>
                  }
                />
              </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
