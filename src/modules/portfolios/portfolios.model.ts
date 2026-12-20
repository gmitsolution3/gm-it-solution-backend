import { Schema, model } from "mongoose";
import { TPortfolio } from "./portfolios.types";

const portfolioSchema = new Schema<TPortfolio>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    image: {
      type: String,
      required: true,
    },
    imagePublicId: {
      type: String,
      default: "",
    },
    url: {
      type: String,
      required: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    strict: true,
    timestamps: true,
    versionKey: false,
  },
);

const Portfolio = model<TPortfolio>("Portfolio", portfolioSchema);

export default Portfolio;
