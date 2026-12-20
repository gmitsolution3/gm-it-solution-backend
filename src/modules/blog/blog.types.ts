export type TBlog = {
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  date: Date | string;
  readTime: string;
  image: string;
  imagePublicId?: string;
  featured?: boolean;
};

export type TBlogQuery = {
  page?: string | number;
  limit?: string | number;
  search?: string;
  category?: string;
  sort?: string;
};
