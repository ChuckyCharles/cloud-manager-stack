import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};

export const ThemeProvider = ({ children }) => {
    // Default to dark mode as per the design
    const [isDarkMode, setIsDarkMode] = useState(() => {
        const savedTheme = localStorage.getItem('theme');
        return savedTheme ? savedTheme === 'dark' : true; // Default to dark
    });

    useEffect(() => {
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
        
        // Update document class for global styling
        if (isDarkMode) {
            document.documentElement.classList.add('dark');
            document.documentElement.classList.remove('light');
        } else {
            document.documentElement.classList.add('light');
            document.documentElement.classList.remove('dark');
        }
    }, [isDarkMode]);

    const toggleTheme = () => {
        setIsDarkMode(prev => !prev);
    };

    const theme = {
        isDarkMode,
        toggleTheme,
        // Color palette based on the Cloud Command design
        colors: isDarkMode ? {
            // Dark mode colors
            background: {
                primary: '#0a1628',      // Main background
                secondary: '#111d32',    // Card background
                tertiary: '#1a2942',     // Elevated elements
                sidebar: '#0d1929',      // Sidebar background
            },
            text: {
                primary: '#ffffff',
                secondary: '#94a3b8',
                muted: '#64748b',
                accent: '#22d3ee',       // Cyan accent
            },
            border: {
                primary: '#1e3a5f',
                secondary: '#2d4a6f',
            },
            accent: {
                primary: '#22d3ee',      // Cyan
                secondary: '#3b82f6',    // Blue
                success: '#22c55e',      // Green
                warning: '#f59e0b',      // Amber
                danger: '#ef4444',       // Red
                info: '#6366f1',         // Indigo
            },
            chart: {
                aws: '#ff9900',
                azure: '#0078d4',
                gcp: '#4285f4',
                privateCloud: '#9333ea',
                compute: '#22d3ee',
                storage: '#a855f7',
                network: '#22c55e',
            }
        } : {
            // Light mode colors
            background: {
                primary: '#f8fafc',
                secondary: '#ffffff',
                tertiary: '#f1f5f9',
                sidebar: '#1E4620',      // Keep green sidebar in light mode
            },
            text: {
                primary: '#1e293b',
                secondary: '#475569',
                muted: '#94a3b8',
                accent: '#0891b2',
            },
            border: {
                primary: '#e2e8f0',
                secondary: '#cbd5e1',
            },
            accent: {
                primary: '#0891b2',
                secondary: '#2563eb',
                success: '#16a34a',
                warning: '#d97706',
                danger: '#dc2626',
                info: '#4f46e5',
            },
            chart: {
                aws: '#ff9900',
                azure: '#0078d4',
                gcp: '#4285f4',
                privateCloud: '#7c3aed',
                compute: '#0891b2',
                storage: '#9333ea',
                network: '#16a34a',
            }
        }
    };

    return (
        <ThemeContext.Provider value={theme}>
            {children}
        </ThemeContext.Provider>
    );
};

export default ThemeContext;
