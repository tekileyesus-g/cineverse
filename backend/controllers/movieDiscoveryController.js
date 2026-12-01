import mongoose from "mongoose";
import Movie from "../models/Movie.js";
import Genre from "../models/Genre.js";

// Escape special regex characters in user search input
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/movies
export const discoverMovies = async (req, res) => {
  try {
    const {
      search,
      genre,
      year,
      minYear,
      maxYear,
      minRating,
      sort = "newest",
      page = "1",
      limit = "10",
    } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isInteger(pageNumber) ||
      !Number.isInteger(limitNumber) ||
      pageNumber < 1 ||
      limitNumber < 1 ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        message: "Invalid pagination parameters.",
      });
    }

    const filter = {};

    // Search title, director and description
    if (search) {
      if (search.trim().length === 0 || search.length > 100) {
        return res.status(400).json({
          message: "Search must contain 1-100 characters.",
        });
      }

      // important concept to know
      const regex = new RegExp(escapeRegex(search.trim()), "i");

      filter.$or = [
        { title: regex },
        { director: regex },
        { description: regex },
      ];
    }

    // Filter by genre name or MongoDB ObjectId
    if (genre) {
      let genreDocument;

      if (mongoose.isValidObjectId(genre)) {
        genreDocument = await Genre.findById(genre);
      } else {
        genreDocument = await Genre.findOne({
          name: genre.trim().toLowerCase(),
        });
      }

      if (!genreDocument) {
        return res.status(200).json({
          count: 0,
          totalPages: 0,
          currentPage: pageNumber,
          movies: [],
        });
      }

      filter.genres = genreDocument._id;
    }

    // Filter by exact year
    if (year !== undefined) {
      const parsedYear = Number(year);

      if (!Number.isInteger(parsedYear) || parsedYear < 1888) {
        return res.status(400).json({
          message: "Invalid release year.",
        });
      }

      filter.releaseYear = parsedYear;
    } else {

      // Filter by year range
      const yearFilter = {};

      if (minYear !== undefined) {
        const value = Number(minYear);

        if (!Number.isInteger(value) || value < 1888) {
          return res.status(400).json({
            message: "Invalid minimum year.",
          });
        }

        yearFilter.$gte = value;
      }

      if (maxYear !== undefined) {
        const value = Number(maxYear);

        if (!Number.isInteger(value) || value < 1888) {
          return res.status(400).json({
            message: "Invalid maximum year.",
          });
        }

        yearFilter.$lte = value;
      }

      if (
        minYear !== undefined &&
        maxYear !== undefined &&
        Number(minYear) > Number(maxYear)
      ) {
        return res.status(400).json({
          message: "Minimum year cannot exceed maximum year.",
        });
      }

      if (Object.keys(yearFilter).length) {
        filter.releaseYear = yearFilter;
      }
    }

    // Minimum rating filter
    if (minRating !== undefined) {
      const rating = Number(minRating);

      if (!Number.isFinite(rating) || rating < 0 || rating > 10) {
        return res.status(400).json({
          message: "Minimum rating must be between 0 and 10.",
        });
      }

      filter.averageRating = { $gte: rating };
    }

    // Allowlisted sorting
    const sortOptions = {
      newest: { releaseYear: -1, _id: -1 },
      oldest: { releaseYear: 1, _id: 1 },
      title: { title: 1, _id: 1 },
      rating: { averageRating: -1, ratingCount: -1, _id: -1 },
      popularity: { ratingCount: -1, averageRating: -1, _id: -1 },
    };

    if (!sortOptions[sort]) {
      return res.status(400).json({
        message: "Invalid sort option.",
        allowedSorts: Object.keys(sortOptions),
      });
    }

    const skip = (pageNumber - 1) * limitNumber;

    const [movies, totalMovies] = await Promise.all([
      Movie.find(filter)
        .populate("genres", "name")
        .sort(sortOptions[sort])
        .skip(skip)
        .limit(limitNumber),

      Movie.countDocuments(filter),
    ]);

    return res.status(200).json({
      count: movies.length,
      totalMovies,
      totalPages: Math.ceil(totalMovies / limitNumber),
      currentPage: pageNumber,
      hasNextPage: pageNumber * limitNumber < totalMovies,
      hasPreviousPage: pageNumber > 1,
      movies,
    });
  } catch (error) {
    console.error("Movie discovery error:", error);

    return res.status(500).json({
      message: "Server error while discovering movies.",
    });
  }
};
