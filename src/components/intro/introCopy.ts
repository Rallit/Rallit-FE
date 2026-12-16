export const INTRO_COPY = {
  service: {
    titleWithName: (name: string) => `${name}님에게\n딱 맞는 매치를 찾아보세요`,
    titleWithoutName: "딱 맞는 매치를\n찾아보세요",
    startLabel: "시작하기",
  },
  complete: {
    title: "랠릿에서 인생 매치를\n경험해보세요!",
  },
} as const;

export const ONBOARDING_COMPLETE_DELAY_MS = 2000;
