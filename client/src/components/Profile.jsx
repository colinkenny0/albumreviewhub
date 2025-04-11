import { useAuthUser } from "../security/AuthContext";
import { useState, useEffect } from "react";
import { fetchGetWithAuth } from "../security/fetchWithAuth";
import "../style/profile.css";

export default function Profile() {
  const { user } = useAuthUser();
  const [firstReviewDate, setFirstReviewDate] = useState(null);
  const [reviewCount, setReviewCount] = useState(null);

  useEffect(() => {
    async function fetchProfileData() {
      const firstReviewData = await fetchGetWithAuth(
        `${process.env.REACT_APP_API_URL}/reviews/first`
      );
      if (firstReviewData.firstReviewDate) {
        setFirstReviewDate(firstReviewData.firstReviewDate);
      }
      const countData = await fetchGetWithAuth(
        `${process.env.REACT_APP_API_URL}/reviews/count`
      );
      if (countData.reviewCount !== undefined) {
        setReviewCount(countData.reviewCount);
      }
    }

    fetchProfileData();
  }, []);

  return (
    <div>
      <h2>👤 Profile</h2>
      <hr />

      <div>
        <p>
          <strong>Name:</strong> {user?.name}
        </p>
      </div>
      <div>
        <p>
          <strong>📧 Email:</strong> {user?.email}
        </p>
      </div>
      <div>
        <p>
          <strong>📅 Member since: </strong>
          {user?.createdAt
            ? new Date(user.createdAt).toLocaleDateString()
            : "Loading..."}
        </p>
      </div>
      <div>
        <p>
          <strong>📝 First Review: </strong>
          {firstReviewDate
            ? new Date(firstReviewDate).toLocaleDateString()
            : "No reviews yet"}
        </p>
      </div>
      <div>
        <p>
          <strong>💿 Albums Reviewed: </strong>
          {reviewCount !== null ? reviewCount : "Loading..."}
        </p>
      </div>
    </div>
  );
}
