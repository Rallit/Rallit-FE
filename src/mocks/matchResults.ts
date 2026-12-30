import { ApiError } from "@/apis/client";
import type {
  MatchGameInput,
  MatchParticipant,
  MatchResult,
  PlayerResult,
} from "@/apis/matchResults.types";
import { getMockFinishedMatches } from "@/mocks/endedMatches";

const participants: MatchParticipant[] = [
  { userId: 1, nickname: "테니스곰123" },
  { userId: 2, nickname: "은구" },
  { userId: 3, nickname: "긴닉네임은말줄임처리를확인해요" },
  { userId: 4, nickname: "지우" },
  { userId: 5, nickname: "불꽃테니스123" },
  { userId: 6, nickname: "민수" },
].map((user) => ({ ...user, profileImageUrl: null }));

type StoredResult = Pick<
  MatchResult,
  "matchId" | "resultConfirmAt" | "match" | "participants" | "games" | "report"
>;

// 화면을 나갔다 와도 기록이 남도록 모듈에 둔다. 새로 고치면 초기화된다.
let records: Map<number, StoredResult> | undefined;

function createRecord(
  matchId: number,
  resultConfirmAt: string,
  match: MatchResult["match"],
  playerCount: number,
): StoredResult {
  return {
    matchId,
    resultConfirmAt,
    match,
    participants: participants.slice(0, playerCount),
    games: [],
    report: {
      count: 0,
      requiredCount: Math.ceil((playerCount * 3) / 4),
      reportedByMe: false,
    },
  };
}

function getRecords() {
  if (records) return records;

  // 1~3번은 종료 매치 목록의 카드와 같은 매치다.
  const playerCounts = [4, 6, 2];

  return (records = new Map(
    getMockFinishedMatches().map(({ resultConfirmAt, match }, index) => [
      match.matchId,
      createRecord(
        match.matchId,
        resultConfirmAt,
        {
          startsAt: match.startsAt,
          endsAt: match.endsAt,
          courtName: match.courtName,
          matchTypes: match.matchTypes,
        },
        playerCounts[index],
      ),
    ]),
  ));
}

// 화면 확인용으로 단순하게 계산한다. 실제 포인트 규칙은 서버가 정한다.
function toPlayerResults(
  { participants, games }: StoredResult,
  voided: boolean,
): PlayerResult[] {
  return participants.map(({ userId }) => {
    if (voided || games.length === 0) {
      return { userId, wins: 0, losses: 0, noShow: false, points: null };
    }
    const wins = games.filter((game) =>
      game.winner.userIds.includes(userId),
    ).length;
    const losses = games.filter((game) =>
      game.loser.userIds.includes(userId),
    ).length;
    const retired = games.some((game) => game.retiredUserIds.includes(userId));
    const noShow = wins + losses === 0;
    const points = noShow || retired ? -3 : wins > losses ? 3 : 1;
    return { userId, wins, losses, noShow, points };
  });
}

function findRecord(matchId: number) {
  const record = getRecords().get(matchId);
  if (!record) {
    throw new ApiError("http", "매치 결과를 찾을 수 없습니다.", {
      status: 404,
    });
  }
  return record;
}

export function getMockMatchResult(matchId: number): MatchResult {
  const record = findRecord(matchId);
  const voided = record.report.count >= record.report.requiredCount;
  const confirmed = Date.now() >= Date.parse(record.resultConfirmAt);

  return structuredClone({
    ...record,
    status: voided ? "VOIDED" : confirmed ? "CONFIRMED" : "OPEN",
    playerResults: toPlayerResults(record, voided),
  });
}

// 목 로그인 사용자의 닉네임
const EDITOR = participants[0].nickname;

function findOpenRecord(matchId: number) {
  const record = findRecord(matchId);
  if (getMockMatchResult(matchId).status !== "OPEN") {
    throw new ApiError("http", "확정된 기록은 고칠 수 없습니다.", {
      status: 409,
    });
  }
  return record;
}

export function addMockMatchGame(matchId: number, input: MatchGameInput) {
  const record = findOpenRecord(matchId);
  const gameId = Math.max(0, ...record.games.map((game) => game.gameId)) + 1;
  record.games.push({ ...input, gameId, lastModifiedBy: EDITOR });
  return getMockMatchResult(matchId);
}

export function updateMockMatchGame(
  matchId: number,
  gameId: number,
  input: MatchGameInput,
) {
  const record = findOpenRecord(matchId);
  record.games = record.games.map((game) =>
    game.gameId === gameId
      ? { ...input, gameId, lastModifiedBy: EDITOR }
      : game,
  );
  return getMockMatchResult(matchId);
}

export function deleteMockMatchGame(matchId: number, gameId: number) {
  const record = findOpenRecord(matchId);
  record.games = record.games.filter((game) => game.gameId !== gameId);
  return getMockMatchResult(matchId);
}
