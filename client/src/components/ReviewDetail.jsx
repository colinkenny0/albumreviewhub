import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { fetchGetWithAuth, fetchWithAuth } from "../security/fetchWithAuth";

export default function ReviewDetail() {
  const { reviewId } = useParams();
  const navigate = useNavigate();
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    rating: "",
    review: "",
    favoriteSong: "",
  });

  useEffect(() => {
    async function fetchReviewDetail() {
      try {
        const data = await fetchGetWithAuth(
          `${process.env.REACT_APP_API_URL}/reviews/${reviewId}`
        );
        setReview(data);
        setFormData({
          rating: data.rating,
          review: data.review,
          favoriteSong: data.favoriteSong,
        });
      } catch (error) {
        console.error("Error fetching review details:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchReviewDetail();
  }, [reviewId]);

  async function handleDelete() {
    if (!window.confirm("Are you sure you want to delete this review?")) return;

    try {
      await fetchWithAuth(
        `${process.env.REACT_APP_API_URL}/reviews/${reviewId}`,
        {
          method: "DELETE",
        }
      );

      alert("Review deleted successfully.");
      navigate("/app");
    } catch (error) {
      console.error("Error deleting review:", error);
      alert("Failed to delete review.");
    }
  }

  async function handleUpdate(e) {
    e.preventDefault();
    try {
      const response = await fetchWithAuth(
        `${process.env.REACT_APP_API_URL}/reviews/${reviewId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        }
      );
      if (!response.ok) {
        throw new Error("Failed to update review");
      }
      const updatedData = await response.json();
      console.log("Updated Review Data:", updatedData);
      setReview(updatedData);
      setEditMode(false);
      alert("Review updated successfully!");
    } catch (error) {
      console.error("Error updating review:", error);
      alert("Failed to update review.");
    }
  }

  function handleChange(e) {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: value,
    }));
  }

  if (loading) return <p>Loading review details...</p>;
  if (!review) return <p>Review not found.</p>;

  return (
    <div>
      <h2>
        Your Review of "{review.albumTitle}" by {review.artistName}
      </h2>
      {editMode ? (
        <form onSubmit={handleUpdate}>
          <div>
            <label htmlFor="rating">Rating (0.0 - 10.0)</label>
            <select
              id="rating"
              name="rating"
              value={formData.rating}
              onChange={handleChange}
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
              value={formData.review}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label htmlFor="favoriteSong">Favorite Song</label>
            <input
              id="favoriteSong"
              type="text"
              value={formData.favoriteSong}
              onChange={handleChange}
              required
            />
          </div>
          <button type="submit">Save Changes</button>
          <button type="button" onClick={() => setEditMode(false)}>
            Cancel
          </button>
        </form>
      ) : (
        <div>
          {review.largeImage && (
            <div style={{ marginBottom: "16px" }}>
              <img
                src={review.largeImage}
                alt={`${review.albumTitle} album cover`}
                style={{
                  maxWidth: "100%",
                  height: "auto",
                  borderRadius: "8px",
                  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
                }}
              />
            </div>
          )}
          <p>
            <strong>Rating:</strong> {review.rating}
          </p>
          <p>
            <strong>Review:</strong> {review.review}
          </p>
          <p>
            <strong>Favorite Song:</strong> {review.favoriteSong}
          </p>
          <p>
            <strong>Album Genre:</strong> {review.genre}
          </p>
          <p>
            <strong>Release Date:</strong>{" "}
            {new Date(review.releaseDate).toLocaleDateString()}
          </p>
          <p>
            <strong>Review Date:</strong>{" "}
            {new Date(review.createdAt).toLocaleDateString()}
          </p>
          <div>
            <button onClick={() => setEditMode(true)}>Edit Review</button>
          </div>
          <div>
            <button
              onClick={handleDelete}
              style={{ backgroundColor: "red", color: "white" }}
            >
              Delete Review
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
