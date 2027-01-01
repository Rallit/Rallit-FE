import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import logoWhite from "../../assets/images/rallit-logo-white.svg";
import { mockStartLogin } from "@/apis/auth.mock";
import type { AuthUser } from "@/apis/auth.types";
import { SocialLoginButton } from "@/components/auth/SocialLoginButton";
import { Dialog } from "@/components/Dialog";
import { authMode } from "@/platform/authConfig.web";
import {
  startSocialLogin,
  type SocialProvider,
} from "@/platform/authNavigation.web";
import { useAuthContext } from "@/hooks/useAuthContext";
import { completePendingLogout } from "@/services/authSession";

type LoginFailureReason = "account_exists" | "email_required" | "login_failed";

const loginFailureCopy: Record<
  LoginFailureReason,
  { title: string; description: string }
> = {
  login_failed: {
    title: "문제가 발생했어요.",
    description: "일시적인 오류가 발생했어요.\n다시 시도해주세요.",
  },
  account_exists: {
    title: "이미 가입된 이메일이에요.",
    description: "해당 이메일은 다른 소셜 계정으로 가입되어 있어요.",
  },
  email_required: {
    title: "이메일 정보 제공이 필요해요.",
    description: "원활한 로그인을 위해 이메일 정보 제공에 동의해 주세요.",
  },
};

function readLoginFailure(state: unknown): LoginFailureReason | null {
  const error = (state as { loginError?: unknown } | null)?.loginError;
  if (typeof error !== "string") return null;
  return error === "account_exists" || error === "email_required"
    ? error
    : "login_failed";
}
type LoginPageProps = {
  onLoginSuccess: (user: AuthUser) => void;
};

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const { isLoggingOut, logoutError } = useAuthContext();
  const [loadingProvider, setLoadingProvider] = useState<SocialProvider | null>(
    null,
  );
  const location = useLocation();
  const navigate = useNavigate();
  const [loginFailure, setLoginFailure] = useState(() =>
    readLoginFailure(location.state),
  );
  const isLoading = loadingProvider !== null || isLoggingOut;

  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setLoadingProvider(null);
      }
    };

    window.addEventListener("pageshow", handlePageShow);

    return () => {
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, []);

  const handleLogin = async (provider: SocialProvider) => {
    if (isLoading) return;

    setLoadingProvider(provider);
    setLoginFailure(null);

    try {
      if (authMode === "api") {
        await completePendingLogout();
        startSocialLogin(provider);
        return;
      }
      const user = await mockStartLogin("new-user");
      onLoginSuccess(user);
      setLoadingProvider(null);
    } catch {
      setLoginFailure("login_failed");
      setLoadingProvider(null);
    }
  };

  const closeLoginFailedDialog = () => {
    setLoginFailure(null);
    void navigate("/login", { replace: true, state: null });
  };

  const failureCopy = loginFailureCopy[loginFailure ?? "login_failed"];

  return (
    <main className="login-page box-border mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-(--common-black) pt-[env(safe-area-inset-top,0px)] pr-[env(safe-area-inset-right,0px)] pb-[calc(max(env(safe-area-inset-bottom,0px),34px)+18px)] pl-[env(safe-area-inset-left,0px)]">
      {/* iOS 홈 화면 앱은 화면 맨 위에 고정된 요소의 색으로 상태 표시줄을 칠한다. */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 mx-auto h-3 max-w-[480px] bg-(--common-black)"
      />
      <p role="status" className="sr-only">
        {loadingProvider
          ? "로그인 처리 중…"
          : isLoggingOut
            ? "로그아웃 처리 중…"
            : ""}
      </p>
      <h1 className="m-0 flex justify-center pt-[81px]">
        <img src={logoWhite} alt="Rallit" className="block" />
      </h1>
      <p className="typography-headline-bold m-0 mt-[36px] text-center text-(color:--fg-neutral-inverse)">
        나에게 핏한 테니스 매치, 랠릿
      </p>
      <div className="mt-auto grid gap-(--spacing-gap-small) px-(--spacing-padding-large)">
        {isLoggingOut && (
          <p className="typography-label-r-medium m-0 text-center text-(color:--fg-neutral-inverse)">
            로그아웃 처리 중…
          </p>
        )}
        {logoutError && (
          <p
            role="alert"
            className="typography-label-r-medium m-0 text-center text-(color:--fg-neutral-inverse)"
          >
            {logoutError}
          </p>
        )}
        <SocialLoginButton
          provider="kakao"
          loading={loadingProvider === "kakao"}
          disabled={isLoading}
          onClick={() => handleLogin("kakao")}
        />
        <SocialLoginButton
          provider="google"
          loading={loadingProvider === "google"}
          disabled={isLoading}
          onClick={() => handleLogin("google")}
        />
      </div>
      <Dialog
        variant="alert"
        open={loginFailure !== null}
        title={failureCopy.title}
        description={failureCopy.description}
        confirmLabel="확인"
        onConfirm={closeLoginFailedDialog}
      />
    </main>
  );
}
