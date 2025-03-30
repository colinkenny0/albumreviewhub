import { useState } from "react";
import { fetchPostWithAuth } from "../security/fetchWithAuth";
import { useNavigate } from "react-router-dom";

export default function CreateReview() {
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [genre, setGenre] = useState("");
  const [releaseDate, setReleaseDate] = useState("");
  const [rating, setRating] = useState("");
  const [review, setReview] = useState("");
  const [favoriteSong, setFavoriteSong] = useState("");
  const navigate = useNavigate();

  async function insertReview() {
    const response = await fetchPostWithAuth(
      `${process.env.REACT_APP_API_URL}/reviews`,
      {
        title,
        artist,
        genre,
        releaseDate,
        rating: parseFloat(rating),
        review,
        favoriteSong,
      }
    );

    if (response.ok) {
      const newReview = await response.json();
      return newReview;
    } else {
      return null;
    }
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    if (
      !title ||
      !artist ||
      !genre ||
      !releaseDate ||
      !rating ||
      !review ||
      !favoriteSong
    ) {
      alert("Please fill out all fields.");
      return;
    }

    const newReview = await insertReview();
    if (newReview) {
      setTitle("");
      setArtist("");
      setGenre("");
      setReleaseDate("");
      setRating("");
      setReview("");
      setFavoriteSong("");
    }
    navigate("/app");
  };

  return (
    <div>
      <h2>Create a New Review</h2>
      <form
        onSubmit={(e) => handleFormSubmit(e)}
        className="review-form"
        autoComplete="off"
      >
        <div>
          <label htmlFor="title">Album Title</label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="artist">Artist</label>
          <input
            type="text"
            id="artist"
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="genre">Genre</label>
          <input
            type="text"
            id="genre"
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="releaseDate">Release Date</label>
          <input
            type="date"
            id="releaseDate"
            value={releaseDate}
            onChange={(e) => setReleaseDate(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="rating">Rating (0.0 - 10.0)</label>
          <select
            id="rating"
            value={rating}
            onChange={(e) => setRating(e.target.value)}
            required
          >
            <option value="">Select Rating</option>
            {[...Array(101)].map((_, i) => (
              <option key={i} value={(i / 10).toFixed(1)}>
                {(i / 10).toFixed(1)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="review">Review</label>
          <textarea
            id="review"
            value={review}
            onChange={(e) => setReview(e.target.value)}
            rows="6"
            required
          />
        </div>

        <div>
          <label htmlFor="favoriteSong">Favorite Song</label>
          <input
            type="text"
            id="favoriteSong"
            value={favoriteSong}
            onChange={(e) => setFavoriteSong(e.target.value)}
            required
          />
        </div>

        <button type="submit">Post Review</button>
      </form>
    </div>
  );
}
