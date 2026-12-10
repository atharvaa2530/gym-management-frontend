import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import MainLayout from './layouts/MainLayout';
import { ROUTES } from './utils/routes';

const HomePage = lazy(() => import('./pages/HomePage'));
const ProgramsPage = lazy(() => import('./pages/ProgramsPage'));
const TrainersPage = lazy(() => import('./pages/TrainersPage'));
const TrainerDetailPage = lazy(() => import('./pages/TrainerDetailPage'));
const MembershipPage = lazy(() => import('./pages/MembershipPage'));
const SchedulePage = lazy(() => import('./pages/SchedulePage'));
const EventsPage = lazy(() => import('./pages/EventsPage'));
const EventDetailPage = lazy(() => import('./pages/EventDetailPage'));
const FacilitiesPage = lazy(() => import('./pages/FacilitiesPage'));
const JoinPage = lazy(() => import('./pages/JoinPage'));
const FindMyPathPage = lazy(() => import('./pages/FindMyPathPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const PaymentPage = lazy(() => import('./pages/PaymentPage'));
const MemberDashboardPage = lazy(() => import('./pages/MemberDashboardPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function RouteLoader() {
  return (
    <div className="flex min-h-[55vh] items-center justify-center px-4">
      <div className="flex items-center gap-3 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent)]">
        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[var(--accent)] route-line-glow" />
        <span>Loading Forge House...</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Suspense fallback={<RouteLoader />}>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path={ROUTES.HOME} element={<HomePage />} />
              <Route path={ROUTES.PROGRAMS} element={<ProgramsPage />} />
              <Route path={ROUTES.TRAINERS} element={<TrainersPage />} />
              <Route path={ROUTES.TRAINER_DETAIL} element={<TrainerDetailPage />} />
              <Route path={ROUTES.MEMBERSHIP} element={<MembershipPage />} />
              <Route path={ROUTES.SCHEDULE} element={<SchedulePage />} />
              <Route path={ROUTES.EVENTS} element={<EventsPage />} />
              <Route path={ROUTES.EVENT_DETAIL} element={<EventDetailPage />} />
              <Route path={ROUTES.FACILITIES} element={<FacilitiesPage />} />
              <Route path={ROUTES.JOIN} element={<JoinPage />} />
              <Route path={ROUTES.FIND_MY_PATH} element={<FindMyPathPage />} />
              <Route path={ROUTES.AUTH} element={<AuthPage />} />
              <Route path={ROUTES.PAYMENTS} element={<PaymentPage />} />
              <Route path={ROUTES.MEMBER_DASHBOARD} element={<MemberDashboardPage />} />
              <Route path={ROUTES.ADMIN_DASHBOARD} element={<AdminDashboardPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
