const express = require("express");
const app = express();
const apiRoutes = require("./routes");
const {
  errorHandler,
  notFoundHandler,
} = require("./middlewares/error.middleware");
const Database = require("./core/database");
const registerSchemas = require("./core/register-schemas");

// Database setup
const db = Database.getInstance();
registerSchemas(db);

app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({ success: true, message: "Server is healthy" });
});

app.use("/api/v1", apiRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
