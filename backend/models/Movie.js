import mongoose from "mongoose";

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Movie title is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Movie description is required"],
      trim: true,
    },

    releaseYear: {
      type: Number,
      required: [true, "Release year is required"],
    },

    poster: {
      type: String,
      default: "",
    },

    director: {
      type: String,
      required: [true, "Director is required"],
      trim: true,
    },

    genres: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Genre",
      },
    ],

    averageRating: {
      type: Number,
      default: null,
      min: 0,
      max: 10,
    },

    ratingCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  },
);

// Movie discovery indexes

// Filter movies by release year
movieSchema.index({ releaseYear: -1 });

// Filter movies by genre and release year
movieSchema.index({ genres: 1, releaseYear: -1 });

// Rank movies by rating and popularity
movieSchema.index({
  averageRating: -1,
  ratingCount: -1,
});

// Support title-based alphabetical sorting
movieSchema.index({ title: 1 });

const Movie = mongoose.model("Movie", movieSchema);

export default Movie;
