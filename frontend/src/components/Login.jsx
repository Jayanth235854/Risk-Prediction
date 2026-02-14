import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Login = () => {
    const { state } = useLocation();
    const navigate = useNavigate();
    const role = state?.role || 'STUDENT'; // Default fallback

    const [step, setStep] = useState(1); // 1: Creds, 2: OTP
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [otp, setOtp] = useState('');
    const [message, setMessage] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/login`, { email, password });
            if (res.data === 'OTP Sent') {
                setStep(2);
                setMessage('OTP sent to your email.');
            } else {
                setMessage(res.data);
            }
        } catch (err) {
            setMessage('Login failed. Check server.');
        }
    };

    const handleVerify = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/verify-otp`, { email, otp });
            if (res.data.startsWith('SUCCESS')) {
                const userRole = res.data.split(':')[1];
                // Redirect based on Role
                if (userRole === 'STAFF') navigate('/staff-dashboard');
                else if (userRole === 'STUDENT') navigate('/student-dashboard');
                else navigate('/parent-dashboard');
            } else {
                setMessage(res.data);
            }
        } catch (err) {
            setMessage('Verification failed.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-xl shadow-lg">
                <div>
                    <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                        {role} Login
                    </h2>
                    <p className="mt-2 text-center text-sm text-gray-600">
                        Secure login with Email OTP
                    </p>
                </div>

                {message && <div className="text-center text-red-500 font-medium">{message}</div>}

                {step === 1 ? (
                    <form className="mt-8 space-y-6" onSubmit={handleLogin}>
                        <div className="rounded-md shadow-sm -space-y-px">
                            <div>
                                <input
                                    type="email"
                                    required
                                    className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                                    placeholder="Email address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                            <div>
                                <input
                                    type="password"
                                    required
                                    className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>
                        <button
                            type="submit"
                            className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                            Send OTP
                        </button>
                    </form>
                ) : (
                    <form className="mt-8 space-y-6" onSubmit={handleVerify}>
                        <div>
                            <input
                                type="text"
                                required
                                className="appearance-none rounded relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                placeholder="Enter 6-digit OTP"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                            />
                        </div>
                        <button
                            type="submit"
                            className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                        >
                            Verify & Login
                        </button>
                    </form>
                )}

                <div className="text-center">
                    <span className="text-sm text-gray-600">Don't have an account? </span>
                    <a href="/signup" className="text-sm font-medium text-indigo-600 hover:text-indigo-500">Sign up</a>
                </div>
            </div>
        </div>
    );
};

export default Login;
