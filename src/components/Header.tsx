import type { MouseEventHandler } from "react";
import logo from "../../assets/images/rallit-logo.svg";
import backIcon from "../../assets/icons/back.svg";
import notificationIcon from "../../assets/icons/notification.svg";
import settingsIcon from "../../assets/icons/settings.svg";
import sheetCloseIcon from "../../assets/icons/sheet-close.svg";
import { IconButton } from "./IconButton";
import { TextButton } from "./TextButton";

type HeaderProps =
  | { variant: "logo"; onNotifications: MouseEventHandler<HTMLButtonElement> }
  | {
      variant: "main";
      title: string;
      onSettings?: MouseEventHandler<HTMLButtonElement>;
    }
  | {
      variant: "subpage";
      title?: string;
      tone?: "inverse" | "strong";
      closeButton?: boolean;
      onBack: MouseEventHandler<HTMLButtonElement>;
      action?: {
        icon: string;
        label: string;
        disabled?: boolean;
        onClick?: MouseEventHandler<HTMLButtonElement>;
      };
      textAction?: {
        label: string;
        accent?: boolean;
        disabled?: boolean;
        onClick: MouseEventHandler<HTMLButtonElement>;
      };
    }
  | {
      variant: "sheet";
      title: string;
      titleId?: string;
      onClose: MouseEventHandler<HTMLButtonElement>;
    };

export function Header(props: HeaderProps) {
  if (props.variant === "logo") {
    return (
      <header className="box-border flex h-14 w-full items-center justify-between pr-(--spacing-padding-large) pl-(--spacing-padding-medium)">
        <div className="relative h-full w-[76px] shrink-0">
          <img
            src={logo}
            alt="Rallit"
            className="absolute top-[13.55px] left-[0.89px] block"
          />
        </div>
        <IconButton
          aria-label="알림"
          icon={notificationIcon}
          onClick={props.onNotifications}
          className="-mr-2.5"
        />
      </header>
    );
  }

  if (props.variant === "main" || props.variant === "sheet") {
    const isSheet = props.variant === "sheet";
    const action = isSheet ? props.onClose : props.onSettings;
    const titleStyle = isSheet
      ? "typography-heading-bold"
      : "typography-title-bold";
    const height = isSheet ? "h-16" : "h-14";
    const Title = isSheet ? "h2" : "h1";

    return (
      <header
        className={`box-border flex w-full items-center justify-between gap-(--spacing-gap-micro) px-(--spacing-padding-large) ${height}`}
      >
        <Title
          id={props.variant === "sheet" ? props.titleId : undefined}
          className={`m-0 min-w-0 truncate text-(color:--fg-neutral-default) ${titleStyle}`}
        >
          {props.title}
        </Title>
        {action && (
          <IconButton
            aria-label={isSheet ? "닫기" : "설정"}
            icon={isSheet ? sheetCloseIcon : settingsIcon}
            iconClassName={isSheet ? undefined : "translate-y-[0.25px]"}
            onClick={action}
            className="-mr-2.5"
          />
        )}
      </header>
    );
  }

  const titleColor =
    props.tone === "inverse"
      ? "text-(color:--fg-neutral-inverse)"
      : props.tone === "strong"
        ? "text-(color:--fg-neutral-default)"
        : "text-(color:--fg-neutral-secondary)";

  return (
    <header className="box-border grid h-14 w-full grid-cols-[24px_minmax(0,1fr)_24px] items-center px-(--spacing-padding-large)">
      <IconButton
        aria-label={props.closeButton ? "닫기" : "뒤로 가기"}
        icon={props.closeButton ? sheetCloseIcon : backIcon}
        iconColor={
          props.tone === "inverse" ? "var(--fg-neutral-inverse)" : undefined
        }
        onClick={props.onBack}
        className={`row-start-1 -ml-2.5 ${props.closeButton && !props.action ? "col-start-3" : ""}`}
      />
      {props.title && (
        <h1
          className={`typography-headline-bold col-start-2 row-start-1 m-0 truncate px-(--spacing-gap-medium) text-center ${titleColor}`}
        >
          {props.title}
        </h1>
      )}
      {props.action && (
        <IconButton
          aria-label={props.action.label}
          icon={props.action.icon}
          disabled={props.action.disabled}
          onClick={props.action.onClick}
          className="col-start-3 -ml-2.5"
        />
      )}
      {props.textAction && (
        <TextButton
          label={props.textAction.label}
          disabled={props.textAction.disabled}
          onClick={props.textAction.onClick}
          className={`col-start-3 row-start-1 justify-self-end ${props.textAction.accent ? "text-(color:--fg-accent-default)!" : ""}`}
        />
      )}
    </header>
  );
}
