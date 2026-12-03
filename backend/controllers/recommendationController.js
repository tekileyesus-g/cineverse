import Rating from "../models/Rating.js";
import Movie from "../models/Movie.js";

// GET /api/recommendations
export const getRecommendations = async (req, res) => {
  try {
    return res.status(200).json({
      message: "Recommendation controller initialized.",
    });
  } catch (error) {
    console.error("Recommendation error:", error);

    return res.status(500).json({
      message: "Server error while generating recommendations.",
    });
  }
};
