import { Routes, Route } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import DashboardShell from "../layouts/DashboardShell";

import Landing from "../pages/Landing";
import Dashboard from "../components/dashboard/Dashboard";
import About from "../pages/About";
import Features from "../pages/Features";
import Pricing from "../pages/Pricing";
import Documentation from "../pages/Documentation";
import Login from "../pages/Login";
import Register from "../pages/Register";
import NotFound from "../pages/NotFound";

import NewProject from "../components/dashboard/NewProject";
import AgentCommandCenter from "../components/dashboard/AgentCommandCenter";
import ProjectOverview from "../components/dashboard/ProjectOverview";
import DashboardSettings from "../components/dashboard/DashboardSettings";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* Landing */}
        <Route path="/" element={<Landing />} />

        {/* Main Pages */}
        <Route path="/about" element={<About />} />
        <Route path="/features" element={<Features />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/documentation" element={<Documentation />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        {/* Dashboard */}
        <Route path="/dashboard" element={<DashboardShell />}>
          <Route index element={<Dashboard />} />
          <Route path="project" element={<ProjectOverview />} />
          <Route path="agents" element={<AgentCommandCenter />} />
          <Route path="settings" element={<DashboardSettings />} />
          <Route path="new" element={<NewProject />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}