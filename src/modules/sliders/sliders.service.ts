import httpStatus from "http-status";
import { AppError } from "../../utils/AppError";
import Slider from "./sliders.model";
import { TSlider } from "./sliders.types";

const create = async (payload: TSlider) => {
  return Slider.create(payload);
};

const findAll = async () => {
  return Slider.find({}).sort({ createdAt: -1 });
};

const findOne = async (id: string) => {
  const slider = await Slider.findOne({ _id: id });

  if (!slider) {
    throw new AppError(httpStatus.NOT_FOUND, "Slider not found!");
  }

  return slider;
};

const updateOne = async (id: string, payload: Partial<TSlider>) => {
  const updatedSlider = await Slider.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  if (!updatedSlider) {
    throw new AppError(httpStatus.NOT_FOUND, "Slider not found!");
  }

  return updatedSlider;
};

const deleteOne = async (id: string) => {
  const deletedSlider = await Slider.findByIdAndDelete(id);

  if (!deletedSlider) {
    throw new AppError(httpStatus.NOT_FOUND, "Slider not found!");
  }

  return deletedSlider;
};

export const slidersService = {
  create,
  findAll,
  findOne,
  updateOne,
  deleteOne,
};
