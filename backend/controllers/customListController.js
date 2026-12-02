import CustomList from "../models/CustomList.js";
import Movie from "../models/Movie.js";
import mongoose from "mongoose";

// CREATE CUSTOM LIST
export const createCustomList = async (req, res) => {
  try {
const { name, description, isPublic } = req.body;

if (typeof name !== "string" || !name.trim()) {
  return res.status(400).json({
    message: "List name is required.",
  });
}

if (
  description !== undefined &&
  typeof description !== "string"
) {
  return res.status(400).json({
    message: "Description must be a string.",
  });
}

if (
  isPublic !== undefined &&
  typeof isPublic !== "boolean"
) {
  return res.status(400).json({
    message: "isPublic must be a boolean.",
  });
}
    return res.status(201).json({
      message: "List name validated successfully.",
    });
  } catch (error) {
    console.error("Create list error:", error);

    return res.status(500).json({
      message: "Server error while creating list.",
    });
  }
};
