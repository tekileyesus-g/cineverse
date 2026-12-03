import Rating from "../models/Rating.js";
import Movie from "../models/Movie.js";

// GET /api/recommendations
export const getRecommendations = async (req, res) => {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 30);

    const userRatings = await Rating.find({
      user: req.user._id,
    }).populate({
      path: "movie",
      select: "genres",
    });

    const ratedMovieIds = userRatings
      .map((rating) => rating.movie?._id)
      .filter(Boolean);

    const genreScores = new Map();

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
