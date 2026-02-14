import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import StaffLogin from './pages/StaffLogin';
import StudentLogin from './pages/StudentLogin';
import VerifyEmail from './pages/VerifyEmail';
import Signup from './pages/Signup';

import StaffDashboard from './pages/StaffDashboard';
import StudentDashboard from './pages/StudentDashboard';
import ParentDashboard from './pages/ParentDashboard';


import Home from './pages/Home';

import PrivateRoute from './components/PrivateRoute';

function App() {
    return (
        <div className="min-h-screen">
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/login/staff" element={<StaffLogin />} />
                <Route path="/login/student" element={<StudentLogin />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/verify" element={<VerifyEmail />} />

                {/* Protected Routes */}
                {/* Protected Routes - Role Based */}

                {/* Staff Dashboard - Only Staff & Admin */}
                <Route element={<PrivateRoute allowedRoles={['ROLE_STAFF', 'ROLE_ADMIN']} />}>
                    <Route path="/dashboard/staff" element={<StaffDashboard />} />
                </Route>

                {/* Student Dashboard - Only Student */}
                <Route element={<PrivateRoute allowedRoles={['ROLE_STUDENT']} />}>
                    <Route path="/dashboard/student" element={<StudentDashboard />} />
                </Route>

                {/* Parent Dashboard - Only Parent */}
                <Route element={<PrivateRoute allowedRoles={['ROLE_PARENT']} />}>
                    <Route path="/dashboard/parent" element={<ParentDashboard />} />
                </Route>

                <Route element={<PrivateRoute />}>
                    <Route path="/dashboard" element={<Navigate to="/" replace />} />
                </Route>
            </Routes>
        </div>
    )
}

export default App
