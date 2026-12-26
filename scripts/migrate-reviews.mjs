import { createClient } from "@supabase/supabase-js";
import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
const projectId = process.env.VITE_FIREBASE_PROJECT_ID;

if (!supabaseUrl || !supabaseKey || !projectId) {
  throw new Error(
    "Set VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, and VITE_FIREBASE_PROJECT_ID in .env.local before migrating."
  );
}

initializeApp({
  credential: applicationDefault(),
  projectId,
});

const supabase = createClient(supabaseUrl, supabaseKey);
const firestore = getFirestore();

let offset = 0;
let total = 0;

while (true) {
  const { data: reviews, error } = await supabase
    .from("reviews")
    .select("id, name, review_date, rating, tag, text")
    .order("id")
    .range(offset, offset + 999);

  if (error) {
    throw new Error(`Could not read Supabase reviews: ${error.message}`);
  }
  if (!reviews.length) break;

  for (let batchOffset = 0; batchOffset < reviews.length; batchOffset += 450) {
    const batch = firestore.batch();
    const chunk = reviews.slice(batchOffset, batchOffset + 450);

    for (const { id, ...review } of chunk) {
      batch.set(firestore.collection("reviews").doc(String(id)), review);
    }

    await batch.commit();
  }

  total += reviews.length;
  offset += reviews.length;
  if (reviews.length < 1000) break;
}

console.log(`Migrated ${total} reviews to Firestore.`);
