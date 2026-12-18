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
  const [loginFailed, setLoginFailed] = useState(
    () =>
      (location.state as { loginFailed?: boolean } | null)?.loginFailed ===
      true,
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
    setLoginFailed(false);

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
      setLoginFailed(true);
      setLoadingProvider(null);
    }
  };

  const closeLoginFailedDialog = () => {
    setLoginFailed(false);
    void navigate("/login", { replace: true, state: null });
  };

  return (
    <main className="box-border mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-(--common-black) pt-[env(safe-area-inset-top,0px)] pr-[env(safe-area-inset-right,0px)] pb-[calc(max(env(safe-area-inset-bottom,0px),34px)+18px)] pl-[env(safe-area-inset-left,0px)]">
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
        open={loginFailed}
        title="문제가 발생했어요."
        description="다시 시도해주세요."
        confirmLabel="확인"
        onConfirm={closeLoginFailedDialog}
      />
    </main>
  );
}
