import express from "express";
import authRouter from "./router/auth.mjs";
import taskRouter from "./router/task.mjs";
import commentRouter from "./router/comment.mjs";
import { config } from "./config.mjs";
import { connectDB } from "./db/database.mjs";
import cors from "cors";

const app = express();

app.use(express.json());
app.use(cors());

app.use("/auth", authRouter);
app.use("/tasks", taskRouter);
app.use("/comments", commentRouter);

app.use((req, res, next) => {
  res.sendStatus(404);
});

connectDB()
  .then(() => {
    app.listen(config.host.port, () => {
      console.log("서버 실행중!");
    });
  })
  .catch(console.error);
