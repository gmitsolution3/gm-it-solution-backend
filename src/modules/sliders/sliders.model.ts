import { Schema, model } from "mongoose";
import { TSlider } from "./sliders.types";

const sliderSchema = new Schema<TSlider>(
  {
    title: {
      type: String,
      required: true,
    },
    highlight: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    ctaPrimary: {
      type: String,
      required: true,
    },
    ctaSecondary: {
      type: String,
      required: true,
    },
    image: {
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

const Slider = model<TSlider>("Slider", sliderSchema);

export default Slider;
