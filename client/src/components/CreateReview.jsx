import { useState } from "react";
import { fetchPostWithAuth } from "../security/fetchWithAuth";
import { useNavigate } from "react-router-dom";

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
  const navigate = useNavigate();

  async function searchSpotify() {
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
        )}&type=album&limit=1`,
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      const searchData = await searchResponse.json();
      const album = searchData.albums.items[0];

      if (album) {
        setSearchResult({
          title: album.name,
          artist: album.artists[0].name,
          releaseDate: album.release_date,
          largeImage: album.images[0]?.url || "",
          medImage: album.images[1]?.url || "",
          smallImage: album.images[2]?.url || "",
        });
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
    if (searchResult) {
      setTitle(searchResult.title);
      setArtist(searchResult.artist);
      setReleaseDate(searchResult.releaseDate);
      setSmallImage(searchResult.smallImage);
      setMedImage(searchResult.medImage);
      setLargeImage(searchResult.largeImage);
      setConfirmed(true);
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
        smallImage, // Optional
        medImage, // Optional
        largeImage, // Optional
      }
    );

    if (response.ok) {
      alert("Review created successfully!");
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

  return (
    <div>
      <h2>Create a New Review</h2>

      {!confirmed ? (
        <div>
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
            <label htmlFor="title">Album Name</label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <button type="button" onClick={searchSpotify} disabled={loading}>
            {loading ? "Searching..." : "Search on Spotify"}
          </button>

          {searchResult && (
            <div>
              <h3>Is this the correct album?</h3>
              <img src={searchResult.medImage} alt="Album cover" />
              <p>
                <strong>{searchResult.title}</strong> by {searchResult.artist}
              </p>
              <p>Release Date: {searchResult.releaseDate}</p>

              <button onClick={handleConfirmAlbum}>Yes</button>
              <button onClick={() => setSearchResult(null)}>No</button>
            </div>
          )}
        </div>
      ) : (
        <form
          onSubmit={handleFormSubmit}
          className="review-form"
          autoComplete="off"
        >
          <img src={medImage} alt="Album cover" />
          <div>
            <label htmlFor="title">Album Title</label>
            <input type="text" id="title" value={title} readOnly />
          </div>

          <div>
            <label htmlFor="artist">Artist</label>
            <input type="text" id="artist" value={artist} readOnly />
          </div>

          <div>
            <label htmlFor="releaseDate">Release Date</label>
            <input type="date" id="releaseDate" value={releaseDate} readOnly />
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
      )}
    </div>
  );
}
