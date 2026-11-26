export type TBlog = {
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  date: Date | string;
  readTime: string;
  image: string;
  featured?: boolean;
};
