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

    if (description !== undefined && typeof description !== "string") {
      return res.status(400).json({
        message: "Description must be a string.",
      });
    }

    if (isPublic !== undefined && typeof isPublic !== "boolean") {
      return res.status(400).json({
        message: "isPublic must be a boolean.",
      });
    }
    const list = await CustomList.create({
      user: req.user._id,
      name: name.trim(),
      description: description?.trim() || "",
      isPublic: isPublic ?? false,
    });

    return res.status(201).json({
      message: "Custom list created successfully.",
      list,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "You already have a list with this name.",
      });
    }
    console.error("Create list error:", error);

    return res.status(500).json({
      message: "Server error while creating list.",
    });
  }
};
