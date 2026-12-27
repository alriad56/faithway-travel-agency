
import { getDB } from "../config/db.js";

export const verifyRole = (allowedRoles) => {
  return async (req, res, next) => {
    try {
      const db = getDB();

      const user = await db.collection("users").findOne({
        uid: req.user.uid
      });

      if (!user) {
        return res.status(404).json({
          message: "User not found"
        });
      }

      if (!allowedRoles.includes(user.role)) {
        return res.status(403).json({
          message: "Access denied"
        });
      }

      if (
        user.role === "employee" &&
        user.status !== "active"
      ) {
        return res.status(403).json({
          message: "Your employee account is inactive"
        });
      }

      next();

    } catch (error) {
      console.log(error);

      res.status(500).json({
        message: "Role verification failed"
      });
    }
  };
};
