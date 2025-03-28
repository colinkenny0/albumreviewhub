import useReviews from "../hooks/useReviews";

export default function Reviews() {
  const [reviewsItems] = useReviews();

  return (
    <div className="review-list">
      <ul className="list">
        {reviewsItems.map((item) => {
          return (
            <li key={item.id} className="review-item">
              <span className="itemRating">{item.rating}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
