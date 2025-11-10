import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import { signToken, verifyToken } from "@/app/lib/jwt";
import { NextRequest } from "next/server";

export const loginUser = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new Error("User not found");

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) throw new Error("Invalid password");

  const token = signToken({ id: user.id, role: user.role, email: user.email });
  return { token, user };
};

export const authenticateRequest = (req: NextRequest) => {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) throw new Error("No token provided");

  const token = authHeader.split(" ")[1];
  const payload = verifyToken(token);
  if (!payload) throw new Error("Invalid or expired token");

  return payload as { id: string; role: string; email: string };
};
