import express from "express";
import adminRoutes from "./routes/admin.routes";
import authRoutes from "./routes/auth/auth.routes";
import propertyRoutes from "./routes/posts/pots.routes";
import roomRoutes from "./routes/room.routes";
import { errorHandler } from "./middleware/error.middleware";

const app = express();

app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/rooms", roomRoutes);

app.get("/", (_req, res) => {
  res.send("hello Express + Typescript");
});

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});
app.use(errorHandler);

export default app;
