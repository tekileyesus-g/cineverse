import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
  createCustomList,
  getMyCustomLists,
  getCustomListById,
  updateCustomList,
  deleteCustomList,
  addMovieToCustomList,
  removeMovieFromCustomList,
} from "../controllers/customListController.js";

const router = express.Router();

// Protect all custom-list routes
router.use(protect);

// Custom list CRUD
router.post("/", createCustomList);
router.get("/my", getMyCustomLists);
router.get("/:id", getCustomListById);
router.put("/:id", updateCustomList);
router.delete("/:id", deleteCustomList);

// Movie management
router.post("/:id/movies/:movieId", addMovieToCustomList);
router.delete("/:id/movies/:movieId", removeMovieFromCustomList);

export default router;
