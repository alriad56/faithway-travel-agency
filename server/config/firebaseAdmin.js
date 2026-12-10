
import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { readFileSync } from "node:fs";

const serviceAccount = JSON.parse(
  readFileSync(
    new URL("../serviceAccountKey.json", import.meta.url),
    "utf8"
  )
);

const firebaseAdmin = getApps().length
  ? getApps()[0]
  : initializeApp({
      credential: cert(serviceAccount),
    });

export const adminAuth = getAuth(firebaseAdmin);
