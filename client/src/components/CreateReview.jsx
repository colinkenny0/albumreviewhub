import { useState } from "react";
import { fetchPostWithAuth } from "../security/fetchWithAuth";
import { useNavigate } from "react-router-dom";
import styles from "../style/createReview.module.css";

export default function CreateReview() {
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [genre, setGenre] = useState("");
  const [releaseDate, setReleaseDate] = useState("");
  const [rating, setRating] = useState("");
  const [review, setReview] = useState("");
  const [favoriteSong, setFavoriteSong] = useState("");
  const [smallImage, setSmallImage] = useState("");
  const [medImage, setMedImage] = useState("");
  const [largeImage, setLargeImage] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [albumIndex, setAlbumIndex] = useState(0);
  const [enteredManually, setEnteredManually] = useState(false);
  const navigate = useNavigate();

  async function searchSpotify() {
    if (!artist.trim() || !title.trim()) {
      alert("Please enter both the artist and album name before searching.");
      return;
    }

    setLoading(true);
    setSearchResult(null);

    try {
      const tokenResponse = await fetch(
        "https://accounts.spotify.com/api/token",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Authorization: `Basic ${btoa(
              `${process.env.REACT_APP_SPOTIFY_CLIENT_ID}:${process.env.REACT_APP_SPOTIFY_CLIENT_SECRET}`
            )}`,
          },
          body: "grant_type=client_credentials",
        }
      );

      const tokenData = await tokenResponse.json();
      const accessToken = tokenData.access_token;

      const searchResponse = await fetch(
        `https://api.spotify.com/v1/search?q=${encodeURIComponent(
          artist + " " + title
        )}&type=album&limit=2`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      const searchData = await searchResponse.json();
      const albums = searchData.albums.items;

      if (albums && albums.length > 0) {
        const simplifiedAlbums = albums.slice(0, 2).map((album) => ({
          title: album.name,
          artist: album.artists[0].name,
          releaseDate: album.release_date,
          largeImage: album.images[0]?.url || "",
          medImage: album.images[1]?.url || "",
          smallImage: album.images[2]?.url || "",
        }));

        setSearchResult(simplifiedAlbums);
        setAlbumIndex(0);
      } else {
        alert("No album found. Please check the spelling or enter manually.");
      }
    } catch (error) {
      console.error("Error fetching Spotify data:", error);
      alert("Failed to fetch album details. Try again later.");
    } finally {
      setLoading(false);
    }
  }

  function handleConfirmAlbum() {
    setEnteredManually(false);
    const album = searchResult[albumIndex];
    if (album) {
      setTitle(album.title);
      setArtist(album.artist);
      setReleaseDate(album.releaseDate);
      setSmallImage(album.smallImage);
      setMedImage(album.medImage);
      setLargeImage(album.largeImage);
      setConfirmed(true);
    }
  }

  function validateForm() {
    if (!title.trim() || title.length > 200) {
      return "Title must be a non-empty string under 200 characters.";
    }

    if (!artist.trim() || artist.length > 100) {
      return "Artist must be a non-empty string under 100 characters.";
    }

    if (!genre.trim() || genre.length > 50) {
      return "Genre must be a non-empty string under 50 characters.";
    }

    const parsedDate = new Date(releaseDate);
    if (isNaN(parsedDate.getTime())) {
      return "Please enter a valid release date.";
    }

    const numericRating = parseFloat(rating);
    if (
      isNaN(numericRating) ||
      numericRating < 0 ||
      numericRating > 10 ||
      !Number.isFinite(numericRating)
    ) {
      return "Rating must be a number between 0 and 10.";
    }

    if (!review.trim() || review.length > 10000) {
      return "Review must be a non-empty string under 10,000 characters.";
    }

    if (!favoriteSong.trim() || favoriteSong.length > 100) {
      return "Favorite song must be a non-empty string under 100 characters.";
    }

    return "";
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    const validationError = validateForm();
    if (validationError) {
      alert(validationError);
      return;
    }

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
        smallImage,
        medImage,
        largeImage,
      }
    );

    if (response.ok) {
      alert("Review posted!");
      setTitle("");
      setArtist("");
      setGenre("");
      setReleaseDate("");
      setRating("");
      setReview("");
      setFavoriteSong("");
      navigate("/app");
    } else {
      alert("Failed to create review.");
    }
  };

  function resetForm() {
    setConfirmed(false);
    setEnteredManually(false);
    setSearchResult(null);
    setTitle("");
    setArtist("");
    setReleaseDate("");
    setGenre("");
    setRating("");
    setReview("");
    setFavoriteSong("");
  }

  return (
    <div className={styles.container}>
      <h2 className={styles.header}>Create a New Review</h2>

      {!confirmed ? (
        <div className={styles.formGroup}>
          <div className={styles.inputGroup}>
            <label htmlFor="artist" className={styles.label}>
              Artist
            </label>
            <input
              className={styles.input}
              type="text"
              id="artist"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              required
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="title" className={styles.label}>
              Album Name
            </label>
            <input
              className={styles.input}
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className={styles.buttonGroup}>
            <button
              className={styles.yesButton}
              type="button"
              onClick={searchSpotify}
              disabled={loading}
            >
              {loading ? "Searching..." : "Search"}
            </button>

            <button
              className={styles.noButton}
              type="button"
              onClick={() => {
                setEnteredManually(true);
                setConfirmed(true);
                setSearchResult(null);
              }}
            >
              Enter Manually
            </button>
          </div>

          {searchResult && (
            <div className={styles.albumPreview}>
              <h3 className={styles.subHeader}>
                {albumIndex === 0
                  ? "Is this the correct album?"
                  : "Okay, what about this one?"}
              </h3>
              <img
                className={styles.albumImage}
                src={searchResult[albumIndex].medImage}
                alt="Album cover"
              />
              <p className={styles.title}>
                <strong>{searchResult[albumIndex].title}</strong> by{" "}
                {searchResult[albumIndex].artist}
              </p>
              <p className={styles.artist}>
                Release Date: {searchResult[albumIndex].releaseDate}
              </p>

              <div className={styles.buttonGroup}>
                <div>
                  <button
                    className={styles.yesButton}
                    onClick={handleConfirmAlbum}
                  >
                    Yes
                  </button>
                </div>
                <div>
                  <button
                    className={styles.noButton}
                    onClick={() => {
                      if (albumIndex === 0 && searchResult.length > 1) {
                        setAlbumIndex(1);
                      } else {
                        setSearchResult(null);
                        setAlbumIndex(0);
                        alert(
                          "Please enter album details manually or try a different search."
                        );
                      }
                    }}
                  >
                    No
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <form
          onSubmit={handleFormSubmit}
          className={styles.form}
          autoComplete="off"
        >
          {!enteredManually && (
            <img
              className={styles.albumImage}
              src={medImage}
              alt="Album cover"
            />
          )}
          <div className={styles.inputGroup}>
            <label htmlFor="title" className={styles.label}>
              Album Title
            </label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              readOnly={!enteredManually}
              className={styles.input}
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="artist" className={styles.label}>
              Artist
            </label>
            <input
              type="text"
              id="artist"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              readOnly={!enteredManually}
              className={styles.input}
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="releaseDate" className={styles.label}>
              Release Date
            </label>
            <input
              type="date"
              id="releaseDate"
              value={releaseDate}
              onChange={(e) => setReleaseDate(e.target.value)}
              readOnly={!enteredManually}
              className={`${styles.input} ${styles.inputSmall}`}
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="genre" className={styles.label}>
              Genre
            </label>
            <input
              type="text"
              id="genre"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              required
              className={styles.input}
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="rating" className={styles.label}>
              Rating (0 - 10)
            </label>
            <select
              id="rating"
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              required
              className={`${styles.select} ${styles.inputSmall}`}
            >
              <option value="">Select Rating</option>
              {[...Array(101)].map((_, i) => {
                const value = (i / 10).toFixed(1);
                const label = value.endsWith(".0") ? parseInt(value) : value;
                return (
                  <option key={i} value={label}>
                    {label}
                  </option>
                );
              })}
            </select>
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="review" className={styles.label}>
              Review
            </label>
            <textarea
              id="review"
              value={review}
              onChange={(e) => setReview(e.target.value)}
              rows="6"
              required
              className={styles.textarea}
            />
          </div>

          <div className={styles.inputGroup}>
            <label htmlFor="favoriteSong" className={styles.label}>
              Favorite Song
            </label>
            <input
              type="text"
              id="favoriteSong"
              value={favoriteSong}
              onChange={(e) => setFavoriteSong(e.target.value)}
              required
              className={styles.input}
            />
          </div>

          <div className={styles.buttonGroup}>
            <button type="submit" className={styles.yesButton}>
              Post Review
            </button>
            <button
              type="button"
              onClick={resetForm}
              className={styles.noButton}
            >
              Back to Search
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
