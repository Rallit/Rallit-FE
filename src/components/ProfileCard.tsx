import { ActionButton } from "./ActionButton";
import { Badge } from "./Badge";
import { Profile } from "./Profile";

type ProfileCardBaseProps = {
  name: string;
  imageSrc?: string | null;
  badge?: string;
  badgeVariant?: "blue" | "neutral";
  details: readonly { label: string; value: string }[];
  fullWidth?: boolean;
  onOpen?: () => void;
};

type ProfileCardProps = ProfileCardBaseProps &
  (
    | {
        actions?: {
          onReject: () => void;
          onAccept: () => void;
          disabled?: boolean;
          acceptDisabled?: boolean;
        };
        singleAction?: never;
      }
    | {
        actions?: never;
        singleAction?: {
          label?: string;
          onClick: () => void;
          disabled?: boolean;
        };
      }
  );

export function ProfileCard({
  name,
  imageSrc,
  badge,
  badgeVariant = "blue",
  details,
  fullWidth = false,
  actions,
  singleAction,
  onOpen,
}: ProfileCardProps) {
  const hasAction = Boolean(actions || singleAction);
  const profile = (
    <>
      <div className="flex items-start justify-between">
        <Profile src={imageSrc} size="S" />
        {badge && <Badge variant={badgeVariant}>{badge}</Badge>}
      </div>
      <p className="typography-label-r-medium m-0 line-clamp-2 wrap-anywhere break-keep text-(color:--fg-neutral-default)">
        {name}
      </p>
    </>
  );

  const detailList = (
    <dl className="m-0 grid">
      {details.map(({ label, value }) => (
        <div key={label} className="flex items-center justify-between">
          <dt className="typography-caption-r-medium text-(color:--fg-neutral-tertiary)">
            {label}
          </dt>
          <dd className="typography-label-r-medium m-0 text-(color:--fg-neutral-secondary)">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );

  return (
    <article
      className={`relative isolate box-border flex flex-col rounded-(--radius-medium) border border-solid border-(--border-neutral-weak) bg-(--bg-neutral-default) p-(--spacing-padding-large) ${fullWidth ? "w-full" : "w-[152px] shrink-0"} ${hasAction ? "h-[218px] justify-between" : "h-[174px] gap-(--spacing-gap-small)"}`}
    >
      {onOpen && (
        <button
          type="button"
          aria-label={`${name} 프로필 보기`}
          onClick={onOpen}
          className="absolute inset-0 z-1 cursor-pointer appearance-none rounded-(--radius-medium) border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--border-brand-focus)"
        />
      )}
      {hasAction ? (
        <>
          <div className="flex flex-col gap-(--spacing-gap-small)">
            {profile}
          </div>
          <div className="flex flex-col gap-(--spacing-gap-small)">
            {detailList}
            {actions ? (
              <div className="relative z-2 flex gap-(--spacing-gap-micro)">
                <ActionButton
                  variant="tertiary"
                  size="S"
                  disabled={actions.disabled}
                  onClick={actions.onReject}
                  aria-label={`${name} 신청 거절`}
                  className="flex-1"
                >
                  거절
                </ActionButton>
                <ActionButton
                  size="S"
                  disabled={actions.disabled || actions.acceptDisabled}
                  onClick={actions.onAccept}
                  aria-label={`${name} 신청 수락`}
                  className="flex-1"
                >
                  수락
                </ActionButton>
              </div>
            ) : (
              singleAction && (
                <ActionButton
                  size="S"
                  fullWidth
                  disabled={singleAction.disabled}
                  onClick={singleAction.onClick}
                  aria-label={`${name} ${singleAction.label ?? "제안"}`}
                  className="relative z-2"
                >
                  {singleAction.label ?? "제안"}
                </ActionButton>
              )
            )}
          </div>
        </>
      ) : (
        <>
          {profile}
          {detailList}
        </>
      )}
    </article>
  );
}
