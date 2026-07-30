const express = require("express");
const cors = require("cors");

const cricketRoutes = require("./routes/cricket");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("CricketVerse Backend is Running 🚀");
});

app.use("/api/cricket", cricketRoutes);

require("dotenv").config();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});