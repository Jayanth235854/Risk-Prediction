import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const StaffLogin = () => {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [otp, setOtp] = useState('');

    // Forgot Password State
    const [newPassword, setNewPassword] = useState('');
    const [forgotUsername, setForgotUsername] = useState('');

    // 1: Creds, 2: Login OTP, 3: ForgotPwd Request, 4: ForgotPwd Reset
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [msg, setMsg] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/generate-otp`, { email, password });
            setStep(2);
        } catch (err) {
            setError(err.response?.data || 'Invalid credentials');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/signin`, { identifier: email, password, otp });
            const role = res.data.role;

            if (role !== 'ROLE_STAFF' && role !== 'ROLE_ADMIN') {
                setError('Access Denied: You do not have Staff privileges.');
                return;
            }

            login(res.data.accessToken, role, email);
            navigate('/dashboard/staff');
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid OTP');
        } finally {
            setLoading(false);
        }
    };

    const handleForgotRequest = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setMsg('');
        try {
            await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/forgot-password/send-otp`, { username: forgotUsername });
            setMsg('OTP sent to your registered email.');
            setStep(4);
        } catch (err) {
            setError(err.response?.data?.message || 'User not found');
        } finally {
            setLoading(false);
        }
    };

    const handleForgotReset = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/forgot-password/reset`, {
                username: forgotUsername,
                otp: otp,
                newPassword: newPassword
            });
            alert('Password reset successful! Please login.');
            setStep(1);
            setOtp('');
            setPassword('');
        } catch (err) {
            setError(err.response?.data?.message || 'Reset failed');
        } finally {
            setLoading(false);
        }
    };

    const renderStep = () => {
        switch (step) {
            case 1: // Login Credentials
                return (
                    <>
                        <form onSubmit={handleLogin} className="space-y-4">
                            <div>
                                <label className="block text-gray-400 mb-1">Email / Username</label>
                                <input
                                    type="text"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                                    required
                                    placeholder="Enter Email"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-400 mb-1">Password</label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                                    required
                                    placeholder="Enter Password"
                                />
                            </div>
                            <button type="submit" disabled={loading} className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded font-semibold transition-all disabled:opacity-50">
                                {loading ? 'Processing...' : 'Next'}
                            </button>
                        </form>
                        <div className="mt-4 text-center">
                            <button onClick={() => setStep(3)} className="text-gray-400 hover:text-white text-sm">
                                Forgot Password?
                            </button>
                        </div>
                        <div className="mt-4 text-center">
                            <p className="text-gray-400 text-sm">
                                Don't have an account?{' '}
                                <button
                                    onClick={() => navigate('/signup')}
                                    className="text-blue-400 hover:text-blue-300 font-semibold hover:underline"
                                >
                                    Sign Up
                                </button>
                            </p>
                        </div>
                    </>
                );
            case 2: // Verify Login OTP
                return (
                    <form onSubmit={handleVerifyOtp} className="space-y-4">
                        <div>
                            <label className="block text-gray-400 mb-1">Enter Login OTP</label>
                            <input
                                type="text"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:border-green-500 focus:outline-none text-center text-2xl tracking-widest"
                                required
                            />
                        </div>
                        <button type="submit" disabled={loading} className="w-full py-3 bg-green-600 hover:bg-green-500 rounded font-semibold transition-all disabled:opacity-50">
                            {loading ? 'Verifying...' : 'Login'}
                        </button>
                        <button type="button" onClick={() => setStep(1)} className="w-full text-gray-400 mt-2 text-sm">Back</button>
                    </form>
                );
            case 3: // Forgot Password - Request OTP
                return (
                    <form onSubmit={handleForgotRequest} className="space-y-4">
                        <p className="text-gray-400 text-sm mb-4">Enter your Email. We will send an OTP to your registered email address.</p>
                        <div>
                            <label className="block text-gray-400 mb-1">Email</label>
                            <input
                                type="text"
                                value={forgotUsername}
                                onChange={(e) => setForgotUsername(e.target.value)}
                                className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                                required
                            />
                        </div>
                        <button type="submit" disabled={loading} className="w-full py-3 bg-yellow-600 hover:bg-yellow-500 rounded font-semibold transition-all disabled:opacity-50">
                            {loading ? 'Sending OTP...' : 'Send OTP'}
                        </button>
                        <button type="button" onClick={() => setStep(1)} className="w-full text-gray-400 mt-2 text-sm">Back to Login</button>
                    </form>
                );
            case 4: // Forgot Password - Reset
                return (
                    <form onSubmit={handleForgotReset} className="space-y-4">
                        <p className="text-green-400 text-sm mb-2">{msg}</p>
                        <div>
                            <label className="block text-gray-400 mb-1">Enter OTP</label>
                            <input
                                type="text"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 focus:outline-none tracking-widest"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-gray-400 mb-1">New Password</label>
                            <input
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="w-full p-3 bg-gray-700 rounded border border-gray-600 focus:border-blue-500 focus:outline-none"
                                required
                            />
                        </div>
                        <button type="submit" disabled={loading} className="w-full py-3 bg-purple-600 hover:bg-purple-500 rounded font-semibold transition-all disabled:opacity-50">
                            {loading ? 'Resetting...' : 'Reset Password'}
                        </button>
                    </form>
                );
            default: return null;
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-900 text-white">
            <div className="w-full max-w-md p-8 bg-gray-800 rounded-xl shadow-2xl border border-gray-700">
                <h2 className="text-3xl font-bold mb-6 text-center text-blue-400">
                    {step < 3 ? 'Staff Login' : 'Reset Password'}
                </h2>
                {error && <p className="text-red-400 text-center mb-4 bg-red-900/20 p-2 rounded">{error}</p>}
                {renderStep()}
            </div>
        </div>
    );
};

export default StaffLogin;
