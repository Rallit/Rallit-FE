import { useState, type ReactNode } from "react";
import type {
  MatchGame,
  MatchGameInput,
  MatchParticipant,
} from "@/apis/matchResults.types";
import { BottomCTA } from "@/components/BottomCTA";
import { BottomSheet } from "@/components/BottomSheet";
import { PlayerSelectMenu } from "@/components/match-result/PlayerSelectMenu";
import { Profile } from "@/components/Profile";
import { TextInputField } from "@/components/TextInputField";
import {
  canSubmitGame,
  createGameForm,
  getRetireOptions,
  MAX_SIDE_PLAYERS,
  toGameInput,
  togglePlayer,
  toggleRetired,
  toScore,
  type GameSide,
} from "@/features/match-result/gameForm";
import addIcon from "../../../assets/icons/add.svg";

type GameSheetProps = {
  id: string;
  open: boolean;
  number: number;
  // 수정할 때만 넘긴다.
  game?: MatchGame;
  participants: readonly MatchParticipant[];
  onSave: (input: MatchGameInput) => Promise<void>;
  onDelete: () => Promise<void>;
  onDismiss: () => void;
};

export function GameSheet({
  id,
  open,
  number,
  game,
  participants,
  onSave,
  onDelete,
  onDismiss,
}: GameSheetProps) {
  const [saving, setSaving] = useState(false);
  const [menu, setMenu] = useState<Menu>(null);

  return (
    <BottomSheet
      id={id}
      title={`게임 ${number}`}
      open={open}
      onDismiss={() => {
        setMenu(null);
        onDismiss();
      }}
      backdrop="overlay"
      // 메뉴를 닫으려던 터치로 시트까지 닫혀 입력이 사라지지 않게 한다.
      dismissible={!saving && menu === null}
    >
      {(dismiss) =>
        open && (
          <GameSheetContent
            game={game}
            participants={participants}
            menu={menu}
            setMenu={setMenu}
            saving={saving}
            setSaving={setSaving}
            onSave={onSave}
            onDelete={onDelete}
            onDone={() => dismiss()}
          />
        )
      }
    </BottomSheet>
  );
}

const SIDE_LABELS: Record<GameSide, { title: string; team: string }> = {
  winner: { title: "WIN", team: "이긴 쪽" },
  loser: { title: "LOSE", team: "진 쪽" },
};

type Menu = GameSide | "retired" | null;

type GameSheetContentProps = Pick<
  GameSheetProps,
  "game" | "participants" | "onSave" | "onDelete"
> & {
  menu: Menu;
  setMenu: (menu: Menu) => void;
  saving: boolean;
  setSaving: (saving: boolean) => void;
  onDone: () => void;
};

// 시트를 열 때마다 새로 만들어지므로, 닫으면서 버린 입력은 남지 않는다.
function GameSheetContent({
  game,
  participants,
  menu,
  setMenu,
  saving,
  setSaving,
  onSave,
  onDelete,
  onDone,
}: GameSheetContentProps) {
  const [form, setForm] = useState(() => createGameForm(game));
  const [activeSide, setActiveSide] = useState<GameSide | null>(null);
  const [failed, setFailed] = useState(false);

  const participantIds = participants.map(({ userId }) => userId);
  const findPlayers = (ids: readonly number[]) =>
    ids.flatMap((id) => participants.find(({ userId }) => userId === id) ?? []);

  async function submit(action: () => Promise<void>) {
    setSaving(true);
    setFailed(false);
    try {
      await action();
      onDone();
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  function renderSide(side: GameSide) {
    const { title, team } = SIDE_LABELS[side];
    const { userIds, score } = form[side];
    const players = findPlayers(userIds);
    const expanded = activeSide === side;
    const collapsed = activeSide !== null && !expanded;
    const toggle = () => setActiveSide(expanded ? null : side);
    const addButton = (
      <AddButton
        label={`${team} 플레이어 고르기`}
        expanded={menu === side}
        onClick={() => {
          setActiveSide(side);
          setMenu(side);
        }}
      />
    );

    return (
      <div
        onClick={(event) => {
          event.stopPropagation();
          toggle();
        }}
        className={`box-border flex h-full min-w-0 cursor-pointer flex-col justify-between rounded-(--radius-medium) p-(--spacing-padding-medium) max-[359px]:p-(--spacing-padding-small) ${
          expanded ? "bg-(--bg-secondary-inverse)" : "bg-(--bg-neutral-weak)"
        } ${collapsed ? "w-25 shrink-0 max-[359px]:w-21" : "flex-1"}`}
      >
        {/* 클릭은 바깥 영역이 받는다. */}
        <button
          type="button"
          aria-expanded={expanded}
          aria-label={`${team} 입력`}
          className="typography-title-bold w-full cursor-pointer appearance-none border-0 bg-transparent p-0 text-start text-(color:--fg-neutral-secondary)"
        >
          {title}
        </button>

        {activeSide === null && players.length > 0 && (
          <ul className="typography-body-regular m-0 list-none p-0 text-(color:--fg-neutral-secondary)">
            {players.map(({ userId, nickname }) => (
              <li key={userId} className="truncate">
                {nickname}
              </li>
            ))}
          </ul>
        )}

        {expanded ? (
          <div className="grid gap-(--spacing-gap-medium)">
            <div className="flex items-center justify-between gap-(--spacing-gap-small)">
              <span className="typography-label-r-regular shrink-0 text-(color:--fg-neutral-secondary)">
                스코어(선택)
              </span>
              <div
                onClick={(event) => event.stopPropagation()}
                className="w-30 min-w-0"
              >
                <TextInputField
                  aria-label={`${team} 스코어`}
                  inputMode="numeric"
                  placeholder="숫자 입력"
                  value={score}
                  onChange={(event) => {
                    const next = toScore(event.target.value);
                    setForm((current) => ({
                      ...current,
                      [side]: { ...current[side], score: next },
                    }));
                  }}
                />
              </div>
            </div>
            <div className="flex items-center justify-between gap-(--spacing-gap-small) py-(--spacing-padding-small)">
              <span className="typography-label-r-regular shrink-0 text-(color:--fg-neutral-secondary)">
                플레이어
              </span>
              <ProfileStack players={players}>{addButton}</ProfileStack>
            </div>
          </div>
        ) : (
          <div
            className={`flex py-(--spacing-padding-small) ${players.length === 0 ? "justify-end" : ""}`}
          >
            <ProfileStack players={players}>
              {(!collapsed || players.length === 0) && addButton}
            </ProfileStack>
          </div>
        )}
      </div>
    );
  }

  const retiredPlayers = findPlayers(form.retiredUserIds);
  const submitDisabled = saving || !canSubmitGame(form);
  const save = () => void submit(() => onSave(toGameInput(form)));

  return (
    <div onClick={() => setActiveSide(null)}>
      <div className="relative">
        <div className="box-border flex h-56 gap-(--spacing-gap-micro) px-(--spacing-padding-large) py-(--spacing-padding-small)">
          {renderSide("winner")}
          {renderSide("loser")}
        </div>

        <div className="flex items-center justify-between p-(--spacing-padding-large)">
          <span className="typography-headline-bold px-(--spacing-padding-micro) text-(color:--fg-neutral-secondary)">
            기권
          </span>
          <ProfileStack players={retiredPlayers}>
            <AddButton
              label="기권한 플레이어 고르기"
              expanded={menu === "retired"}
              onClick={() => setMenu("retired")}
            />
          </ProfileStack>
        </div>

        {menu && (
          <PlayerSelectMenu
            label={
              menu === "retired"
                ? "기권한 플레이어"
                : `${SIDE_LABELS[menu].team} 플레이어`
            }
            players={
              menu === "retired"
                ? findPlayers(getRetireOptions(form, participantIds))
                : participants.filter(
                    ({ userId }) =>
                      !form[
                        menu === "winner" ? "loser" : "winner"
                      ].userIds.includes(userId),
                  )
            }
            selectedIds={
              menu === "retired" ? form.retiredUserIds : form[menu].userIds
            }
            full={
              menu !== "retired" &&
              form[menu].userIds.length >= MAX_SIDE_PLAYERS
            }
            onToggle={(userId) =>
              setForm((current) =>
                menu === "retired"
                  ? toggleRetired(current, userId, participantIds)
                  : togglePlayer(current, menu, userId),
              )
            }
            onClose={() => setMenu(null)}
            // 6명까지 보이는 높이가 시트 위로 넘치지 않는 위치다.
            className={`bottom-20 ${menu === "winner" ? "left-4" : "right-4"}`}
          />
        )}
      </div>

      {failed && (
        <p
          role="alert"
          className="typography-caption-r-regular m-0 text-center text-(color:--fg-system-error)"
        >
          저장하지 못했어요. 다시 시도해 주세요.
        </p>
      )}
      <div className="py-(--spacing-padding-medium)">
        {game ? (
          <BottomCTA
            layout="horizontal"
            primaryWide
            primaryAction={{
              children: "저장하기",
              disabled: submitDisabled,
              onClick: save,
            }}
            secondaryAction={{
              variant: "tertiary",
              children: "삭제",
              disabled: saving,
              onClick: () => void submit(onDelete),
            }}
          />
        ) : (
          <BottomCTA
            primaryAction={{
              children: "추가하기",
              disabled: submitDisabled,
              onClick: save,
            }}
          />
        )}
      </div>
    </div>
  );
}

function AddButton({
  label,
  expanded,
  onClick,
}: {
  label: string;
  expanded: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={expanded}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      className="relative box-border grid size-10 shrink-0 cursor-pointer appearance-none place-items-center rounded-(--radius-full) border border-solid border-(--border-neutral-default) bg-(--bg-neutral-default) p-0"
    >
      <img src={addIcon} alt="" />
    </button>
  );
}

function ProfileStack({
  players,
  children,
}: {
  players: readonly MatchParticipant[];
  children?: ReactNode;
}) {
  return (
    <span className="flex justify-end -space-x-3">
      {players.map(({ userId, nickname, profileImageUrl }) => (
        <Profile key={userId} src={profileImageUrl} size="S" alt={nickname} />
      ))}
      {children}
    </span>
  );
}
