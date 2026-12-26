import { initializeApp } from "firebase/app";
import {
  collection,
  doc,
  getDocs,
  getFirestore,
  orderBy,
  query,
  runTransaction,
  addDoc,
} from "firebase/firestore";

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const missingConfig = Object.entries(config)
  .filter(([, value]) => !value)
  .map(([key]) => key);

if (missingConfig.length) {
  throw new Error(`Missing Firebase configuration: ${missingConfig.join(", ")}`);
}

const app = initializeApp(config);
const db = getFirestore(app);

export async function fetchReviews() {
  const snapshot = await getDocs(
    query(collection(db, "reviews"), orderBy("review_date", "desc"))
  );
  return snapshot.docs.map((review) => ({
    ...review.data(),
    id: review.id,
  }));
}

export async function createReview(review) {
  const reference = await addDoc(collection(db, "reviews"), review);
  return { ...review, id: reference.id };
}

export async function getNextEnquiryId() {
  const counterRef = doc(db, "counters", "enquiries");
  const count = await runTransaction(db, async (transaction) => {
    const counter = await transaction.get(counterRef);
    if (!counter.exists()) {
      throw new Error(
        'Firestore counter "counters/enquiries" is missing; create it with the last assigned count.'
      );
    }

    const nextCount = counter.data().count + 1;
    transaction.update(counterRef, { count: nextCount });
    return nextCount;
  });

  const now = new Date();
  const month = now.toLocaleString("en-US", { month: "short" }).toUpperCase();
  const year = String(now.getFullYear()).slice(-2);
  return `PPM-${month}${year}-${count}`;
}
