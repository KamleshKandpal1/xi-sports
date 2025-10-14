import cookieParser from "cookie-parser";
import express, { urlencoded } from "express";
import cors from "cors";
const app = express();

const allowedOrigins = [
  process.env.CORS_ORIGIN,
  process.env.CORS_ORIGIN_USER,
  process.env.CORS_ORIGIN_ADMIN,
  // process.env.CORS_ORIGIN_MOBILE,
];

app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

app.use(
  express.json({
    limit: "30kb",
  })
);

app.use(
  urlencoded({
    extended: true,
    limit: "30kb",
  })
);

app.use("/public", express.static("public"));
app.use(cookieParser());

// Routing
import userRoutes from "./services/users/user.routes.js";
import teamRoutes from "./services/teams/team.route.js";
import categoryRoutes from "./services/category/catgeory.route.js";
import productRoutes from "./services/products/product.route.js";
import inventoryRoutes from "./services/inventory/inventory.route.js";
import reviewRoutes from "./services/reviews/review.route.js";
import orderRoutes from "./services/orders/order.route.js";
import paymentRoutes from "./services/payment/payment.route.js";
app.use("/api/v1/user", userRoutes);
app.use("/api/v1/team", teamRoutes);
app.use("/api/v1/category", categoryRoutes);
app.use("/api/v1/product", productRoutes);
app.use("/api/v1/inventory", inventoryRoutes);
app.use("/api/v1/review", reviewRoutes);
app.use("/api/v1/order", orderRoutes);
app.use("/api/v1/payment", paymentRoutes);

export { app };
