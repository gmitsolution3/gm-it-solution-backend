import { Types } from "mongoose";

export type TCaseStudy = {
  portfolioId: Types.ObjectId | string;
  overview: string;
  challenge: string;
  solution: string;
  features: string[];
  technologies: string[];
  results: string;
};
