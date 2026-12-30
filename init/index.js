const mongoose = require("mongoose");
const Listing = require("../models/listing.js");
const initData = require("./data.js");

// ------------- MongoDB Setup ---------------------------------
const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

async function main() {
  return await mongoose.connect(MONGO_URL);
}

main()
  .then(() => {
    console.log("Connected To DB");
  })
  .catch((err) => {
    console.log(err);
  });

// ------------- Initilizing Database -----------------
const initDB = async () => {
  await Listing.deleteMany({}); // Clearing Database First

  const formattedData = initData.data.map((obj) => ({
    ...obj,
    image: obj.image.url,
  }));
  await Listing.insertMany(formattedData);
  console.log("data was initialized");
  mongoose.connection.close();
};

initDB();

/*
how Node.js manages its event loop.

A Node.js script only exits automatically when it has no active tasks or open handles left.

When you run mongoose.connect(...), Mongoose opens a persistent network connection (a TCP socket) to your MongoDB server and keeps it open in a connection pool so it is ready for future queries.

Without mongoose.connection.close(): Even after Listing.insertMany(...) finishes, that open database socket is still sitting in the background waiting for more work. Because there is still an active handle, Node.js keeps the process alive and your terminal stays occupied.

With mongoose.connection.close(): You explicitly tear down that socket. Once it closes, Node.js sees that zero active tasks remain, so it shuts down the process cleanly and gives your terminal prompt back.

This is the exact same reason a standalone MySQL2 script stays open unless you call connection.end().
*/
