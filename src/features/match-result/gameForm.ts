import type { MatchGame, MatchGameInput } from "@/apis/matchResults.types";

export const MAX_SIDE_PLAYERS = 2;

export type GameSide = "winner" | "loser";

export type GameForm = {
  winner: { userIds: number[]; score: string };
  loser: { userIds: number[]; score: string };
  retiredUserIds: number[];
};

export function createGameForm(game?: MatchGame): GameForm {
  const toSide = (side?: MatchGame["winner"]) => ({
    userIds: side?.userIds ?? [],
    score: side?.score?.toString() ?? "",
  });
  return {
    winner: toSide(game?.winner),
    loser: toSide(game?.loser),
    retiredUserIds: game?.retiredUserIds ?? [],
  };
}

export function toScore(value: string) {
  return value.replace(/\D/g, "").slice(0, 2);
}

export function togglePlayer(
  form: GameForm,
  side: GameSide,
  userId: number,
): GameForm {
  const { userIds } = form[side];
  if (userIds.includes(userId)) {
    return {
      ...form,
      [side]: { ...form[side], userIds: userIds.filter((id) => id !== userId) },
      // 진 쪽에서 빼면 기권도 풀린다.
      retiredUserIds:
        side === "loser"
          ? form.retiredUserIds.filter((id) => id !== userId)
          : form.retiredUserIds,
    };
  }

  const other = side === "winner" ? "loser" : "winner";
  if (
    userIds.length >= MAX_SIDE_PLAYERS ||
    form[other].userIds.includes(userId)
  ) {
    return form;
  }
  return { ...form, [side]: { ...form[side], userIds: [...userIds, userId] } };
}

// 기권 메뉴에 보여줄 사람. 진 쪽이 다 찼으면 그 안에서만 고른다.
export function getRetireOptions(
  form: GameForm,
  participantIds: readonly number[],
) {
  const { winner, loser } = form;
  if (loser.userIds.length >= MAX_SIDE_PLAYERS) return loser.userIds;
  return participantIds.filter((id) => !winner.userIds.includes(id));
}

export function toggleRetired(
  form: GameForm,
  userId: number,
  participantIds: readonly number[],
): GameForm {
  if (form.retiredUserIds.includes(userId)) {
    return {
      ...form,
      retiredUserIds: form.retiredUserIds.filter((id) => id !== userId),
    };
  }
  if (!getRetireOptions(form, participantIds).includes(userId)) return form;

  // 기권한 사람은 진 쪽이 된다.
  const next = form.loser.userIds.includes(userId)
    ? form
    : togglePlayer(form, "loser", userId);
  const retired = {
    ...next,
    retiredUserIds: [...next.retiredUserIds, userId],
  };

  // 둘이 친 매치는 상대가 이긴 쪽이다. 진 쪽에 먼저 넣었어도 옮긴다.
  const opponentId =
    participantIds.length === 2
      ? participantIds.find((id) => id !== userId)
      : undefined;
  if (
    opponentId === undefined ||
    retired.winner.userIds.length > 0 ||
    retired.retiredUserIds.includes(opponentId)
  ) {
    return retired;
  }
  return {
    ...retired,
    winner: { ...retired.winner, userIds: [opponentId] },
    loser: {
      ...retired.loser,
      userIds: retired.loser.userIds.filter((id) => id !== opponentId),
    },
  };
}

export function canSubmitGame({ winner, loser, retiredUserIds }: GameForm) {
  return (
    (winner.userIds.length > 0 && loser.userIds.length > 0) ||
    retiredUserIds.length > 0
  );
}

export function toGameInput(form: GameForm): MatchGameInput {
  const toSide = ({ userIds, score }: GameForm["winner"]) => ({
    userIds,
    score: score === "" ? null : Number(score),
  });
  return {
    winner: toSide(form.winner),
    loser: toSide(form.loser),
    retiredUserIds: form.retiredUserIds,
  };
}
