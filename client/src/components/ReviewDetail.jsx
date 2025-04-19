import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { fetchGetWithAuth, fetchWithAuth } from "../security/fetchWithAuth";
import styles from "../style/reviewDetail.module.css";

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

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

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

    const numericRating = parseFloat(formData.rating);

    if (
      isNaN(numericRating) ||
      numericRating < 0 ||
      numericRating > 10 ||
      !Number.isFinite(numericRating)
    ) {
      alert("Rating must be a number between 0 and 10.");
      return;
    }

    if (
      typeof formData.review !== "string" ||
      formData.review.trim().length === 0 ||
      formData.review.length > 10000
    ) {
      alert("Review must be a non-empty string under 10,000 characters.");
      return;
    }

    if (
      typeof formData.favoriteSong !== "string" ||
      formData.favoriteSong.trim().length === 0 ||
      formData.favoriteSong.length > 100
    ) {
      alert("Favorite song must be a non-empty string under 100 characters.");
      return;
    }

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
  if (!review) return <div className={styles.notFound}>Review not found.</div>;

  return (
    <div className={styles.reviewDetailPage}>
      <h2 className={styles.header}>
        "{review.albumTitle}" by {review.artistName}
      </h2>
      {editMode ? (
        <form onSubmit={handleUpdate} className={styles.form}>
          <div className={styles.inputGroup}>
            <label htmlFor="rating" className={styles.label}>
              Rating (0 - 10)
            </label>
            <select
              id="rating"
              name="rating"
              value={formData.rating}
              onChange={handleChange}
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
              value={formData.review}
              onChange={handleChange}
              required
              className={styles.textarea}
            />
          </div>
          <div className={styles.inputGroup}>
            <label htmlFor="favoriteSong" className={styles.label}>
              Favorite Song
            </label>
            <input
              id="favoriteSong"
              type="text"
              value={formData.favoriteSong}
              onChange={handleChange}
              required
              className={styles.input}
            />
          </div>
          <div className={styles.buttonGroup}>
            <button type="submit" className={styles.reviewButton}>
              Save Changes
            </button>
            <button
              type="button"
              onClick={() => setEditMode(false)}
              className={styles.deleteButton}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div>
          {review.largeImage && (
            <div>
              <img
                src={review.medImage || review.largeImage}
                srcSet={`${review.smallImage} 300w,${review.medImage} 600w,${review.largeImage} 1000w`}
                sizes="(max-width: 600px) 90vw, 400px"
                alt={`${review.albumTitle} album cover`}
                className={styles.albumCover}
              />
            </div>
          )}

          <div className={styles.reviewField}>
            <label>Rating:</label>
            <span>{review.rating}</span>
          </div>
          <div className={styles.reviewField}>
            <label>Review:</label>
            <span>{review.review}</span>
          </div>
          <div className={styles.reviewField}>
            <label>Favorite Song:</label>
            <span>{review.favoriteSong}</span>
          </div>
          <div className={styles.reviewField}>
            <label>Album Genre:</label>
            <span>{review.genre}</span>
          </div>
          <div className={styles.reviewField}>
            <label>Release Date:</label>
            <span>{new Date(review.releaseDate).toLocaleDateString()}</span>
          </div>
          <div className={styles.reviewField}>
            <label>Review Date:</label>
            <span>{new Date(review.createdAt).toLocaleDateString()}</span>
          </div>
          <div className={styles.buttonGroup}>
            <button
              onClick={() => setEditMode(true)}
              className={styles.reviewButton}
            >
              Edit Review
            </button>
            <button onClick={handleDelete} className={styles.deleteButton}>
              Delete Review
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
