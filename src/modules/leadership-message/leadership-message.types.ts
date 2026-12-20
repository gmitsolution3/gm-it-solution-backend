export type TLeadershipRole = "chairman" | "ceo";

export type TLeadershipMessage = {
  role: TLeadershipRole;
  quote?: string;
  image: string;
  imagePublicId?: string;
  message: string;
  videoUrl: string;
};

export type TLeadershipMessageQuery = {
  page?: string | number;
  limit?: string | number;
  search?: string;
  role?: string;
  sort?: string;
};
