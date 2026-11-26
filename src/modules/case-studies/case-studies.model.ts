import { Schema, model } from "mongoose";
import { TCaseStudy } from "./case-studies.types";

const caseStudySchema = new Schema<TCaseStudy>(
  {
    portfolioId: {
      type: Schema.Types.ObjectId,
      ref: "Portfolio",
      required: true,
    },
    overview: {
      type: String,
      required: true,
    },
    challenge: {
      type: String,
      required: true,
    },
    solution: {
      type: String,
      required: true,
    },
    features: {
      type: [String],
      required: true,
    },
    technologies: {
      type: [String],
      required: true,
    },
    results: {
      type: String,
      required: true,
    },
  },
  {
    strict: true,
    timestamps: true,
    versionKey: false,
  },
);

const CaseStudy = model<TCaseStudy>("CaseStudy", caseStudySchema);

export default CaseStudy;
