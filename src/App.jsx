
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import MainLayout from './layouts/MainLayout';

import Home from './pages/Home';
import Rooms from './pages/Rooms';
import RoomDetails from './pages/RoomDetails';
import Booking from './pages/Booking';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import NotFound from './pages/NotFound';

import {
    About,
    Gallery,
    Restaurant,
    Facilities,
    Contact
} from './pages/ContentPages';

import { Login, Register } from './pages/AuthPages';
import { Toaster } from 'react-hot-toast';

function AppRoutes() {
    return (
        <Routes>

            {/* Admin route - No public navbar */}
            <Route
                path="/admin"
                element={
                    <ProtectedRoute admin>
                        <AdminDashboard />
                    </ProtectedRoute>
                }
            />

            {/* Main website routes - Public navbar */}
            <Route element={<MainLayout />}>
                <Route index element={<Home />} />
                <Route path="about" element={<About />} />
                <Route path="rooms" element={<Rooms />} />
                <Route path="rooms/:id" element={<RoomDetails />} />
                <Route path="booking" element={<Booking />} />
                <Route path="gallery" element={<Gallery />} />
                <Route path="restaurant" element={<Restaurant />} />
                <Route path="facilities" element={<Facilities />} />
                <Route path="contact" element={<Contact />} />
                <Route path="login" element={<Login />} />
                <Route path="register" element={<Register />} />

                <Route
                    path="dashboard"
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                <Route path="404" element={<NotFound />} />
                <Route path="*" element={<NotFound />} />
            </Route>

        </Routes>
    );
}

export default function App() {
    return (
        <BrowserRouter
    future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true
    }}
>
            <AuthProvider>
                <Toaster
                    position="top-right"
                    toastOptions={{ duration: 3500 }}
                />
                <AppRoutes />
            </AuthProvider>
        </BrowserRouter>
    );
}
