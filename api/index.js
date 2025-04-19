import * as dotenv from "dotenv";
dotenv.config();
import express from "express";
import pkg from "@prisma/client";
import morgan from "morgan";
import cors from "cors";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
import bcrypt from "bcrypt";

const app = express();
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(morgan("dev"));
app.use(cookieParser());

const { PrismaClient } = pkg;
const prisma = new PrismaClient();

// Middleware to verify JWT token sent by the client
function requireAuth(req, res, next) {
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // attaching the user id to the request object, this will make it available in the endpoints that use this middleware
    req.userId = payload.userId;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Unauthorized" });
  }
}

// this is a public endpoint because it doesn't have the requireAuth middleware
app.get("/ping", (req, res) => {
  res.send("pong");
});

app.post("/register", async (req, res) => {
  const { email, password, name } = req.body;

  if (!email || !password || !name) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (
    typeof email !== "string" ||
    !emailRegex.test(email) ||
    email.length > 255
  ) {
    return res.status(400).json({ error: "Invalid email address" });
  }

  if (
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 100
  ) {
    return res
      .status(400)
      .json({ error: "Password must be between 8 and 100 characters" });
  }

  if (
    typeof name !== "string" ||
    name.trim().length === 0 ||
    name.length > 100
  ) {
    return res
      .status(400)
      .json({ error: "Name must be a non-empty string under 100 characters" });
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return res.status(400).json({ error: "User already exists" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = await prisma.user.create({
    data: { email, password: hashedPassword, name },
    select: { id: true, email: true, name: true, createdAt: true },
  });

  const payload = { userId: newUser.id };
  const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "45m" });
  res.cookie("token", token, { httpOnly: true, maxAge: 45 * 60 * 1000 });

  res.json(newUser);
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  if (
    typeof email !== "string" ||
    !email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/) ||
    email.length > 255
  ) {
    return res.status(400).json({ error: "Invalid email format." });
  }

  if (
    typeof password !== "string" ||
    password.length < 8 ||
    password.length > 100
  ) {
    return res
      .status(400)
      .json({ error: "Password must be between 8 and 100 characters." });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const payload = { userId: user.id };
  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: "45m",
  });
  res.cookie("token", token, { httpOnly: true, maxAge: 45 * 60 * 1000 });

  const userData = {
    id: user.id,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt,
  };

  res.json(userData);
});

app.post("/logout", async (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out" });
});

// requireAuth middleware will validate the access token sent by the client and will return the user information within req.auth
app.get("/me", requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.userId },
    select: { id: true, email: true, name: true, createdAt: true },
  });
  res.json(user);
});

app.get("/reviews", requireAuth, async (req, res) => {
  const userId = req.userId;
  const reviews = await prisma.review.findMany({
    where: { userId },
    include: {
      album: {
        select: {
          title: true,
          artist: true,
          releaseDate: true,
          smallImage: true,
          medImage: true,
          largeImage: true,
        },
      },
    },
  });
  res.json(reviews);
});

app.post("/reviews", requireAuth, async (req, res) => {
  const userId = req.userId;
  const {
    title,
    artist,
    genre,
    releaseDate,
    rating,
    review,
    favoriteSong,
    smallImage,
    medImage,
    largeImage,
  } = req.body;

  if (
    !title ||
    !artist ||
    !genre ||
    !releaseDate ||
    !rating ||
    rating === undefined ||
    !review ||
    !favoriteSong
  ) {
    return res.status(400).json({ error: "All fields are required" });
  }

  if (
    typeof title !== "string" ||
    title.trim().length === 0 ||
    title.length > 200
  ) {
    return res
      .status(400)
      .json({ error: "Title must be a non-empty string under 200 characters" });
  }

  if (
    typeof artist !== "string" ||
    artist.trim().length === 0 ||
    artist.length > 100
  ) {
    return res.status(400).json({
      error: "Artist must be a non-empty string under 100 characters",
    });
  }

  if (
    typeof genre !== "string" ||
    genre.trim().length === 0 ||
    genre.length > 50
  ) {
    return res
      .status(400)
      .json({ error: "Genre must be a non-empty string under 50 characters" });
  }

  const parsedDate = new Date(releaseDate);
  if (isNaN(parsedDate.getTime())) {
    return res.status(400).json({ error: "Invalid release date" });
  }

  const numericRating = parseFloat(rating);
  if (
    isNaN(numericRating) ||
    numericRating < 0 ||
    numericRating > 10 ||
    !Number.isFinite(numericRating)
  ) {
    return res
      .status(400)
      .json({ error: "Rating must be a number between 0 and 10" });
  }

  if (
    typeof review !== "string" ||
    review.trim().length === 0 ||
    review.length > 10000
  ) {
    return res.status(400).json({
      error: "Review must be a non-empty string under 10000 characters",
    });
  }

  if (
    typeof favoriteSong !== "string" ||
    favoriteSong.trim().length === 0 ||
    favoriteSong.length > 100
  ) {
    return res.status(400).json({
      error: "Favorite song must be a non-empty string under 100 characters",
    });
  }

  try {
    const normalizedReleaseDate = parsedDate.toISOString().split("T")[0];

    let album = await prisma.album.findFirst({
      where: {
        title,
        artist,
        genre,
        releaseDate: new Date(normalizedReleaseDate),
      },
    });

    if (!album) {
      album = await prisma.album.create({
        data: {
          title,
          artist,
          genre,
          releaseDate: new Date(normalizedReleaseDate),
          smallImage: smallImage || null,
          medImage: medImage || null,
          largeImage: largeImage || null,
        },
      });
    }

    const newReview = await prisma.review.create({
      data: {
        userId,
        albumId: album.id,
        rating: numericRating,
        review,
        favoriteSong,
      },
    });

    res.status(201).json(newReview);
  } catch (error) {
    console.error("Error creating review:", error);
    res.status(500).json({ error: "Failed to create review" });
  }
});

app.get("/reviews/first", requireAuth, async (req, res) => {
  const userId = req.userId;

  const firstReview = await prisma.review.findFirst({
    where: { userId },
    orderBy: { createdAt: "asc" },
    select: { createdAt: true },
  });

  res.json({ firstReviewDate: firstReview?.createdAt || null });
});

app.get("/reviews/count", requireAuth, async (req, res) => {
  const count = await prisma.review.count({
    where: { userId: req.userId },
  });
  res.json({ reviewCount: count });
});

app.get("/reviews/:reviewId", requireAuth, async (req, res) => {
  const { reviewId } = req.params;

  const parsedId = parseInt(reviewId, 10);
  if (isNaN(parsedId)) {
    return res.status(400).json({ error: "Invalid review ID." });
  }

  const review = await prisma.review.findUnique({
    where: { id: parseInt(reviewId), userId: req.userId },
    include: {
      album: true,
    },
  });

  if (!review) {
    return res.status(404).json({ error: "Review not found or unauthorized." });
  }

  res.json({
    id: review.id,
    albumTitle: review.album.title,
    artistName: review.album.artist,
    rating: review.rating,
    review: review.review,
    favoriteSong: review.favoriteSong,
    genre: review.album.genre,
    releaseDate: review.album.releaseDate,
    createdAt: review.createdAt,
    smallImage: review.album.smallImage,
    medImage: review.album.medImage,
    largeImage: review.album.largeImage,
  });
});

app.delete("/reviews/:reviewId", requireAuth, async (req, res) => {
  const { reviewId } = req.params;

  try {
    const review = await prisma.review.findUnique({
      where: { id: parseInt(reviewId), userId: req.userId },
    });

    if (!review) {
      return res
        .status(404)
        .json({ error: "Review not found or unauthorized" });
    }

    await prisma.review.delete({ where: { id: review.id } });

    res.json({ message: "Review deleted successfully" });
  } catch (error) {
    console.error("Error deleting review:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.put("/reviews/:reviewId", requireAuth, async (req, res) => {
  const { reviewId } = req.params;
  const { rating, review, favoriteSong } = req.body;

  if (
    rating === undefined &&
    review === undefined &&
    favoriteSong === undefined
  ) {
    return res.status(400).json({ error: "No update fields provided" });
  }

  if (rating !== undefined) {
    const numericRating = parseFloat(rating);
    if (
      isNaN(numericRating) ||
      numericRating < 0 ||
      numericRating > 10 ||
      !Number.isFinite(numericRating)
    ) {
      return res
        .status(400)
        .json({ error: "Rating must be a number between 0 and 10" });
    }
  }

  if (review !== undefined) {
    if (
      typeof review !== "string" ||
      review.trim().length === 0 ||
      review.length > 10000
    ) {
      return res.status(400).json({
        error: "Review must be a non-empty string under 10000 characters",
      });
    }
  }

  if (favoriteSong !== undefined) {
    if (
      typeof favoriteSong !== "string" ||
      favoriteSong.trim().length === 0 ||
      favoriteSong.length > 100
    ) {
      return res.status(400).json({
        error: "Favorite song must be a non-empty string under 100 characters",
      });
    }
  }

  try {
    const existingReview = await prisma.review.findUnique({
      where: { id: parseInt(reviewId), userId: req.userId },
    });

    if (!existingReview) {
      return res
        .status(404)
        .json({ error: "Review not found or unauthorized" });
    }

    const updatedReview = await prisma.review.update({
      where: { id: existingReview.id },
      data: {
        ...(rating !== undefined && { rating: parseFloat(rating) }),
        ...(review !== undefined && { review }),
        ...(favoriteSong !== undefined && { favoriteSong }),
      },
      include: { album: true },
    });

    res.json({
      id: updatedReview.id,
      albumTitle: updatedReview.album.title,
      artistName: updatedReview.album.artist,
      rating: updatedReview.rating,
      review: updatedReview.review,
      favoriteSong: updatedReview.favoriteSong,
      genre: updatedReview.album.genre,
      releaseDate: updatedReview.album.releaseDate,
      createdAt: updatedReview.createdAt,
      smallImage: updatedReview.album.smallImage,
      medImage: updatedReview.album.medImage,
      largeImage: updatedReview.album.largeImage,
    });
  } catch (error) {
    console.error("Error updating review:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.listen(8000, () => {
  console.log("Server running on http://localhost:8000 🎉 🚀");
});
