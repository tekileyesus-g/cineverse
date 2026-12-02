import CustomList from "../models/CustomList.js";
import Movie from "../models/Movie.js";
import mongoose from "mongoose";

// CREATE CUSTOM LIST
export const createCustomList = async (req, res) => {
  try {
    return res.status(201).json({
      message: "Custom list controller initialized.",
    });
  } catch (error) {
    console.error("Create list error:", error);

    return res.status(500).json({
      message: "Server error while creating list.",
    });
  }
};
