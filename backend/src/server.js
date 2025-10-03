import dotenv from "dotenv";
import { app } from "./app.js";
import connectDB from "./config/index.db.js";

dotenv.config({
  path: "./.env",
});

app.get("/", (req, res) => {
  res.send("Api working fine");
});

connectDB()
  .then(() => {
    app.listen(process.env.PORT || 3456, () => {
      console.log(`Server is running at http://localhost:${process.env.PORT}`);
    });
    app.on("error", () => {
      console.log("Error !!", error);
      throw error;
    });
  })
  .catch((error) => {
    console.log("MongoDB connection failed !!", error);
  });
