
import { createContext, useEffect, useState } from "react";
import API_URL from "../api/api";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile
} from "firebase/auth";

import { auth } from "../firebase/firebase.config";
import API_URL from "../api/api";
export const AuthContext = createContext(null);

const googleProvider = new GoogleAuthProvider();

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [dbUser, setDbUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (currentUser) {
        try {
          const idToken = await currentUser.getIdToken();

          const response = await fetch(
            `${API_URL}/api/auth/sync`,
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${idToken}`,
                "Content-Type": "application/json"
              }
            }
          );

          if (!response.ok) {
            throw new Error("User sync failed");
          }

          const data = await response.json();

          setDbUser(data.user);
          console.log("MongoDB User:", data.user);

        } catch (error) {
          console.log(error.message);
          setDbUser(null);
        }

      } else {
        setDbUser(null);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Google Login
  const googleSignIn = () => {
    return signInWithPopup(auth, googleProvider);
  };

  // Email and Password Registration
  const registerUser = async (name, email, password, phone, role) => {
    const result = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    await updateProfile(result.user, {
      displayName: name
    });

    const idToken = await result.user.getIdToken();

    const response = await fetch(
      `${API_URL}/api/auth/register`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${idToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          phone,
          role
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      await signOut(auth);
      throw new Error(data.message || "Registration failed");
    }

    setDbUser(data.user);

    return data;
  };

  // Email and Password Login
  const emailSignIn = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  // Logout
  const logout = () => {
    return signOut(auth);
  };

  const authInfo = {
    user,
    dbUser,
    loading,
    googleSignIn,
    registerUser,
    emailSignIn,
    logout
  };

  return (
    <AuthContext.Provider value={authInfo}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
