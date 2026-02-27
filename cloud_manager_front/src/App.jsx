import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import ProtectedRoute from "./components/ProtectedRoute";
import { ErrorBoundary } from "./components/feedback/FeedbackComponents";


import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Activation from "./pages/auth/Activation";


import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard/Dashboard";
import Profile from "./pages/Profile/Profile";


import PublicCloudAWS from "./pages/Infrastructure/PublicCloud/AWS";
import PublicCloudAzure from "./pages/Infrastructure/PublicCloud/Azure";
import PublicCloudGCP from "./pages/Infrastructure/PublicCloud/GCP";
import PrivateCloudVMware from "./pages/Infrastructure/PrivateCloud/VMware";
import PrivateCloudOpenStack from "./pages/Infrastructure/PrivateCloud/OpenStack";
import KubernetesClusters from "./pages/Infrastructure/Kubernetes/Clusters";
import KubernetesWorkloads from "./pages/Infrastructure/Kubernetes/Workloads";
import KubernetesServices from "./pages/Infrastructure/Kubernetes/Services";


import ResourceTemplates from "./pages/Resources/Templates";
import ResourceInventory from "./pages/Resources/Inventory";
import CostManagement from "./pages/Resources/CostManagement";
import Monitoring from "./pages/Resources/Monitoring";
import AIAssistant from "./pages/AIAssistant";


import IAMUsers from "./pages/Security/IAM/Users";
import IAMRoles from "./pages/Security/IAM/Roles";
import IAMPolicies from "./pages/Security/IAM/Policies";
import SecurityCompliance from "./pages/Security/Compliance";
import SecurityAuditLogs from "./pages/Security/AuditLogs";

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/activation" element={<Activation />} />

          {/* Protected Routes */}
          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />

            {/* Infrastructure Routes */}
            <Route path="/public-cloud/aws" element={<PublicCloudAWS />} />
            <Route path="/public-cloud/azure" element={<PublicCloudAzure />} />
            <Route path="/public-cloud/gcp" element={<PublicCloudGCP />} />
            
            <Route path="/private-cloud/vmware" element={<PrivateCloudVMware />} />
            <Route path="/private-cloud/openstack" element={<PrivateCloudOpenStack />} />
            
            <Route path="/kubernetes/clusters" element={<KubernetesClusters />} />
            <Route path="/kubernetes/workloads" element={<KubernetesWorkloads />} />
            <Route path="/kubernetes/services" element={<KubernetesServices />} />

            {/* Resource Management Routes */}
            <Route path="/resources/templates" element={<ResourceTemplates />} />
            <Route path="/resources/inventory" element={<ResourceInventory />} />
            <Route path="/cost-management" element={<CostManagement />} />
            <Route path="/monitoring" element={<Monitoring />} />
            <Route path="/ai-assistant" element={<AIAssistant />} />

            {/* Security Routes - admin only */}
            <Route
              path="/iam/users"
              element={
                <ProtectedRoute roles={['admin']}>
                  <IAMUsers />
                </ProtectedRoute>
              }
            />
            <Route
              path="/iam/roles"
              element={
                <ProtectedRoute roles={['admin']}>
                  <IAMRoles />
                </ProtectedRoute>
              }
            />
            <Route
              path="/iam/policies"
              element={
                <ProtectedRoute roles={['admin']}>
                  <IAMPolicies />
                </ProtectedRoute>
              }
            />
            <Route
              path="/security/compliance"
              element={
                <ProtectedRoute roles={['admin']}>
                  <SecurityCompliance />
                </ProtectedRoute>
              }
            />
            <Route
              path="/security/audit-logs"
              element={
                <ProtectedRoute roles={['admin']}>
                  <SecurityAuditLogs />
                </ProtectedRoute>
              }
            />

            {/* User Routes */}
            <Route path="/profile" element={<Profile />} />
          </Route>
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
