import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

const LoginPage = lazy(() => import("@/features/auth/pages/LoginPage"));
const UnauthorizedPage = lazy(
  () => import("@/app/router/UnauthorizedPage"),
);
const DashboardPage = lazy(
  () => import("@/features/dashboard/pages/DashboardPage"),
);
const OrdersPage = lazy(() => import("@/features/orders/pages/OrdersPage"));
const OrdersPreviewPage = lazy(
  () => import("@/features/orders-preview/pages/OrdersPreviewPage"),
);
const OptimizationPage = lazy(
  () => import("@/features/optimization/pages/OptimizationPage"),
);
const DispatchPage = lazy(
  () => import("@/features/dispatch/pages/DispatchPage"),
);
const TrackingPage = lazy(
  () => import("@/features/tracking/pages/TrackingPage"),
);
const ExceptionsPage = lazy(
  () => import("@/features/exceptions/pages/ExceptionsPage"),
);
const SlaPage = lazy(() => import("@/features/sla/pages/SlaPage"));
const ForecastPage = lazy(
  () => import("@/features/forecast/pages/ForecastPage"),
);
const FleetPage = lazy(() => import("@/features/fleet/pages/FleetPage"));
const CustomersPage = lazy(
  () => import("@/features/customers/pages/CustomersPage"),
);
const AnalyticsPage = lazy(
  () => import("@/features/analytics/pages/AnalyticsPage"),
);
const AuditPage = lazy(() => import("@/features/audit/pages/AuditPage"));
const IntegrationsPage = lazy(
  () => import("@/features/integrations/pages/IntegrationsPage"),
);
const AlertsPage = lazy(() => import("@/features/alerts/pages/AlertsPage"));
const BillingPage = lazy(
  () => import("@/features/billing/pages/BillingPage"),
);
const UiPreviewPage = lazy(
  () => import("@/features/ui-preview/pages/UiPreviewPage"),
);
const NotFoundPage = lazy(
  () => import("@/app/router/NotFoundPage"),
);
const OnboardingPage = lazy(
  () => import("@/features/onboarding/pages/OnboardingPage"),
)
const AuthLayout = lazy( ()=> import("@/layouts/auth/AuthLayout"))
const AppLayout = lazy(()=> import("@/layouts/app/AppLayout"))
const ProtectedRoute = lazy(() => import("@/app/router/ProtectedRoute"))
const OtpVerificationPage =lazy(()=> import("@/features/auth/pages/OtpPage"))
const VerifyEmailPage = lazy(()=> import ( "@/features/auth/pages/VerifyEmailPage"))
const SelectHubPage = lazy(()=> import ( "@/features/auth/pages/SelectHub"))
const PasswordUpdate = lazy(()=> import ( "@/features/auth/pages/PasswordUpdate"))
const ResetPassword = lazy(()=> import ( "@/features/auth/pages/ResetPassword"))
const SetNewPassword = lazy(()=> import ( "@/features/auth/pages/SetNewPassword"))

export default function AppRouter() {
  return (
    <Suspense fallback={<div className="page" role="status">Loading...</div>}>
      <Routes>
        <Route path="/" element={<Navigate to="/app/dashboard" replace />} />
        <Route path="/auth" element={<AuthLayout />}>
          <Route index element={<Navigate to="login" replace />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="verifyotp" element={<OtpVerificationPage />} />
          <Route path="verify-email" element={<VerifyEmailPage />}/>
          <Route path="selecthub" element={<SelectHubPage />} />
          <Route path="passwordupdate" element={<PasswordUpdate />} />
          <Route path="reset-password" element={<SetNewPassword />} />
          <Route path= "forgot-password" element={<ResetPassword/>}/>
        {/* <Route element={<ProtectedRoute />}> */}
          <Route path="onboarding" element={<OnboardingPage />} />
          <Route path="onboarding/fleet" element={<OnboardingPage />} />
          <Route path="onboarding/territories" element={<OnboardingPage />} />
          <Route path="onboarding/integrations" element={<OnboardingPage />} />
         <Route path="onboarding/rbac" element={<OnboardingPage />} />

        </Route>


        <Route element={<ProtectedRoute />}>
          <Route path="/app" element={<AppLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="optimization" element={<OptimizationPage />} />
            <Route path="dispatch" element={<DispatchPage />} />
            <Route path="tracking" element={<TrackingPage />} />
            <Route path="exceptions" element={<ExceptionsPage />} />
            <Route path="sla" element={<SlaPage />} />
            <Route path="forecast" element={<ForecastPage />} />
            <Route path="fleet" element={<FleetPage />} />
            <Route path="customers" element={<CustomersPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="audit" element={<AuditPage />} />
            <Route path="integrations" element={<IntegrationsPage />} />
            <Route path="alerts" element={<AlertsPage />} />
            <Route path="billing" element={<BillingPage />} />
          </Route>
        </Route>
        <Route path="/orders-preview" element={<OrdersPreviewPage />} />
        <Route path="/ui-preview" element={<UiPreviewPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
