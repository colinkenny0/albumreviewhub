import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { fetchGetWithAuth } from "../security/fetchWithAuth";

export default function ReviewDetail() {
  const { reviewId } = useParams();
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
    </div>
  );
}
