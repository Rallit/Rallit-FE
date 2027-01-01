import { Outlet, useMatch, useNavigate, useSearchParams } from "react-router";
import { BottomCTA } from "@/components/BottomCTA";
import { BottomNav } from "@/components/BottomNav";
import { FAB } from "@/components/FAB";
import { Header } from "@/components/Header";
import { LNB } from "@/components/LNB";
import { HOST_MATCH_NEW_PATH } from "@/features/host-match/form";
import { useIsPageScrolled } from "@/hooks/useIsPageScrolled";
import { PageLayout } from "./PageLayout";

const playerTabs = [
  { value: "social", label: "소셜" },
  { value: "ranking", label: "랭킹" },
];

export function MainTabsLayout() {
  const navigate = useNavigate();
  const scrolled = useIsPageScrolled();
  const [searchParams, setSearchParams] = useSearchParams();
  const playerTab =
    searchParams.get("tab") === "ranking" ? "ranking" : "social";
  const isHome = Boolean(useMatch({ path: "/", end: true }));
  const isPlayers = Boolean(useMatch({ path: "/players", end: true }));
  const isSchedule = Boolean(useMatch({ path: "/schedule", end: true }));
  const isMy = Boolean(useMatch({ path: "/my", end: true }));

  return (
    <PageLayout
      background="weak"
      header={
        isHome ? (
          <Header
            variant="logo"
            onNotifications={() => void navigate("/notifications")}
          />
        ) : isPlayers ? (
          <>
            <h1 className="sr-only">플레이어</h1>
            <LNB
              label="플레이어 메뉴"
              idPrefix="players"
              size="L"
              items={playerTabs}
              value={playerTab}
              onChange={(tab) =>
                // 탭을 오가도 뒤로 가기 기록이 쌓이지 않게 합니다.
                setSearchParams(tab === "ranking" ? { tab } : {}, {
                  replace: true,
                })
              }
            />
          </>
        ) : isSchedule ? (
          <Header variant="main" title="매치 현황" />
        ) : isMy ? (
          <Header
            variant="main"
            title="마이"
            onSettings={() => void navigate("/my/settings")}
          />
        ) : undefined
      }
      footer={
        <div className="relative">
          {isHome && (
            <FAB
              label="매치 열기"
              collapsed={scrolled}
              onClick={() => void navigate(HOST_MATCH_NEW_PATH)}
              className="absolute right-4 bottom-[calc(100%+16px)]"
            />
          )}
          {isPlayers && playerTab === "ranking" && (
            <div className="absolute inset-x-0 bottom-full py-(--spacing-padding-large)">
              {/* 이동할 화면(#197)이 만들어지면 연결합니다. */}
              <BottomCTA
                primaryAction={{
                  children: "랭킹 매치 상대 찾기",
                  disabled: true,
                }}
              />
            </div>
          )}
          <BottomNav />
        </div>
      }
    >
      <Outlet />
    </PageLayout>
  );
}
