import { Navigate, Outlet, Route, Routes, useNavigate } from "react-router";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { ServiceIntro } from "@/components/intro/ServiceIntro";
import { PageLayout } from "@/components/layout/PageLayout";
import { MainTabsLayout } from "@/components/layout/MainTabsLayout";
import { ReceivedProposalsLayout } from "@/components/layout/ReceivedProposalsLayout";
import { useAuthContext } from "@/hooks/useAuthContext";
import AccountPage from "@/pages/AccountPage";
import ApplicationDetailPage from "@/pages/ApplicationDetailPage";
import AuthCompletePage from "@/pages/AuthCompletePage";
import EndedMatchesPage from "@/pages/EndedMatchesPage";
import FavoritePlayersPage from "@/pages/FavoritePlayersPage";
import HomePage from "@/pages/HomePage";
import MatchResultPage from "@/pages/MatchResultPage";
import MatchSchedulePage from "@/pages/MatchSchedulePage";
import MyPage from "@/pages/MyPage";
import LoginPage from "@/pages/LoginPage";
import OnboardingPage from "@/pages/OnboardingPage";
import PastMatchesPage from "@/pages/PastMatchesPage";
import PaymentPage from "@/pages/PaymentPage";
import MatchDetailPage from "@/pages/MatchDetailPage";
import NotificationsPage from "@/pages/NotificationsPage";
import PendingApplicationsPage from "@/pages/PendingApplicationsPage";
import PlayerSearchPage from "@/pages/PlayerSearchPage";
import PlayersPage from "@/pages/PlayersPage";
import ReceivedProposalPage from "@/pages/ReceivedProposalPage";
import ReceivedProposalsPage from "@/pages/ReceivedProposalsPage";
import SentProposalsPage from "@/pages/SentProposalsPage";
import SettingsPage from "@/pages/SettingsPage";
import {
  HOST_MATCH_COMPLETE_PATH,
  HOST_MATCH_NEW_PATH,
  HOST_MATCH_MANAGE_PATH,
} from "@/features/host-match/form";
import { ENDED_MATCHES_PATH } from "@/features/home/endedMatches";
import {
  MATCH_RESULT_ENABLED,
  MATCH_RESULT_PATH,
} from "@/features/match-result/result";
import {
  APPLICATION_DETAIL_PATH,
  PAYMENT_PATH,
} from "@/features/match-schedule/applicationDetail";
import { SCHEDULE_PENDING_PATH } from "@/features/match-schedule/schedule";
import { PAST_MATCHES_PATH } from "@/features/my/pastMatches";
import { FAVORITE_PLAYERS_PATH } from "@/features/players/favorites";
import { RECEIVED_PROPOSALS_PATH } from "@/features/players/proposal";
import HostMatchCompletePage from "@/pages/HostMatchCompletePage";
import HostMatchNewPage from "@/pages/HostMatchNewPage";
import HostMatchManagePage from "@/pages/HostMatchManagePage";

function AuthStatusGate() {
  const { authState, retry } = useAuthContext();

  if (authState.status === "checking") {
    return (
      <PageLayout>
        <p role="status">로그인 상태를 확인하고 있습니다…</p>
      </PageLayout>
    );
  }

  if (authState.status === "error") {
    return (
      <PageLayout>
        <section>
          <p role="alert">{authState.message}</p>
          <button type="button" onClick={retry}>
            다시 시도
          </button>
        </section>
      </PageLayout>
    );
  }

  return <Outlet />;
}

function OnboardingIntroRoute() {
  const { authState } = useAuthContext();
  const navigate = useNavigate();

  return (
    <ServiceIntro
      displayName={
        authState.status === "authenticated"
          ? (authState.user.socialDisplayName ?? null)
          : null
      }
      onStart={() => void navigate("/onboarding")}
    />
  );
}

export default function App() {
  const { authState, completeLogin } = useAuthContext();
  const loginDestination =
    authState.status === "authenticated" && authState.user.onboardingCompleted
      ? "/"
      : "/onboarding/intro";

  return (
    <Routes>
      <Route
        path="/auth/callback"
        element={
          <PageLayout>
            <AuthCompletePage />
          </PageLayout>
        }
      />

      <Route
        path="/login"
        element={
          authState.status === "authenticated" ? (
            <Navigate to={loginDestination} replace />
          ) : authState.status === "checking" ? (
            <PageLayout>
              <p role="status">로그인 상태를 확인하고 있습니다…</p>
            </PageLayout>
          ) : (
            <LoginPage onLoginSuccess={completeLogin} />
          )
        }
      />

      <Route element={<AuthStatusGate />}>
        <Route element={<ProtectedRoute onboarding="pending" />}>
          <Route path="/onboarding/intro" element={<OnboardingIntroRoute />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/onboarding" element={<OnboardingPage />} />
        </Route>

        <Route element={<ProtectedRoute onboarding="completed" />}>
          <Route element={<MainTabsLayout />}>
            <Route
              index
              element={authState.status === "authenticated" && <HomePage />}
            />
            <Route path="players" element={<PlayersPage />} />
            <Route path="schedule" element={<MatchSchedulePage />} />
            <Route
              path="my"
              element={
                authState.status === "authenticated" && (
                  <MyPage userId={authState.user.id} />
                )
              }
            />
          </Route>
          <Route path="/my/settings" element={<SettingsPage />} />
          <Route path={PAST_MATCHES_PATH} element={<PastMatchesPage />} />
          <Route path="/my/settings/account" element={<AccountPage />} />
          <Route path="/players/search" element={<PlayerSearchPage />} />
          <Route
            path={FAVORITE_PLAYERS_PATH}
            element={<FavoritePlayersPage />}
          />
          <Route
            path={RECEIVED_PROPOSALS_PATH}
            element={<ReceivedProposalsLayout />}
          >
            <Route index element={<ReceivedProposalsPage />} />
            <Route path=":proposalId" element={<ReceivedProposalPage />} />
          </Route>
          <Route
            path="/players/proposals/sent"
            element={<SentProposalsPage />}
          />
          <Route path="/matches/:matchId" element={<MatchDetailPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path={ENDED_MATCHES_PATH} element={<EndedMatchesPage />} />
          {MATCH_RESULT_ENABLED && (
            <Route path={MATCH_RESULT_PATH} element={<MatchResultPage />} />
          )}
          <Route
            path={SCHEDULE_PENDING_PATH}
            element={<PendingApplicationsPage />}
          />
          <Route
            path={APPLICATION_DETAIL_PATH}
            element={<ApplicationDetailPage />}
          />
          <Route path={PAYMENT_PATH} element={<PaymentPage />} />
          <Route path={HOST_MATCH_NEW_PATH} element={<HostMatchNewPage />} />
          <Route
            path={HOST_MATCH_COMPLETE_PATH}
            element={<HostMatchCompletePage />}
          />
          <Route
            path={HOST_MATCH_MANAGE_PATH}
            element={<HostMatchManagePage />}
          />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
