import mongoose from "mongoose";

const customListSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },

    movies: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Movie",
      },
    ],

    isPublic: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

// A user cannot create two lists with the same name
customListSchema.index({ user: 1, name: 1 }, { unique: true });

// Efficient retrieval of a user's lists
customListSchema.index({ user: 1, createdAt: -1 });

const CustomList = mongoose.model("CustomList", customListSchema);

export default CustomList;
