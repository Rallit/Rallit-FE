import infoIcon from "../../../assets/icons/info-blue.svg";

type PaymentInfoBoxProps = {
  title: string;
  description: string;
};

export function PaymentInfoBox({ title, description }: PaymentInfoBoxProps) {
  return (
    <div className="grid gap-(--spacing-gap-small) rounded-(--radius-medium) bg-(--bg-secondary-inverse) p-(--spacing-padding-medium) text-(color:--fg-accent-default)">
      <p className="typography-label-r-medium m-0 flex items-center gap-(--spacing-gap-small)">
        <img src={infoIcon} alt="" className="block" />
        {title}
      </p>
      <p className="typography-caption-r-regular m-0 break-keep">
        {description}
      </p>
    </div>
  );
}
