import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useReviews from "../hooks/useReviews";
import { fetchGetWithAuth } from "../security/fetchWithAuth";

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
    <div>
      <h2>
        {reviewCount === null
          ? "Loading..."
          : reviewCount === 0
          ? "No Reviews Yet"
          : "Your Reviews:"}
      </h2>
      <div className="review-list">
        <ul className="list">
          {reviewsItems.map((item) => {
            return (
              <li
                key={item.id}
                className="review-item"
                onClick={() => navigate(`review/${item.id}`)}
                style={{
                  cursor: "pointer",
                  textDecoration: "underline",
                  color: "blue",
                }}
              >
                <h3>
                  {item.album.title} - {item.album.artist}
                </h3>
                <div className="review-details">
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
            );
          })}
        </ul>
      </div>
    </div>
  );
}
