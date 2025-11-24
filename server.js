const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const routers = require("./routers");
const connectDatabase = require("./helpers/database/connectDatabase");
const customErrorHandler = require("./middlewares/errors/customErrorHandler");
const { globalLimiter } = require("./middlewares/security/rateLimiter");
const path = require("path");
//environment variables
dotenv.config({
    path: "./config/env/config.env"
});
//mongodb connection
connectDatabase();

const app = express();
const PORT = process.env.PORT;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:3000";

app.use(
    cors({
        origin: CLIENT_ORIGIN,
        credentials: true,
        methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    })
);
//express-body middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Global Rate Limiting - Tüm API istekleri için
app.use("/api", globalLimiter);

//routers middleware
app.use("/api", routers);

//static files
app.use(express.static(path.join(__dirname, "public")));

// Global Error Handling Middleware
app.use(customErrorHandler);
app.listen(PORT, () => {
    console.log(`App Started on ${PORT} : ${process.env.NODE_ENV}`);
}); 