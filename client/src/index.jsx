import React from "react";
import * as ReactDOMClient from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./security/AuthContext";
import Home from "./components/Home";
import Login from "./components/Login";
import Register from "./components/Register";
import RequireAuth from "./security/RequireAuth";
import AppLayout from "./components/AppLayout";
import Reviews from "./components/Reviews";
import CreateReview from "./components/CreateReview";
import Profile from "./components/Profile";
import ReviewDetail from "./components/ReviewDetail";
import NotFound from "./components/NotFound";

const container = document.getElementById("root");

const root = ReactDOMClient.createRoot(container);

root.render(
  <AuthProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/app/*"
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route index element={<Reviews />} />
          <Route path="review/new" element={<CreateReview />} />
          <Route path="profile" element={<Profile />} />
          <Route path="review/:reviewId" element={<ReviewDetail />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  </AuthProvider>
);
