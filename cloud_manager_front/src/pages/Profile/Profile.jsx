import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaCloud, FaUserShield, FaKey, FaHistory } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';

const Profile = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const fullName = user?.full_name || user?.username || 'Unknown user';
    const email = user?.email || 'Not set';
    const roleLabel = user?.role_name === 'admin' ? 'Administrator' : user?.role_name === 'cloud_engineer' ? 'Cloud Engineer' : (user?.role_name || 'User');
    const department = user?.company || 'Not specified';
    const isActive = user?.is_active ?? false;
    const lastLogin = user?.last_login
        ? new Date(user.last_login).toLocaleString()
        : 'No login recorded';
    return (
        <div className="p-4 sm:p-6 ml-1 sm:ml-2 mt-12 sm:mt-16">
            {/* Breadcrumb Navigation */}
            <nav className="text-gray-600 text-lg sm:text-xl">
                <span
                    onClick={() => navigate('/dashboard')}
                    className="text-blue-500 font-semibold cursor-pointer hover:underline"
                >
                    home
                </span>
                <span className="mx-2">→</span>
                <span className="font-semibold text-gray-800">Profile</span>
            </nav>

            {/* Profile Content */}
            <div className="mt-6 space-y-6 max-w-5xl mx-auto">
                {/* User Information Card */}
                <div className="bg-white shadow-md rounded-lg p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-gray-800">User Information</h2>
                        <button className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors">
                            Edit Profile
                        </button>
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <div>
                                <label className="text-sm text-gray-500">Full Name</label>
                                <p className="text-gray-800 font-medium">{fullName}</p>
                            </div>
                            <div>
                                <label className="text-sm text-gray-500">Email</label>
                                <p className="text-gray-800 font-medium">{email}</p>
                            </div>
                            <div>
                                <label className="text-sm text-gray-500">Role</label>
                                <p className="text-gray-800 font-medium">{roleLabel}</p>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="text-sm text-gray-500">Department</label>
                                <p className="text-gray-800 font-medium">{department}</p>
                            </div>
                            <div>
                                <label className="text-sm text-gray-500">Last Login</label>
                                <p className="text-gray-800 font-medium">{lastLogin}</p>
                            </div>
                            <div>
                                <label className="text-sm text-gray-500">Status</label>
                                {isActive ? (
                                    <span className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                                        Active
                                    </span>
                                ) : (
                                    <span className="inline-block bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-medium">
                                        Inactive
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Cloud Access Section */}
                <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-white shadow-md rounded-lg p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <FaCloud className="text-2xl text-green-600" />
                            <h3 className="text-lg font-semibold">Cloud Access</h3>
                        </div>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-gray-600">AWS Account</span>
                                <span className="text-green-600">Connected</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-gray-600">Azure Account</span>
                                <span className="text-green-600">Connected</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-gray-600">GCP Account</span>
                                <span className="text-gray-400">Not Connected</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white shadow-md rounded-lg p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <FaUserShield className="text-2xl text-green-600" />
                            <h3 className="text-lg font-semibold">Security</h3>
                        </div>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-gray-600">Two-Factor Auth</span>
                                <span className="text-green-600">Enabled</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-gray-600">Last Password Change</span>
                                <span className="text-gray-600">14 days ago</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-gray-600">API Keys</span>
                                <span className="text-gray-600">2 Active</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white shadow-md rounded-lg p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <FaHistory className="text-2xl text-green-600" />
                            <h3 className="text-lg font-semibold">Recent Activity</h3>
                        </div>
                        <button className="text-green-600 hover:text-green-700">View All</button>
                    </div>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between py-2 border-b">
                            <div>
                                <p className="text-gray-800">Created new EC2 instance</p>
                                <p className="text-sm text-gray-500">Today at 10:30 AM</p>
                            </div>
                            <span className="text-blue-600">AWS</span>
                        </div>
                        <div className="flex items-center justify-between py-2 border-b">
                            <div>
                                <p className="text-gray-800">Updated security group rules</p>
                                <p className="text-sm text-gray-500">Yesterday at 3:45 PM</p>
                            </div>
                            <span className="text-blue-600">AWS</span>
                        </div>
                        <div className="flex items-center justify-between py-2 border-b">
                            <div>
                                <p className="text-gray-800">Deployed new Azure Function</p>
                                <p className="text-sm text-gray-500">2 days ago</p>
                            </div>
                            <span className="text-blue-600">Azure</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
