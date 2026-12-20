import { Schema, model } from "mongoose";
import { TTeamMember } from "./team-members.types";

const teamMemberSchema = new Schema<TTeamMember>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      required: true,
    },
    imagePublicId: {
      type: String,
      default: "",
    },
    linkedin: {
      type: String,
    },
    facebook: {
      type: String,
      default: "",
    },
    whatsapp: {
      type: String,
      default: "",
    },
  },
  {
    strict: true,
    timestamps: true,
    versionKey: false,
  },
);

const TeamMember = model<TTeamMember>("TeamMember", teamMemberSchema);

export default TeamMember;
