import useReviews from "../hooks/useReviews";

export default function Reviews() {
  const [reviewsItems] = useReviews();

  return (
    <div className="review-list">
      <ul className="list">
        {reviewsItems.map((item) => {
          return (
            <li key={item.id} className="review-item">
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
  );
}
