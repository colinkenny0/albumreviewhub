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
    <div className={styles.container}>
      <h2 className={styles.header}>
        {reviewCount === null ? (
          "Loading..."
        ) : reviewCount === 0 ? (
          "No Reviews Yet"
        ) : (
          <>
            💿 Your Reviews{" "}
            <span className={styles.reviewCount}>({reviewCount})</span>
          </>
        )}
      </h2>

      <ul className={styles.list}>
        {reviewsItems.map((item) => (
          <li
            key={item.id}
            className={styles.reviewItem}
            onClick={() => navigate(`review/${item.id}`)}
          >
            <div className={styles.card}>
              <img
                src={item.album.medImage || "/default-album.jpg"}
                srcSet={
                  item.album.smallImage &&
                  item.album.medImage &&
                  item.album.largeImage
                    ? `${item.album.smallImage} 480w, ${item.album.medImage} 800w, ${item.album.largeImage} 1200w`
                    : undefined
                }
                sizes="(max-width: 600px) 100vw, (max-width: 1024px) 50vw, 300px"
                alt={`${item.album.title} album cover`}
                className={`${styles.albumImage} ${
                  item.album.medImage ? "" : styles.defaultImage
                }`}
              />

              <div className={styles.overlay}>
                <h3 className={styles.title}>{item.album.title}</h3>
                <p className={styles.artist}>{item.album.artist}</p>
                <p className={styles.rating}>⭐ {item.rating}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
