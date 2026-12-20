import { Schema, model } from "mongoose";
import { TLeadershipMessage } from "./leadership-message.types";

const leadershipMessageSchema = new Schema<TLeadershipMessage>(
  {
    role: {
      type: String,
      required: true,
      enum: ["chairman", "ceo"],
      unique: true,
    },
    quote: {
      type: String,
      required: false,
    },
    image: {
      type: String,
      required: true,
    },
    imagePublicId: {
      type: String,
      default: "",
    },
    message: {
      type: String,
      required: true,
    },
    videoUrl: {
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

const LeadershipMessage = model<TLeadershipMessage>(
  "LeadershipMessage",
  leadershipMessageSchema,
);

export default LeadershipMessage;
