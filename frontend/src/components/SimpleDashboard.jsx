import React from 'react';

const SimpleDashboard = ({ title }) => {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center">
            <h1 className="text-4xl font-bold text-gray-800">{title}</h1>
            <p className="mt-4 text-gray-600">Welcome to your personalized dashboard.</p>
            <div className="mt-10 p-6 bg-white shadow-lg rounded-lg">
                <p>Your AI Risk Analysis and Reports will appear here.</p>
            </div>
        </div>
    );
};

export default SimpleDashboard;
