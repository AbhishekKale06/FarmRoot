import jwt from "jsonwebtoken";
import dbConfig from "@/middlewares/db.config";
import User from "@/models/User";

type TokenPayload = {
  id: string;
  email?: string;
  role?: "admin" | "farmer" | "user";
};

type VerifiedUser = {
  _id: string;
  email?: string;
  role: "admin" | "farmer" | "user";
  isApproved: boolean;
};

export async function verifyToken(token: string): Promise<VerifiedUser | null> {
  if (!token) return null;

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as TokenPayload;

    if (!payload?.id) return null;

    if (payload.id === "admin") {
      return {
        _id: "admin",
        email: process.env.ADMIN_EMAIL,
        role: "admin",
        isApproved: true,
      };
    }

    await dbConfig();
    const user = await User.findById(payload.id)
      .select("_id email role isApproved")
      .lean<VerifiedUser | null>();

    if (!user) return null;

    if (user.role === "farmer" && !user.isApproved) return null;

    return user;
  } catch {
    return null;
  }
}
