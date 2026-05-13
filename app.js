require("dotenv").config();
const express = require("express");
const cors = require("cors");

const PORT = process.env.PORT;

const app = express();

app.get("/", (req, res) => {
  res.json({ success: true, message: "Virtual Event Manager is Live!"});
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});

