import { Link, Navigate, useSearchParams } from "react-router";
import { useAuthContext } from "@/hooks/useAuthContext";

export default function AuthCompletePage() {
  const [params] = useSearchParams();
  const { authState, retry } = useAuthContext();
  if (params.has("error")) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ loginError: params.get("error") }}
      />
    );
  }
  if (authState.status === "checking") {
    return <p role="status">로그인을 완료하고 있습니다…</p>;
  }

  if (authState.status === "error") {
    return (
      <section>
        <p role="alert">{authState.message}</p>
        <button type="button" onClick={retry}>
          다시 시도
        </button>
        <Link to="/login" replace>
          로그인으로 돌아가기
        </Link>
      </section>
    );
  }

  if (authState.status === "unauthenticated") {
    return (
      <section>
        <p role="alert">
          로그인 정보를 확인할 수 없습니다. 다시 로그인해주세요.
        </p>
        <Link to="/login" replace>
          로그인으로 돌아가기
        </Link>
      </section>
    );
  }

  return (
    <Navigate
      to={authState.user.onboardingCompleted ? "/" : "/onboarding/intro"}
      replace
    />
  );
}
