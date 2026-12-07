import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Genre from "../models/Genre.js";
import Movie from "../models/Movie.js";
import User from "../models/User.js";
import Rating from "../models/Rating.js";
import Review from "../models/Review.js";
import { SEED_GENRES, SEED_MOVIES } from "../data/moviesSeedData.js";

const DEMO_CRITICS = [
  {
    username: "cinephile_maya",
    email: "maya.critic@cineverse.local",
    password: "SeedCriticPassword123!",
    bio: "Obsessed with 70s crime cinema, world cinema, and tactile practical effects.",
  },
  {
    username: "noir_julian",
    email: "julian.critic@cineverse.local",
    password: "SeedCriticPassword123!",
    bio: "Neo-noir devotee and late-night sci-fi marathoner.",
  },
  {
    username: "scifi_sora",
    email: "sora.critic@cineverse.local",
    password: "SeedCriticPassword123!",
    bio: "Animation, speculative futures, and unforgettable scores.",
  },
  {
    username: "indie_elena",
    email: "elena.critic@cineverse.local",
    password: "SeedCriticPassword123!",
    bio: "Festival favorites, character studies, and sharp screenplays.",
  },
];

const SAMPLE_REVIEWS = {
  "The Godfather":
    "A towering tragedy disguised as a crime epic. Every frame feels deliberate, and Pacino's slow transformation remains one of the finest performances ever committed to film.",
  "The Dark Knight":
    "Relentless pacing paired with a career-defining turn from Heath Ledger. It elevates the comic-book thriller into a gripping moral study of chaos and order.",
  "Inception":
    "Ambitious blockbuster filmmaking at its peak. Zimmer's score and the layered dream architecture keep the tension razor-sharp from start to finish.",
  "Parasite":
    "Razor-sharp social satire that pivots effortlessly from dark comedy to white-knuckle thriller. Bong Joon-ho never wastes a single shot.",
  "Spirited Away":
    "Pure visual poetry. Miyazaki crafts a bathhouse of spirits that feels simultaneously eerie, whimsical, and deeply comforting.",
  "Interstellar":
    "Grand cosmic spectacle anchored by an aching father-daughter core. The docking sequence in IMAX-scale sound still leaves you breathless.",
  "Blade Runner 2049":
    "Roger Deakins turns every wasteland and neon corridor into a painting. A rare sequel that expands the soul of the original.",
  "Whiplash":
    "Edited like a thriller and played like a war. J.K. Simmons and Miles Teller turn jazz practice into pure adrenaline.",
  "In the Mood for Love":
    "Unspoken longing captured through slow-motion glances, rain-slicked alleys, and lush crimson tailoring. Unforgettable.",
  "Mad Max: Fury Road":
    "Two hours of kinetic storytelling where the worldbuilding happens entirely in motion. Action cinema perfected.",
  "Portrait of a Lady on Fire":
    "Every glance carries the weight of a screenplay. That final gallery scene lingers for days.",
  "Everything Everywhere All at Once":
    "Maximalist chaos with a surprisingly tender family heart. Somehow makes hot-dog fingers and googly eyes genuinely moving.",
};

function clampRating(val) {
  return Math.max(1, Math.min(10, Math.round(val * 10) / 10));
}

async function recalculateMovieStats(movieId) {
  const agg = await Rating.aggregate([
    { $match: { movie: new mongoose.Types.ObjectId(movieId) } },
    {
      $group: {
        _id: "$movie",
        average: { $avg: "$value" },
        count: { $sum: 1 },
      },
    },
  ]);

  if (agg.length === 0) {
    await Movie.findByIdAndUpdate(movieId, {
      averageRating: null,
      ratingCount: 0,
    });
    return;
  }

  await Movie.findByIdAndUpdate(movieId, {
    averageRating: Math.round(agg[0].average * 10) / 10,
    ratingCount: agg[0].count,
  });
}

async function seed() {
  await connectDB();

  // 1. Upsert genres
  const genreMap = new Map();
  for (const rawName of SEED_GENRES) {
    const name = rawName.trim().toLowerCase();
    const genre = await Genre.findOneAndUpdate(
      { name },
      { $setOnInsert: { name } },
      { returnDocument: "after", upsert: true },
    );
    genreMap.set(name, genre._id);
  }

  // 2. Ensure demo critic users exist
  const critics = [];
  for (const c of DEMO_CRITICS) {
    let user = await User.findOne({ email: c.email });
    if (!user) {
      user = await User.create(c);
    }
    critics.push(user);
  }

  // 3. Upsert movies, ratings, and sample reviews
  let createdMovies = 0;
  let updatedMovies = 0;
  let createdRatings = 0;
  let createdReviews = 0;

  for (let idx = 0; idx < SEED_MOVIES.length; idx++) {
    const item = SEED_MOVIES[idx];
    const genreIds = item.genres
      .map((g) => genreMap.get(g.toLowerCase()))
      .filter(Boolean);

    const existing = await Movie.findOne({
      title: item.title,
      releaseYear: item.releaseYear,
    });

    let movieDoc;
    if (existing) {
      existing.description = item.description;
      existing.director = item.director;
      existing.poster = item.poster || existing.poster || "";
      existing.genres = genreIds;
      movieDoc = await existing.save();
      updatedMovies++;
    } else {
      movieDoc = await Movie.create({
        title: item.title,
        description: item.description,
        releaseYear: item.releaseYear,
        poster: item.poster || "",
        director: item.director,
        genres: genreIds,
      });
      createdMovies++;
    }

    // Seed deterministic ratings across 3-4 critics so averageRating & ratingCount are real
    const offsets = [0.2, -0.3, 0.4, -0.1];
    const criticCount = 3 + (idx % 2); // 3 or 4 ratings per movie
    for (let cIdx = 0; cIdx < criticCount; cIdx++) {
      const critic = critics[(idx + cIdx) % critics.length];
      const existingRating = await Rating.findOne({
        user: critic._id,
        movie: movieDoc._id,
      });
      if (!existingRating) {
        const value = clampRating(item.baseScore + offsets[cIdx]);
        await Rating.create({
          user: critic._id,
          movie: movieDoc._id,
          value,
        });
        createdRatings++;
      }
    }

    await recalculateMovieStats(movieDoc._id);

    // Seed sample review if defined for this film
    const sampleContent = SAMPLE_REVIEWS[item.title];
    if (sampleContent) {
      const author = critics[idx % critics.length];
      const existingReview = await Review.findOne({
        user: author._id,
        movie: movieDoc._id,
      });
      if (!existingReview) {
        await Review.create({
          user: author._id,
          movie: movieDoc._id,
          content: sampleContent,
        });
        createdReviews++;
      }
    }
  }

  const totalMovies = await Movie.countDocuments();
  const totalGenres = await Genre.countDocuments();

  console.log("CineVerse seed complete:", {
    genresSeeded: genreMap.size,
    totalGenresInDb: totalGenres,
    createdMovies,
    updatedMovies,
    totalMoviesInDb: totalMovies,
    createdRatings,
    createdReviews,
  });

  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error("Seed failed:", err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
