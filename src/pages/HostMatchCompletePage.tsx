import { Navigate, useLocation, useNavigate } from "react-router";
import closeIcon from "../../assets/icons/sheet-close.svg";
import { IconButton } from "@/components/IconButton";
import { SummaryBox } from "@/components/SummaryBox";
import { PageLayout } from "@/components/layout/PageLayout";
import type { HostMatchCompleteSummary } from "@/features/host-match/form";

function isCompleteSummary(value: unknown): value is HostMatchCompleteSummary {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;

  return (
    "matchId" in value &&
    typeof value.matchId === "number" &&
    Number.isSafeInteger(value.matchId) &&
    value.matchId > 0 &&
    "date" in value &&
    "time" in value &&
    "region" in value &&
    "matchType" in value &&
    [value.date, value.time, value.region, value.matchType].every(
      (field) => typeof field === "string" && field.trim() !== "",
    )
  );
}

export default function HostMatchCompletePage() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!isCompleteSummary(state)) return <Navigate to="/" replace />;

  return (
    <PageLayout
      header={
        <header className="flex h-14 items-center px-(--spacing-padding-large)">
          <IconButton
            icon={closeIcon}
            aria-label="닫기"
            className="-ml-2.5"
            onClick={() => void navigate("/", { replace: true })}
          />
        </header>
      }
    >
      <div className="flex flex-col items-center pt-[54px]">
        <div
          aria-hidden="true"
          className="size-[140px] bg-(--bg-neutral-weak)"
        />
        <div className="mt-(--spacing-gap-large) flex w-full max-w-[162px] flex-col gap-(--spacing-gap-small) text-center">
          <h1 className="typography-title-bold m-0 text-(color:--fg-neutral-strong)">
            매치 등록됨
          </h1>
          <p className="typography-body-regular m-0 break-keep text-(color:--fg-neutral-default)">
            매치 현황에서 관리할 수 있어요
          </p>
        </div>
        <div className="mt-(--spacing-gap-extra-large) w-full">
          <SummaryBox
            date={state.date}
            time={state.time}
            region={state.region}
            matchType={state.matchType}
          />
        </div>
      </div>
    </PageLayout>
  );
}
