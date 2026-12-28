import { Outlet, useMatch, useNavigate } from "react-router";
import { BottomNav } from "@/components/BottomNav";
import { FAB } from "@/components/FAB";
import { Header } from "@/components/Header";
import { LNB } from "@/components/LNB";
import { HOST_MATCH_NEW_PATH } from "@/features/host-match/form";
import { useIsPageScrolled } from "@/hooks/useIsPageScrolled";
import { PageLayout } from "./PageLayout";

// 랭킹(PLY-05) 화면이 생기면 disabled를 빼고 탭 이동을 연결합니다.
const playerTabs = [
  { value: "social", label: "소셜" },
  { value: "ranking", label: "랭킹", disabled: true },
];

export function MainTabsLayout() {
  const navigate = useNavigate();
  const scrolled = useIsPageScrolled();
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
              value="social"
              onChange={() => {}}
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
          <BottomNav />
        </div>
      }
    >
      <Outlet />
    </PageLayout>
  );
}

export function MainTabPlaceholder({ title }: { title: string }) {
  return (
    <h1 className="typography-heading-bold m-0 pt-4 text-(color:--fg-neutral-default)">
      {title}
    </h1>
  );
}
