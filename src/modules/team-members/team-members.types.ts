export type TTeamMember = {
  name: string;
  role: string;
  image: string;
  imagePublicId?: string;
  linkedin?: string;
  facebook?: string;
  whatsapp?: string;
};

export type TTeamMemberQuery = {
  page?: string | number;
  limit?: string | number;
  search?: string;
  role?: string;
  sort?: string;
};
