require('dotenv').config();
const mongoose = require("mongoose");
const dburl=process.env.DB_URL;
mongoose.connect(dburl);

mongoose.connection.on("connected", () => {
  console.log("Connected to database");
});

mongoose.connection.on("error", (err) => {
  console.log("Connection Error: ", err);
  process.exit(1); // Optional: exit process on connection error
});
module.exports = mongoose;
