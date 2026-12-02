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

// GET MY CUSTOM LISTS
export const getMyCustomLists = async (req, res) => {
  try {
    const lists = await CustomList.find({
      user: req.user._id,
    })
      .populate("movies", "title poster releaseYear averageRating")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: lists.length,
      lists,
    });
  } catch (error) {
    console.error("Get lists error:", error);

    return res.status(500).json({
      message: "Server error while retrieving lists.",
    });
  }
};

// GET ONE CUSTOM LIST
export const getCustomListById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid list ID.",
      });
    }

    const list = await CustomList.findById(id).populate(
      "movies",
      "title poster releaseYear averageRating",
    );

    if (!list) {
      return res.status(404).json({
        message: "List not found.",
      });
    }

    if (!list.isPublic && list.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({
        message: "List not found.",
      });
    }

    return res.status(200).json({ list });
  } catch (error) {
    console.error("Get list error:", error);

    return res.status(500).json({
      message: "Server error while retrieving list.",
    });
  }
};

// UPDATE CUSTOM LIST
export const updateCustomList = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, isPublic } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid list ID.",
      });
    }

    if (
      name === undefined &&
      description === undefined &&
      isPublic === undefined
    ) {
      return res.status(400).json({
        message: "Provide at least one field to update.",
      });
    }

    if (name !== undefined && (typeof name !== "string" || !name.trim())) {
      return res.status(400).json({
        message: "List name must be a non-empty string.",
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
    const updates = {};

    if (name !== undefined) updates.name = name.trim();

    if (description !== undefined) {
      updates.description = description.trim();
    }

    if (isPublic !== undefined) {
      updates.isPublic = isPublic;
    }

    const list = await CustomList.findOneAndUpdate(
      { _id: id, user: req.user._id },
      { $set: updates },
      { new: true, runValidators: true },
    );

    if (!list) {
      return res.status(404).json({
        message: "List not found.",
      });
    }

    return res.status(200).json({
      message: "List updated successfully.",
      list,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "A list with this name already exists.",
      });
    }

    console.error("Update list error:", error);

    return res.status(500).json({
      message: "Server error while updating list.",
    });
  }
};

// DELETE CUSTOM LIST
export const deleteCustomList = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid list ID.",
      });
    }

    const list = await CustomList.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    if (!list) {
      return res.status(404).json({
        message: "List not found.",
      });
    }

    return res.status(200).json({
      message: "Custom list deleted successfully.",
    });
  } catch (error) {
    console.error("Delete list error:", error);

    return res.status(500).json({
      message: "Server error while deleting list.",
    });
  }
};

// ADD MOVIE TO CUSTOM LIST
export const addMovieToCustomList = async (req, res) => {
  try {
    const { id, movieId } = req.params;

    if (!mongoose.isValidObjectId(id) || !mongoose.isValidObjectId(movieId)) {
      return res.status(400).json({
        message: "Invalid list ID or movie ID.",
      });
    }

    const list = await CustomList.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!list) {
      return res.status(404).json({
        message: "List not found.",
      });
    }

    const movieExists = await Movie.exists({
      _id: movieId,
    });

    if (!movieExists) {
      return res.status(404).json({
        message: "Movie not found.",
      });
    }

    const updatedList = await CustomList.findOneAndUpdate(
      {
        _id: id,
        user: req.user._id,
        movies: { $ne: movieId },
      },
      {
        $addToSet: { movies: movieId },
      },
      {
        new: true,
      },
    );

    if (!updatedList) {
      return res.status(409).json({
        message: "Movie already exists in this list.",
      });
    }

    return res.status(200).json({
      message: "Movie added to list successfully.",
      list: updatedList,
    });
  } catch (error) {
    console.error("Add movie to list error:", error);

    return res.status(500).json({
      message: "Server error while adding movie.",
    });
  }
};

// REMOVE MOVIE FROM CUSTOM LIST
export const removeMovieFromCustomList = async (req, res) => {
  try {
    const { id, movieId } = req.params;

    if (!mongoose.isValidObjectId(id) || !mongoose.isValidObjectId(movieId)) {
      return res.status(400).json({
        message: "Invalid list ID or movie ID.",
      });
    }

    const list = await CustomList.findOneAndUpdate(
      {
        _id: id,
        user: req.user._id,
        movies: movieId,
      },
      {
        $pull: { movies: movieId },
      },
      {
        new: true,
      },
    );

    if (!list) {
      return res.status(404).json({
        message: "List not found or movie not in this list.",
      });
    }

    return res.status(200).json({
      message: "Movie removed from list successfully.",
      list,
    });
  } catch (error) {
    console.error("Remove movie from list error:", error);

    return res.status(500).json({
      message: "Server error while removing movie.",
    });
  }
};
