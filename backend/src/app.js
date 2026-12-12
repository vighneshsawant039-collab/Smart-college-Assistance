import express from "express";
import cors from 'cors';

import healthroutes from "./routes/health.route.js"

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/health",healthroutes);

app.get("/", (req , res) => {
    res.send("application running succesfull");
});

export default app;
