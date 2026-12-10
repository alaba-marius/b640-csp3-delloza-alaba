require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_STRING)
  .then(() => console.log("Connected to MongoDB Atlas"))
  .catch(err => {
    console.error("MongoDB connection error:", err.message);
  });

// Mount route files here, e.g.:
app.use("/users", require("./routes/user"));

app.use("/products", require("./routes/product"));
app.use("/cart", require("./routes/cart"));
app.use("/orders", require("./routes/order"));

// const PORT = process.env.PORT || 4000;

// if (require.main === module) {
//   app.listen(PORT, () => {
//     console.log(`Server running on port ${PORT}`);
//   });
// }

module.exports = { app, mongoose };