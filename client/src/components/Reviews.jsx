import useReviews from "../hooks/useReviews";
import { useNavigate } from "react-router-dom";

export default function Reviews() {
  const [reviewsItems] = useReviews();
  const navigate = useNavigate();

  return (
    <div>
      <h2>Your Reviews:</h2>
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
