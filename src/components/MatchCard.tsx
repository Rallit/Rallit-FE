import { Link } from "react-router";
import participantIcon from "../../assets/icons/match-participant.svg";
import { Badge } from "./Badge";
import { Divider } from "./Divider";
import { Profile } from "./Profile";
import { useSignedImage } from "@/hooks/useSignedImage";

type Recruitment = {
  price: number;
  participantCount: number;
  capacity: number;
};

type MatchCardProps = {
  dateLabel: string;
  courtName: string;
  matchType: string;
  skillLevel: string;
  courtImage?: string;
  courtImagePath?: string | null;
} & (
  | (Recruitment & {
      variant: "vertical";
      href: string;
      tags: readonly string[];
      participants?: readonly { id: string; image?: string | null }[];
    })
  | (Recruitment & {
      variant: "list";
      href?: string;
      recruitmentLabel: string;
      region: string;
      regionMatches?: boolean;
    })
  | (Recruitment & {
      variant: "home-list";
      href?: string;
      recruitmentLabel: string;
      region?: string;
      ranked?: boolean;
    })
  | {
      variant: "ended-list";
      href?: string;
      remaining: { label: string; urgent: boolean };
    }
);

const priceFormat = new Intl.NumberFormat("ko-KR");

const cardStyles = {
  vertical: "max-w-72 shadow-[0_2px_30px_var(--gray-alpha-200)]",
  list: "grid-cols-[min(148px,48%)_minmax(0,1fr)] gap-(--spacing-gap-medium) p-(--spacing-padding-large)",
  "home-list":
    "grid-cols-[112px_minmax(0,1fr)] gap-(--spacing-gap-medium) p-(--spacing-padding-small)",
  "ended-list":
    "grid-cols-[112px_minmax(0,1fr)] gap-(--spacing-gap-medium) p-(--spacing-padding-small)",
};

const priceStyles = {
  vertical: "typography-label-l-bold px-(--spacing-padding-medium)",
  list: "typography-caption-r-bold px-(--spacing-padding-small)",
  "home-list":
    "typography-label-r-medium box-border px-(--spacing-padding-small)",
};

export function MatchCard(props: MatchCardProps) {
  const { variant, href, dateLabel, courtName, matchType, skillLevel } = props;
  const vertical = variant === "vertical";
  const compact = variant === "home-list" || variant === "ended-list";
  const signedImage = useSignedImage(props.courtImagePath);
  const courtImage = signedImage.url ?? props.courtImage;
  const handleImageError = signedImage.url
    ? signedImage.handleError
    : undefined;
  const participantCount =
    props.variant !== "ended-list" &&
    `${props.participantCount}/${props.capacity}`;
  const price = props.variant !== "ended-list" && (
    <span
      className={`relative max-w-full rounded-(--radius-small) bg-(--bg-layer-overlay) py-(--spacing-padding-micro) text-center text-(color:--fg-neutral-inverse) wrap-anywhere ${priceStyles[props.variant]}`}
    >
      {priceFormat.format(props.price)}원
    </span>
  );
  const requirements = (
    <div
      className={`typography-label-r-medium flex items-center gap-y-(--spacing-gap-micro) ${compact ? "wrap-anywhere break-keep" : "flex-wrap"} ${vertical ? "gap-x-(--spacing-gap-medium) text-(color:--fg-neutral-secondary)" : "gap-x-(--spacing-gap-micro) text-(color:--fg-neutral-tertiary)"}`}
    >
      <span className={compact ? "max-w-1/2 shrink-0" : undefined}>
        {matchType}
      </span>
      <Divider orientation="vertical" length={16} />
      <span>{skillLevel}</span>
    </div>
  );

  const className = `box-border grid w-full min-w-0 overflow-hidden rounded-(--radius-large) bg-(--bg-neutral-default) text-(color:--fg-neutral-default) no-underline ${cardStyles[variant]}`;
  const content = (
    <>
      {vertical ? (
        <>
          <div className="box-border grid min-h-[172px] content-start gap-(--spacing-gap-medium) px-(--spacing-padding-extra-large) pt-(--spacing-padding-extra-large) pb-(--spacing-padding-large)">
            <div className="flex items-center justify-between gap-(--spacing-gap-micro)">
              <div className="flex min-w-0 flex-wrap gap-(--spacing-gap-micro)">
                {props.tags.map((tag) => (
                  <Badge key={tag}>{tag}</Badge>
                ))}
              </div>
              <span className="typography-label-r-medium inline-flex shrink-0 items-center gap-(--spacing-gap-micro) text-(color:--fg-neutral-subtle)">
                <img src={participantIcon} alt="" className="block shrink-0" />
                <span className="sr-only">참가 인원 </span>
                {participantCount}
              </span>
            </div>
            <div className="grid gap-(--spacing-gap-small)">
              <div className="wrap-anywhere">
                <p className="typography-headline-bold m-0">{dateLabel}</p>
                <h3 className="typography-headline-bold m-0">{courtName}</h3>
              </div>
              {requirements}
            </div>
          </div>
          <div className="relative box-border flex h-52 items-end justify-between gap-(--spacing-gap-small) bg-(--bg-neutral-weak) p-(--spacing-padding-extra-large)">
            {courtImage && (
              <img
                src={courtImage}
                alt=""
                onError={handleImageError}
                className="absolute inset-0 size-full object-cover"
              />
            )}
            <div className="relative flex shrink-0 -space-x-4">
              {props.participants?.slice(0, 3).map(({ id, image }) => (
                <Profile key={id} src={image} size="S" />
              ))}
            </div>
            {price}
          </div>
        </>
      ) : (
        <>
          <div
            className={`relative box-border flex items-end justify-end overflow-hidden bg-(--bg-neutral-weak) ${compact ? "h-28 self-center rounded-(--radius-small) p-(--spacing-padding-micro)" : "h-32 rounded-(--radius-medium) p-(--spacing-padding-small)"}`}
          >
            {courtImage && (
              <img
                key={compact ? courtImage : undefined}
                src={courtImage}
                alt=""
                onError={
                  handleImageError ??
                  (compact
                    ? (event) => {
                        event.currentTarget.hidden = true;
                      }
                    : undefined)
                }
                className="absolute inset-0 size-full object-cover"
              />
            )}
            {price}
          </div>
          <div className="flex min-w-0 flex-col justify-between gap-(--spacing-gap-small)">
            <div className="grid gap-(--spacing-gap-small)">
              <div className="flex flex-wrap gap-(--spacing-gap-micro)">
                {props.variant === "ended-list" ? (
                  <Badge
                    variant={props.remaining.urgent ? "alert" : "brand"}
                    fitContent
                  >
                    {props.remaining.label}
                  </Badge>
                ) : (
                  <Badge fitContent={compact}>
                    {props.recruitmentLabel} {participantCount}
                  </Badge>
                )}
                {props.variant === "home-list" && props.ranked && (
                  <Badge variant="blue" fitContent>
                    랭킹
                  </Badge>
                )}
                {props.variant === "home-list" && props.region && (
                  <Badge variant="blue" fitContent>
                    {props.region}
                  </Badge>
                )}
                {variant === "list" && (
                  <Badge variant={props.regionMatches ? "brand" : "blue"}>
                    {props.region}
                  </Badge>
                )}
              </div>
              <div
                className={`grid wrap-anywhere ${compact ? "break-keep" : "gap-(--spacing-gap-micro)"}`}
              >
                <p className="typography-label-l-bold m-0">{dateLabel}</p>
                <h3 className="typography-label-r-medium m-0">{courtName}</h3>
              </div>
            </div>
            {requirements}
          </div>
        </>
      )}
    </>
  );

  return href ? (
    <Link to={href} className={className}>
      {content}
    </Link>
  ) : (
    <article className={className}>{content}</article>
  );
}
