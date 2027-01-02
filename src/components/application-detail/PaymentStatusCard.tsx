import type { ReactNode } from "react";
import noticeIcon from "../../../assets/icons/warning-round-blue.svg";

type PaymentStatusCardProps = {
  title: string;
  // strong은 금액처럼 크게 보여줄 값에 쓴다.
  rows: { label: string; value: ReactNode; strong?: boolean }[];
  notice?: string;
  // 상자 아래쪽에 두는 버튼
  children?: ReactNode;
};

export function PaymentStatusCard({
  title,
  rows,
  notice,
  children,
}: PaymentStatusCardProps) {
  return (
    <section className="grid gap-(--spacing-gap-medium)">
      <h3 className="typography-headline-bold m-0">{title}</h3>
      <div className="grid gap-(--unit-16) rounded-(--radius-medium) bg-(--bg-neutral-weak) p-(--spacing-padding-large)">
        <dl className="m-0 grid gap-(--spacing-gap-small)">
          {rows.map(({ label, value, strong }) => (
            <div
              key={label}
              className="flex items-center justify-between gap-(--spacing-gap-small)"
            >
              <dt className="typography-label-r-medium shrink-0 text-(color:--fg-neutral-tertiary)">
                {label}
              </dt>
              <dd
                className={`m-0 min-w-0 text-right text-(color:--fg-neutral-default) ${strong ? "typography-headline-bold" : "typography-label-r-medium"}`}
              >
                {value}
              </dd>
            </div>
          ))}
        </dl>
        {notice && (
          <>
            <hr className="m-0 h-px border-0 bg-(--border-neutral-default)" />
            <p className="typography-caption-r-regular m-0 flex items-center gap-(--spacing-gap-small) break-keep text-(color:--fg-accent-default)">
              <img src={noticeIcon} alt="" className="block shrink-0" />
              {notice}
            </p>
          </>
        )}
        {children}
      </div>
    </section>
  );
}
