export type TPortfolio = {
  title: string;
  category: string;
  description: string;
  image: string;
  imagePublicId?: string;
  url: string;
  featured?: boolean;
};

export type TPortfolioQuery = {
  page?: string;
  limit?: string;
  search?: string;
  category?: string;
  featured?: string;
  sort?: string;
};
