import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import "./index.css";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";

import Home from "./pages/Home";
import Tournament from "./pages/Tournament";
import WalletTransactions from "./pages/WalletTransactions";
import AdminDashboard from "./pages/AdminDashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import MyRooms from "./pages/MyRooms";
import RoomDetail from "./pages/RoomDetail";
import MyInvitations from "./pages/MyInvitations";
import TournamentParticipants from "./pages/TournamentParticipants";
import KYC from "./pages/KYC";
ReactDOM.createRoot(document.getElementById("root")).render(
  <AuthProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />}>
          <Route index element={<Home />} />
          <Route path="tournaments/:id" element={<Tournament />} />
          <Route path="wallet/transactions" element={<WalletTransactions />} />
          <Route path="profile" element={<Profile />} />
          <Route path="kyc" element={<KYC />} />
          <Route path="my-rooms" element={<MyRooms />} />
          <Route path="my-rooms/:roomId" element={<RoomDetail />} />
          <Route path="my-invitations" element={<MyInvitations />} />
          <Route path="admin" element={<AdminDashboard />} />
          <Route path="admin/tournament/:id/participants" element={<TournamentParticipants />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </AuthProvider>
);
