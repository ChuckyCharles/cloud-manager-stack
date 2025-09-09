import React, { useState, useEffect } from "react";
import { FaArrowUp, FaHeart, FaGithub, FaLinkedin, FaTwitter } from "react-icons/fa";
import { MdComputer, MdCloudQueue } from "react-icons/md";

const Footer = ({ isCollapsed }) => {
    const [showScrollButton, setShowScrollButton] = useState(false);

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

    return (
        <>
            <footer
                className={`bg-white border-t border-gray-200 text-gray-600 p-4 shadow-sm transition-all duration-300
                    ${isCollapsed ? "md:ml-24" : "md:ml-64"}
                `}
            >
                <div className="flex flex-col lg:flex-row justify-between items-center space-y-4 lg:space-y-0">
                    {/* Left Section - Copyright */}
                    <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-4 text-center md:text-left">
                        <div className="flex items-center space-x-2">
                            <MdCloudQueue className="text-blue-500 text-lg" />
                            <span className="font-semibold text-gray-800">Cloud Manager</span>
                        </div>
                        <p className="text-sm text-gray-500">
                            © 2025 Cloud Management Platform. All rights reserved.
                        </p>
                    </div>

                    {/* Center Section - Made with love */}
                    <div className="hidden lg:flex items-center space-x-2 text-sm text-gray-500">
                        <span>Made with</span>
                        <FaHeart className="text-red-500 animate-pulse" />
                        <span>by</span>
                        <a 
                            href="#" 
                            className="text-blue-600 font-medium hover:text-blue-800 transition-colors"
                            aria-label="Developer profile"
                        >
                            Charles
                        </a>
                    </div>

                    {/* Right Section - Social Links */}
                    <div className="flex items-center space-x-4">
                        <span className="text-xs text-gray-400 hidden md:inline">Connect:</span>
                        <div className="flex space-x-3">
                            <SocialLink href="#" icon={<FaGithub />} label="GitHub" />
                            <SocialLink href="#" icon={<FaLinkedin />} label="LinkedIn" />
                            <SocialLink href="#" icon={<FaTwitter />} label="Twitter" />
                        </div>
                    </div>
                </div>

                {/* Bottom Section - Additional Links */}
                <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0">
                        <div className="flex flex-wrap justify-center md:justify-start space-x-6 text-sm">
                            <FooterLink href="#" text="Privacy Policy" />
                            <FooterLink href="#" text="Terms of Service" />
                            <FooterLink href="#" text="Documentation" />
                            <FooterLink href="#" text="Support" />
                            <FooterLink href="#" text="Status" />
                        </div>
                        <div className="text-xs text-gray-400">
                            Version 1.0.0 - Last updated: {new Date().toLocaleDateString()}
                        </div>
                    </div>
                </div>
            </footer>

            {/* Floating Scroll to Top Button */}
            {showScrollButton && (
                <button
                    onClick={scrollToTop}
                    className="fixed bottom-6 right-6 bg-primary-600 text-white p-3 rounded-full shadow-lg hover:bg-primary-700 hover:shadow-xl transform hover:scale-105 transition-all duration-200 z-40 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                    aria-label="Scroll to top"
                >
                    <FaArrowUp size={16} />
                </button>
            )}
        </>
    );
};

// Social Link Component
const SocialLink = ({ href, icon, label }) => (
    <a
        href={href}
        className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded focus:outline-none focus:ring-2 focus:ring-primary-500"
        aria-label={label}
        target="_blank"
        rel="noopener noreferrer"
    >
        {icon}
    </a>
);

// Footer Link Component
const FooterLink = ({ href, text }) => (
    <a
        href={href}
        className="text-gray-500 hover:text-gray-700 transition-colors focus:outline-none focus:underline"
    >
        {text}
    </a>
);

export default Footer;
