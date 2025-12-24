import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import './index.css';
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
import Home from "./pages/Home";
import Withdraw from "./pages/Withdraw";
import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<App />}>
            <Route index element={<Home />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="profile" element={<Profile />} />
            <Route path="my-rooms" element={<MyRooms />} />
            <Route path="my-invitations" element={<MyInvitations />} />
            <Route path="wallet/transactions" element={<WalletTransactions />} />
            <Route path="admin" element={<AdminDashboard />} />
            <Route path="kyc" element={<KYC />} />
            <Route path="withdraw" element={<Withdraw />} />
            <Route path="room/:id" element={<RoomDetail />} />
            <Route path="tournament/:id" element={<Tournament />} />
            <Route path="tournament/:id/participants" element={<TournamentParticipants />} />
          </Route>
        </Routes>
      </AuthProvider>
    </Router>
  </React.StrictMode>,
);
