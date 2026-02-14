import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [loading, setLoading] = useState(true);

    const SESSION_DURATION = 3600000; // 1 Hour in ms

    useEffect(() => {
        const initAuth = async () => {
            try {
                const storedRole = localStorage.getItem('role');
                const storedEmail = localStorage.getItem('user_email');
                const loginTime = localStorage.getItem('loginTime');

                if (token && storedRole) {
                    const currentTime = Date.now();

                    // Check if session expired
                    if (loginTime && (currentTime - parseInt(loginTime) > SESSION_DURATION)) {
                        logout();
                    } else {
                        setUser({ role: storedRole, email: storedEmail });

                        // Set timer for remaining time
                        const timeRemaining = loginTime ? SESSION_DURATION - (currentTime - parseInt(loginTime)) : SESSION_DURATION;
                        const timer = setTimeout(logout, timeRemaining);
                        return () => clearTimeout(timer);
                    }
                }
            } catch (error) {
                console.error("Auth init error:", error);
                logout();
            } finally {
                setLoading(false);
            }
        };

        initAuth();
    }, [token]);

    const login = (jwt, role, email) => {
        setToken(jwt);
        localStorage.setItem('token', jwt);
        localStorage.setItem('role', role);
        localStorage.setItem('loginTime', Date.now().toString()); // Store login time

        if (email) {
            localStorage.setItem('user_email', email);
            setUser({ role: role, email: email });
        } else {
            setUser({ role: role });
        }
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        localStorage.removeItem('user_email');
        localStorage.removeItem('loginTime');
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
