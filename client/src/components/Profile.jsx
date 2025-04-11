import { useAuthUser } from "../security/AuthContext";
import { useState, useEffect } from "react";
import { fetchGetWithAuth } from "../security/fetchWithAuth";
import styles from "../style/profile.module.css";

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
    <div className={styles.profilePage}>
      <h2 className={styles.header}>👤 Profile</h2>
      <hr />

      <div className={styles.profileField}>
        <div className={styles.label}>
          <strong>👋 Name:</strong>
        </div>
        <div>{user?.name}</div>
      </div>
      <div className={styles.profileField}>
        <div className={styles.label}>
          <strong>📧 Email:</strong>
        </div>
        <div>{user?.email}</div>
      </div>
      <div className={styles.profileField}>
        <div className={styles.label}>
          <strong>📅 Member since: </strong>
        </div>
        <div>
          {user?.createdAt
            ? new Date(user.createdAt).toLocaleDateString()
            : "Loading..."}
        </div>
      </div>
      <div className={styles.profileField}>
        <div className={styles.label}>
          <strong>📝 First Review: </strong>
        </div>
        <div>
          {firstReviewDate
            ? new Date(firstReviewDate).toLocaleDateString()
            : "No reviews yet"}
        </div>
      </div>
      <div className={styles.profileField}>
        <div className={styles.label}>
          <strong>💿 Albums Reviewed: </strong>
        </div>
        <div>{reviewCount !== null ? reviewCount : "Loading..."}</div>
      </div>
    </div>
  );
}
