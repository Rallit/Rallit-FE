import { useNavigate, useSearchParams } from "react-router";
import forwardIcon from "../../assets/icons/forward.svg";
import proposalReceivedIcon from "../../assets/icons/proposal-received.svg";
import proposalSentIcon from "../../assets/icons/proposal-sent.svg";
import profilePlaceholder from "../../assets/images/host-applicant-placeholder.png";
import { Profile } from "@/components/Profile";
import { RankingTab } from "@/components/ranking/RankingTab";
import { useProposalCounts } from "@/hooks/useProposalCounts";

const proposalCards = [
  { key: "received", label: "받은 제안", icon: proposalReceivedIcon },
  { key: "sent", label: "보낸 제안", icon: proposalSentIcon },
] as const;

function SocialTab() {
  const navigate = useNavigate();
  const counts = useProposalCounts();
  return (
    <div
      id="players-panel"
      role="tabpanel"
      aria-labelledby="players-tab-social"
      className="grid gap-(--spacing-gap-large) pt-3 pb-12"
    >
      <button
        type="button"
        onClick={() => void navigate("/players/search")}
        className="relative box-border flex h-[195px] w-full cursor-pointer appearance-none flex-col items-start gap-(--spacing-gap-micro) overflow-hidden rounded-(--radius-medium) border-0 bg-[linear-gradient(var(--bg-primary-default),var(--bg-neutral-default))] p-(--spacing-padding-large) text-start"
      >
        <span className="typography-heading-bold text-(color:--fg-neutral-default)">
          플레이어 찾기
        </span>
        <span className="typography-label-r-regular text-(color:--fg-neutral-secondary)">
          실력과 선호 조건을 바탕으로 추천해요
        </span>
        <Profile
          src={profilePlaceholder}
          size="S"
          className="absolute! top-[135px] right-5"
        />
        <Profile
          src={profilePlaceholder}
          size="L"
          className="absolute! top-[75px] right-[52px]"
        />
        <Profile
          src={profilePlaceholder}
          size="M"
          className="absolute! top-[115px] right-[111px]"
        />
      </button>

      <section className="grid gap-(--spacing-gap-small)">
        <h2 className="typography-headline-bold m-0 text-(color:--fg-neutral-default)">
          나의 제안
        </h2>
        <div className="grid grid-cols-2 gap-(--spacing-gap-small)">
          {proposalCards.map(({ key, label, icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => void navigate(`/players/proposals/${key}`)}
              className="box-border flex cursor-pointer appearance-none flex-col gap-(--spacing-gap-large) rounded-(--radius-medium) border-0 bg-(--bg-neutral-default) p-(--spacing-padding-large) text-start"
            >
              <span className="grid w-full gap-(--spacing-gap-small)">
                <span className="flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-(--radius-medium) bg-(--bg-neutral-weak)">
                    <img src={icon} alt="" className="block" />
                  </span>
                  <img src={forwardIcon} alt="" className="block" />
                </span>
                <span className="typography-label-r-bold text-(color:--fg-neutral-strong)">
                  {label}
                </span>
              </span>
              <span className="flex items-end gap-(--spacing-gap-micro)">
                <span className="typography-label-l-bold text-(color:--fg-neutral-strong)">
                  {counts[key] ?? "-"}
                </span>
                <span className="typography-caption-r-bold text-(color:--fg-neutral-tertiary)">
                  건
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function PlayersPage() {
  const [searchParams] = useSearchParams();
  return searchParams.get("tab") === "ranking" ? <RankingTab /> : <SocialTab />;
}
