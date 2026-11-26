export type TLeadershipRole = "chairman" | "ceo";

export type TLeadershipMessage = {
  role: TLeadershipRole;
  quote?: string;
  image: string;
  message: string;
  videoUrl: string;
};
