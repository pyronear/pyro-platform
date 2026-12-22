import '@fontsource/open-sans/300.css';
import '@fontsource/open-sans/400.css';
import '@fontsource/open-sans/500.css';
import '@fontsource/open-sans/700.css';
import '@fontsource/open-sans-condensed/700.css';
import './i18n';
import 'leaflet/dist/leaflet.css';

import { Stack } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';

import { AlertPage } from '@/pages/AlertPage';
import { AlertsPage } from '@/pages/AlertsPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { ErrorPage } from '@/pages/ErrorPage';
import { HistoryPage } from '@/pages/HistoryPage';
import LivestreamingPage from '@/pages/LivestreamingPage.tsx';
import { LoginPage } from '@/pages/LoginPage';

import { AlertSoundMonitor } from './components/Alerts/AlertsSound/AlertSoundMonitor';
import ProtectedRoute from './components/Login/ProtectedRoute';
import { Topbar } from './components/Topbar/Topbar';
import { AuthProvider } from './context/AuthProvider';
import { DateLocalizationProvider } from './context/DateLocalizationProvider';
import { MaskSuggestionProvider } from './context/MaskSuggestionProvider';
import { PreferencesProvider } from './context/PreferencesProvider';

export const DEFAULT_ROUTE = '/alerts';
const queryClient = new QueryClient();

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <PreferencesProvider>
          <AlertSoundMonitor />
          <DateLocalizationProvider>
            <MaskSuggestionProvider>
              <BrowserRouter>
                <Stack height={'100vh'}>
                  <Topbar />
                  <Stack overflow={'hidden'} flexGrow={1}>
                    <Routes>
                      <Route errorElement={<ErrorPage />}>
                        <Route
                          index
                          element={<Navigate to={DEFAULT_ROUTE} />}
                        />
                        <Route path="/login" element={<LoginPage />} />
                        {/* Routes under this cannot be accessed without being logged in */}
                        <Route element={<ProtectedRoute />}>
                          <Route path="/alerts" element={<AlertsPage />} />
                          <Route
                            path="/alerts/livestreaming/:cameraName/alert/:alertId"
                            element={<LivestreamingPage />}
                          />
                          <Route
                            path="/alert/:alertId"
                            element={<AlertPage />}
                          />
                          <Route
                            path="/dashboard"
                            element={<DashboardPage />}
                          />
                          <Route
                            path="/dashboard/livestreaming/:cameraName"
                            element={<LivestreamingPage />}
                          />
                          <Route path="/history" element={<HistoryPage />} />
                        </Route>
                        <Route path="*" element={<ErrorPage is404 />} />
                      </Route>
                    </Routes>
                  </Stack>
                </Stack>
              </BrowserRouter>
            </MaskSuggestionProvider>
          </DateLocalizationProvider>
        </PreferencesProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
