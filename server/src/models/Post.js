import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    content: {
      type: String,
      required: true
    },
    excerpt: {
      type: String,
      trim: true
    },
    coverImageUrl: {
      type: String,
      trim: true
    },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft"
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    categories: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Category"
      }
    ],
    tags: [
      {
        type: String,
        trim: true
      }
    ],
    allowComments: {
      type: Boolean,
      default: true
    },
    publishedAt: Date,
    views: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

export const Post = mongoose.model("Post", postSchema);

