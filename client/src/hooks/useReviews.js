import { useState, useEffect } from "react";
import { fetchGetWithAuth } from "../security/fetchWithAuth";

export default function useReviews() {
  const [reviewsItems, setReviewsItems] = useState([]);

  useEffect(() => {
    async function getReviewsFromApi() {
      const reviews = await fetchGetWithAuth(
        `${process.env.REACT_APP_API_URL}/reviews`
      );
      setReviewsItems(reviews);
    }
    getReviewsFromApi();
  }, []);

  return [reviewsItems, setReviewsItems];
}
