import { useNavigate } from "react-router";
import type { Account } from "@/apis/account";
import { Header } from "@/components/Header";
import { TextButton } from "@/components/TextButton";
import { MatchLoadError } from "@/components/home/MatchLoadError";
import { PageLayout } from "@/components/layout/PageLayout";
import { useAccount } from "@/hooks/useAccount";

const PROVIDER_LABELS: Record<Account["provider"], string> = {
  KAKAO: "카카오",
  GOOGLE: "구글",
};

function AccountInfo({ account }: { account: Account }) {
  const items = [
    { label: "로그인 방법", value: PROVIDER_LABELS[account.provider] },
    { label: "이메일", value: account.email },
    { label: "가입일", value: account.joinedOn.replaceAll("-", ".") },
  ];

  return (
    <div className="flex flex-col gap-(--spacing-gap-extra-large)">
      <dl className="m-0 flex flex-col gap-(--spacing-gap-large)">
        {items.map(({ label, value }) => (
          <div key={label} className="flex flex-col gap-(--spacing-gap-micro)">
            <dt className="typography-label-r-regular text-(color:--fg-neutral-tertiary)">
              {label}
            </dt>
            <dd className="typography-body-regular m-0 wrap-anywhere text-(color:--fg-neutral-secondary)">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      {/* 탈퇴 API가 나오면 탈퇴 화면으로 연결한다. */}
      <TextButton
        label="탈퇴하기"
        aria-disabled="true"
        className="cursor-default! self-end text-(color:--fg-accent-assistive)!"
      />
    </div>
  );
}

export default function AccountPage() {
  const navigate = useNavigate();
  const { state, retry } = useAccount();

  const goBack = () => {
    const historyIndex = (window.history.state as { idx?: number } | null)?.idx;
    if (historyIndex) void navigate(-1);
    else void navigate("/my/settings", { replace: true });
  };

  return (
    <PageLayout
      header={<Header variant="subpage" title="내 계정" onBack={goBack} />}
    >
      <div className="py-(--spacing-padding-extra-large)">
        {state.status === "loading" && (
          <div role="status">
            <span className="sr-only">내 계정을 불러오는 중이에요.</span>
            <div
              aria-hidden="true"
              className="match-card-skeleton h-[184px] rounded-(--radius-large) bg-(--bg-neutral-weak)"
            />
          </div>
        )}
        {state.status === "error" && (
          <MatchLoadError
            message="내 계정을 불러오지 못했어요."
            onRetry={retry}
          />
        )}
        {state.status === "success" && <AccountInfo account={state.account} />}
      </div>
    </PageLayout>
  );
}
