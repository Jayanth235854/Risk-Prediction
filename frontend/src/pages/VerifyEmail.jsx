import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const VerifyEmail = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [status, setStatus] = useState('verifying'); // verifying, success, error
    const [message, setMessage] = useState('Verifying your email...');

    useEffect(() => {
        const verify = async () => {
            const email = searchParams.get('email');
            const code = searchParams.get('code');

            console.log("Verifying email:", email, "code:", code);

            if (!email || !code) {
                setStatus('error');
                setMessage('Invalid verification link.');
                return;
            }

            try {
                const response = await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/verify-email`, { email, code });
                setStatus('success');
                setMessage(response.data.message || 'Email verified successfully!');

                // Redirect to login after 3 seconds
                setTimeout(() => {
                    navigate('/login');
                }, 3000);

            } catch (error) {
                setStatus('error');
                setMessage(error.response?.data?.message || 'Verification failed. Link may be expired or invalid.');
            }
        };

        verify();
    }, [searchParams, navigate]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-900 text-white">
            <div className="max-w-md w-full p-8 bg-gray-800 rounded-xl shadow-2xl border border-gray-700 text-center">
                <div className="mb-6 text-5xl">
                    {status === 'verifying' && '⏳'}
                    {status === 'success' && '✅'}
                    {status === 'error' && '❌'}
                </div>

                <h2 className="text-2xl font-bold mb-4">
                    {status === 'verifying' && 'Verifying...'}
                    {status === 'success' && 'Success!'}
                    {status === 'error' && 'Verification Failed'}
                </h2>

                <p className={`text-lg mb-6 ${status === 'error' ? 'text-red-400' : 'text-gray-300'}`}>
                    {message}
                </p>

                {status === 'success' && (
                    <p className="text-sm text-gray-500 animate-pulse">
                        Redirecting to login in 3 seconds...
                    </p>
                )}

                {status === 'error' && (
                    <button
                        onClick={() => navigate('/login')}
                        className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg font-medium transition"
                    >
                        Go to Login
                    </button>
                )}
            </div>
        </div>
    );
};

export default VerifyEmail;
