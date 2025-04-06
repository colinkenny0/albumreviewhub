import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useReviews from "../hooks/useReviews";
import { fetchGetWithAuth } from "../security/fetchWithAuth";
import styles from "../style/reviews.module.css";

export default function Reviews() {
  const [reviewsItems] = useReviews();
  const [reviewCount, setReviewCount] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchReviewCount() {
      try {
        const data = await fetchGetWithAuth(
          `${process.env.REACT_APP_API_URL}/reviews/count`
        );
        setReviewCount(data.reviewCount);
      } catch (error) {
        console.error("Error fetching review count:", error);
      }
    }

    fetchReviewCount();
  }, []);

  return (
    <div className={styles.reviewList}>
      <h2>
        {reviewCount === null
          ? "Loading..."
          : reviewCount === 0
          ? "No Reviews Yet"
          : "Your Reviews:"}
      </h2>
      <ul className={styles.list}>
        {reviewsItems.map((item) => (
          <li
            key={item.id}
            className={styles.reviewItem}
            onClick={() => navigate(`review/${item.id}`)}
          >
            {item.album.medImage && (
              <img
                src={item.album.medImage}
                alt={`${item.album.title} album cover`}
                className={styles.albumCover}
              />
            )}
            <div className={styles.reviewDetails}>
              <h3 className={styles.reviewTitle}>
                {item.album.title} - {item.album.artist}
              </h3>
              <p>
                <strong>Release Year:</strong>{" "}
                {new Date(item.album.releaseDate).getFullYear()}
              </p>
              <p>
                <strong>Rating:</strong> {item.rating}
              </p>
              <p>
                <strong>Reviewed on:</strong>{" "}
                {new Date(item.createdAt).toLocaleDateString()}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
