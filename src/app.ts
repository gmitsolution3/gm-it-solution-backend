import cors from "cors";
import express from "express";
import errorHandler from "./middlewares/error.middleware";
import router from "./routes";

const app = express();

const allowedOrigins = [
  "https://www.gmitsolution.net",
  "https://www.gmgroupbd.com",
  "http://localhost:5173",
  "http://localhost:3000",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      callback(new Error("Not allowed by CORS"));
    },
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS",
    allowedHeaders: "Content-Type, Authorization",
    credentials: true,
  }),
);

app.use(express.json());

app.use("/api/v1", router);

app.use(errorHandler);

export default app;
