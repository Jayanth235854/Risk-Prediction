import React from 'react';
import { useNavigate } from 'react-router-dom';
import { UserGroupIcon, AcademicCapIcon, HomeIcon } from '@heroicons/react/24/outline';

const LoginHome = () => {
    const navigate = useNavigate();

    const handleRoleSelect = (role) => {
        navigate('/login', { state: { role } });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-100 to-purple-100 flex flex-col justify-center items-center p-4">
            <div className="max-w-4xl w-full text-center space-y-8">
                <h1 className="text-5xl font-extrabold text-indigo-900 tracking-tight">
                    SmartEdu Portal
                </h1>
                <p className="text-xl text-gray-600">
                    AI-Driven Student Success & Retention Platform
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-10">
                    {/* Staff Card */}
                    <div
                        onClick={() => handleRoleSelect('STAFF')}
                        className="group bg-white p-8 rounded-2xl shadow-xl cursor-pointer transform transition hover:scale-105 hover:shadow-2xl border-t-8 border-indigo-500"
                    >
                        <div className="flex justify-center mb-6">
                            <UserGroupIcon className="h-16 w-16 text-indigo-600 group-hover:text-indigo-800" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-800">Staff & Faculty</h2>
                        <p className="mt-2 text-gray-500">Access Analytics & Risk Reports</p>
                    </div>

                    {/* Student Card */}
                    <div
                        onClick={() => handleRoleSelect('STUDENT')}
                        className="group bg-white p-8 rounded-2xl shadow-xl cursor-pointer transform transition hover:scale-105 hover:shadow-2xl border-t-8 border-emerald-500"
                    >
                        <div className="flex justify-center mb-6">
                            <AcademicCapIcon className="h-16 w-16 text-emerald-600 group-hover:text-emerald-800" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-800">Student</h2>
                        <p className="mt-2 text-gray-500">View Progress & Resources</p>
                    </div>

                    {/* Parent Card */}
                    <div
                        onClick={() => handleRoleSelect('PARENT')}
                        className="group bg-white p-8 rounded-2xl shadow-xl cursor-pointer transform transition hover:scale-105 hover:shadow-2xl border-t-8 border-amber-500"
                    >
                        <div className="flex justify-center mb-6">
                            <HomeIcon className="h-16 w-16 text-amber-600 group-hover:text-amber-800" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-800">Parent</h2>
                        <p className="mt-2 text-gray-500">Monitor Updates & Attendance</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginHome;
