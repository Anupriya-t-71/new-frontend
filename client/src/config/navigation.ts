import { type ComponentType } from "react";
import {
  MdOutlineDashboard,
  MdOutlineAssessment,
  MdOutlineTune,
} from "react-icons/md";
import {
  FiBox,
  FiCpu,
  FiBarChart2,
  FiRadio,
  FiAlertCircle,
  FiTrendingUp,
  FiTruck,
  FiUsers,
  FiFileText,
} from "react-icons/fi";
import { TbBrandGoogleAnalytics } from "react-icons/tb";
import { GrIntegration } from "react-icons/gr";
import { HiOutlineDocument } from "react-icons/hi";

export interface NavBadge {
  text: string;
  type: "blue" | "live" | "pink" | "cyan";
}

export interface SidebarItem {
  id: string;
  name: string;
  path: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  badge?: NavBadge;
}

export interface SidebarSection {
  title: string;
  items: SidebarItem[];
}

export const sidebarSectionsData: SidebarSection[] = [
  {
    title: "OPERATIONS",
    items: [
      {
        id: "operations-dashboard",
        name: "Operations Dashboard",
        path: "/app/dashboard",
        icon: MdOutlineDashboard,
      },
      {
        id: "orders-staging",
        name: "Orders & Staging",
        path: "/app/orders",
        icon: FiBox,
        badge: { text: "0", type: "blue" },
      },
      {
        id: "route-optimization",
        name: "Route Optimization",
        path: "/app/optimization",
        icon: FiCpu,
      },
      {
        id: "dispatch-board",
        name: "Dispatch Board",
        path: "/app/dispatch",
        icon: FiBarChart2,
      },
      {
        id: "live-tracking",
        name: "Live Fleet Tracking",
        path: "/app/tracking",
        icon: FiRadio,
        badge: { text: "LIVE", type: "live" },
      },
    ],
  },
  {
    title: "DECISION SUPPORT",
    items: [
      {
        id: "exceptions",
        name: "Exceptions & Recovery",
        path: "/app/exceptions",
        icon: FiAlertCircle,
        badge: { text: "0", type: "pink" },
      },
      {
        id: "sla-monitoring",
        name: "SLA Monitoring",
        path: "/app/sla",
        icon: MdOutlineAssessment,
        badge: { text: "0%", type: "blue" },
      },
      {
        id: "demand-forecast",
        name: "Demand Forecast",
        path: "/app/forecast",
        icon: FiTrendingUp,
      },
    ],
  },
  {
    title: "ASSETS",
    items: [
      {
        id: "fleet-mgmt",
        name: "Fleet Management",
        path: "/app/fleet",
        icon: FiTruck,
      },
      {
        id: "customers-geofences",
        name: "Customers & Geofences",
        path: "/app/customers",
        icon: FiUsers,
      },
    ],
  },
  {
    title: "GOVERNANCE",
    items: [
      {
        id: "analytics-reports",
        name: "Analytics & Pilot Report",
        path: "/app/analytics",
        icon: TbBrandGoogleAnalytics,
      },
      {
        id: "audit-compliance",
        name: "Audit & Compliance",
        path: "/app/audit",
        icon: FiFileText,
      },
      {
        id: "integrations-webhooks",
        name: "Integrations & Webhooks",
        path: "/app/integrations",
        icon: GrIntegration,
      },
      {
        id: "alert-rules",
        name: "Alert Rules",
        path: "/app/alerts",
        icon: MdOutlineTune,
      },
      {
        id: "Billing-Subscription",
        name: "Billing & Subscription",
        path: "/app/billing",
        icon: HiOutlineDocument,
      },
    ],
  },
];