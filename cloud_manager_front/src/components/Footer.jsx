import React, { useState, useEffect } from "react";
import { FaArrowUp, FaHeart, FaGithub, FaLinkedin, FaTwitter, FaCloud } from "react-icons/fa";
import { MdCloudQueue } from "react-icons/md";
import { useTheme } from "../context/ThemeContext";

const Footer = ({ isCollapsed }) => {
    const [showScrollButton, setShowScrollButton] = useState(false);
    const { isDarkMode } = useTheme();

    const scrollToTop = () => {
        const mainContent = document.querySelector("main");
        if (mainContent) {
            mainContent.scrollTo({ top: 0, behavior: "smooth" });
        } else {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    };

    // Show/hide scroll button based on scroll position
    useEffect(() => {
        const handleScroll = () => {
            const mainContent = document.querySelector("main");
            if (mainContent) {
                setShowScrollButton(mainContent.scrollTop > 300);
            }
        };

        const mainContent = document.querySelector("main");
        if (mainContent) {
            mainContent.addEventListener('scroll', handleScroll);
            return () => mainContent.removeEventListener('scroll', handleScroll);
        }
    }, []);

    // Theme-based styles
    const footerBg = isDarkMode ? 'bg-[#111d32] border-[#1e3a5f]' : 'bg-white border-gray-200';
    const textPrimary = isDarkMode ? 'text-white' : 'text-gray-800';
    const textSecondary = isDarkMode ? 'text-gray-400' : 'text-gray-600';
    const textMuted = isDarkMode ? 'text-gray-500' : 'text-gray-500';
    const linkColor = isDarkMode ? 'text-cyan-400 hover:text-cyan-300' : 'text-blue-600 hover:text-blue-800';
    const borderColor = isDarkMode ? 'border-[#1e3a5f]' : 'border-gray-100';
    const iconColor = isDarkMode ? 'text-cyan-500' : 'text-blue-500';

    return (
        <>
            <footer
                className={`${footerBg} border-t ${textSecondary} p-4 shadow-sm transition-all duration-300`}
            >
                <div className="flex flex-col lg:flex-row justify-between items-center space-y-4 lg:space-y-0">
                    {/* Left Section - Copyright */}
                    <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-4 text-center md:text-left">
                        <div className="flex items-center space-x-2">
                            <FaCloud className={`${iconColor} text-lg`} />
                            <span className={`font-semibold ${textPrimary}`}>Cloud Command</span>
                        </div>
                        <p className={`text-sm ${textMuted}`}>
                            © 2025 Cloud Management Platform. All rights reserved.
                        </p>
                    </div>

                    {/* Center Section - Made with love */}
                    <div className={`hidden lg:flex items-center space-x-2 text-sm ${textMuted}`}>
                        <span>Made with</span>
                        <FaHeart className="text-red-500 animate-pulse" />
                        <span>by</span>
                        <a 
                            href="#" 
                            className={`${linkColor} font-medium transition-colors`}
                            aria-label="Developer profile"
                        >
                            Charles
                        </a>
                    </div>

                    {/* Right Section - Social Links */}
                    <div className="flex items-center space-x-4">
                        <span className={`text-xs ${textMuted} hidden md:inline`}>Connect:</span>
                        <div className="flex space-x-3">
                            <SocialLink href="#" icon={<FaGithub />} label="GitHub" isDarkMode={isDarkMode} />
                            <SocialLink href="#" icon={<FaLinkedin />} label="LinkedIn" isDarkMode={isDarkMode} />
                            <SocialLink href="#" icon={<FaTwitter />} label="Twitter" isDarkMode={isDarkMode} />
                        </div>
                    </div>
                </div>

                {/* Bottom Section - Additional Links */}
                <div className={`mt-4 pt-4 border-t ${borderColor}`}>
                    <div className="flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0">
                        <div className="flex flex-wrap justify-center md:justify-start space-x-6 text-sm">
                            <FooterLink href="#" text="Privacy Policy" isDarkMode={isDarkMode} />
                            <FooterLink href="#" text="Terms of Service" isDarkMode={isDarkMode} />
                            <FooterLink href="#" text="Documentation" isDarkMode={isDarkMode} />
                            <FooterLink href="#" text="Support" isDarkMode={isDarkMode} />
                            <FooterLink href="#" text="Status" isDarkMode={isDarkMode} />
                        </div>
                        <div className={`text-xs ${textMuted}`}>
                            Version 1.0.0 - Last updated: {new Date().toLocaleDateString()}
                        </div>
                    </div>
                </div>
            </footer>

            {/* Floating Scroll to Top Button */}
            {showScrollButton && (
                <button
                    onClick={scrollToTop}
                    className={`fixed bottom-6 right-6 p-3 rounded-full shadow-lg transform hover:scale-105 transition-all duration-200 z-40 focus:outline-none focus:ring-2 focus:ring-offset-2
                        ${isDarkMode 
                            ? 'bg-cyan-600 text-white hover:bg-cyan-700 focus:ring-cyan-500 focus:ring-offset-[#0a1628]' 
                            : 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 focus:ring-offset-white'
                        }
                    `}
                    aria-label="Scroll to top"
                >
                    <FaArrowUp size={16} />
                </button>
            )}
        </>
    );
};

// Social Link Component
const SocialLink = ({ href, icon, label, isDarkMode }) => (
    <a
        href={href}
        className={`transition-colors p-1 rounded focus:outline-none focus:ring-2
            ${isDarkMode 
                ? 'text-gray-500 hover:text-cyan-400 focus:ring-cyan-500' 
                : 'text-gray-400 hover:text-gray-600 focus:ring-blue-500'
            }
        `}
        aria-label={label}
        target="_blank"
        rel="noopener noreferrer"
    >
        {icon}
    </a>
);

// Footer Link Component
const FooterLink = ({ href, text, isDarkMode }) => (
    <a
        href={href}
        className={`transition-colors focus:outline-none focus:underline
            ${isDarkMode 
                ? 'text-gray-500 hover:text-cyan-400' 
                : 'text-gray-500 hover:text-gray-700'
            }
        `}
    >
        {text}
    </a>
);

export default Footer;
