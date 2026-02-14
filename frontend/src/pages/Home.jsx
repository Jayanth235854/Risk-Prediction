import React from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

const Home = () => {
    const navigate = useNavigate();
    const { user, token } = useAuth();

    React.useEffect(() => {
        if (token && user) {
            const roleKey = user.role;
            if (roleKey === 'ROLE_STUDENT') navigate('/dashboard/student', { replace: true });
            else if (roleKey === 'ROLE_PARENT') navigate('/dashboard/parent', { replace: true });
            else if (roleKey === 'ROLE_STAFF') navigate('/dashboard/staff', { replace: true });
        }
    }, [token, user, navigate]);

    const handleRoleSelect = (role) => {
        navigate(`/login?role=${role}`);
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4">
            <h1 className="text-5xl font-bold mb-8 text-blue-500">Smart Education Platform</h1>
            <p className="text-xl text-gray-400 mb-12 text-center max-w-2xl">
                Empowering students, parents, and educators with data-driven insights for a brighter future.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl">
                {/* Staff Card */}
                <div
                    onClick={() => handleRoleSelect('staff')}
                    className="bg-gray-800 p-8 rounded-2xl border border-gray-700 hover:border-blue-500 cursor-pointer transition-all hover:transform hover:-translate-y-2 hover:shadow-2xl flex flex-col items-center group"
                >
                    <div className="w-20 h-20 bg-blue-900/30 rounded-full flex items-center justify-center mb-6 group-hover:bg-blue-600 transition-colors">
                        <svg className="w-10 h-10 text-blue-400 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Staff Login</h2>
                    <p className="text-gray-400 text-center">Manage students, view analytics, and track performance.</p>
                </div>

                {/* Student Card */}
                <div
                    onClick={() => handleRoleSelect('student')}
                    className="bg-gray-800 p-8 rounded-2xl border border-gray-700 hover:border-green-500 cursor-pointer transition-all hover:transform hover:-translate-y-2 hover:shadow-2xl flex flex-col items-center group"
                >
                    <div className="w-20 h-20 bg-green-900/30 rounded-full flex items-center justify-center mb-6 group-hover:bg-green-600 transition-colors">
                        <svg className="w-10 h-10 text-green-400 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Student Login</h2>
                    <p className="text-gray-400 text-center">Access your grades, attendance, and personalized insights.</p>
                </div>

                {/* Parent Card */}
                <div
                    onClick={() => handleRoleSelect('parent')}
                    className="bg-gray-800 p-8 rounded-2xl border border-gray-700 hover:border-purple-500 cursor-pointer transition-all hover:transform hover:-translate-y-2 hover:shadow-2xl flex flex-col items-center group"
                >
                    <div className="w-20 h-20 bg-purple-900/30 rounded-full flex items-center justify-center mb-6 group-hover:bg-purple-600 transition-colors">
                        <svg className="w-10 h-10 text-purple-400 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Parent Login</h2>
                    <p className="text-gray-400 text-center">Monitor your child's progress and stay connected with teachers.</p>
                </div>
            </div>


        </div>
    );
};

export default Home;
