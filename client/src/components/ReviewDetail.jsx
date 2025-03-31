import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { fetchGetWithAuth, fetchWithAuth } from "../security/fetchWithAuth";

export default function ReviewDetail() {
  const { reviewId } = useParams();
  const navigate = useNavigate();
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchReviewDetail() {
      try {
        const data = await fetchGetWithAuth(
          `${process.env.REACT_APP_API_URL}/reviews/${reviewId}`
        );
        setReview(data);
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

  if (loading) return <p>Loading review details...</p>;
  if (!review) return <p>Review not found.</p>;

  return (
    <div>
      <h2>
        Your Review of "{review.albumTitle}" by {review.artistName}
      </h2>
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
      <button
        onClick={handleDelete}
        style={{ backgroundColor: "red", color: "white" }}
      >
        Delete Review
      </button>
    </div>
  );
}
