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

    for (const rating of userRatings) {
      if (!rating.movie) continue;

      for (const genreId of rating.movie.genres) {
        const key = genreId.toString();

        genreScores.set(
          key,
          (genreScores.get(key) || 0) + Number(rating.value),
        );
      }
    }

    const preferredGenres = [...genreScores.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([genreId]) => genreId);

    const excludedIds = ratedMovieIds;

    let recommendations;

    if (preferredGenres.length > 0) {
      recommendations = await Movie.find({
        genres: { $in: preferredGenres },
        _id: { $nin: excludedIds },
        averageRating: { $gte: 6 },
      })
        .populate("genres", "name")
        .sort({
          averageRating: -1,
          ratingCount: -1,
          releaseYear: -1,
        })
        .limit(limit);
    } else {
      recommendations = await Movie.find({
        averageRating: { $gte: 6 },
        _id: { $nin: ratedMovieIds },
      })
        .populate("genres", "name")
        .sort({
          ratingCount: -1,
          averageRating: -1,
          releaseYear: -1,
        })
        .limit(limit);
    }

    return res.status(200).json({
      count: recommendations.length,
      strategy: preferredGenres.length > 0 ? "content-based" : "popular-movies",
      recommendations,
    });
  } catch (error) {
    console.error("Recommendation error:", error);

    return res.status(500).json({
      message: "Server error while generating recommendations.",
    });
  }
};
