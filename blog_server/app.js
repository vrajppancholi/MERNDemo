require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const db = require("./db");
const app = express();
const userRoute = require("./routes/users_api");

app.use(bodyParser.json());
app.use(cors());
app.use("/api/user", userRoute);
// http://localhost:5000/api/user/adduser

const port = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("welcome to new life");
});
app.listen(port, () => {
  console.log(`hello server ${port}`);
});
