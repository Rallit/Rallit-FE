import { Link, useNavigate } from "react-router";
import { Header } from "@/components/Header";
import { TextButton } from "@/components/TextButton";
import { PageLayout } from "@/components/layout/PageLayout";
import { useAuthContext } from "@/hooks/useAuthContext";
import accountIcon from "../../assets/icons/account.svg";
import chatIcon from "../../assets/icons/chat.svg";
import forwardIcon from "../../assets/icons/forward.svg";
import infoIcon from "../../assets/icons/info-24.svg";
import notificationIcon from "../../assets/icons/notification.svg";

// 연결할 화면이 정해지기 전까지는 누를 수 없는 항목으로 둡니다.
const menus = [
  {
    label: "내 계정",
    icon: accountIcon,
    hasDetail: true,
    to: "/my/settings/account",
  },
  { label: "알림 설정", icon: notificationIcon, hasDetail: true },
  { label: "문의하기", icon: chatIcon, hasDetail: false },
  { label: "이용안내", icon: infoIcon, hasDetail: true },
];

const rowStyle =
  "flex items-center justify-between py-(--spacing-padding-medium)";

export default function SettingsPage() {
  const navigate = useNavigate();
  const { logout } = useAuthContext();

  const goBack = () => {
    const historyIndex = (window.history.state as { idx?: number } | null)?.idx;
    if (historyIndex) void navigate(-1);
    else void navigate("/my");
  };

  return (
    <PageLayout
      header={<Header variant="subpage" title="설정" onBack={goBack} />}
    >
      <ul className="m-0 flex list-none flex-col gap-(--spacing-gap-small) p-0 pt-5">
        {menus.map(({ label, icon, hasDetail, to }) => {
          const content = (
            <>
              <span className="flex items-center gap-(--spacing-gap-medium)">
                <img
                  src={icon}
                  alt=""
                  width={24}
                  height={24}
                  className="block"
                />
                <span className="typography-body-regular text-(color:--fg-neutral-default)">
                  {label}
                </span>
              </span>
              {hasDetail && (
                <img
                  src={forwardIcon}
                  alt=""
                  width={20}
                  height={20}
                  className="block"
                />
              )}
            </>
          );

          return (
            <li key={label}>
              {to ? (
                <Link to={to} className={`no-underline ${rowStyle}`}>
                  {content}
                </Link>
              ) : (
                <div className={rowStyle}>{content}</div>
              )}
            </li>
          );
        })}
      </ul>
      <TextButton
        label="로그아웃"
        onClick={() => void logout()}
        className="mt-(--spacing-gap-small) text-(color:--fg-accent-default)!"
      />
    </PageLayout>
  );
}
