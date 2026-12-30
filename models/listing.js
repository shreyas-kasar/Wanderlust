const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ListingSchema = new Schema({
  title: {
    type: String,
    required: true,
  },

  image: {
    type: String,

    // Default Constraint Works When Feild is Undefined
    default:
      "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80",

    // Set will work when field is Empty String
    set: (v) =>
      v === ""
        ? "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80"
        : v,
  },

  description: String,
  price: Number,
  location: String,
  country: String,
});

const Listing = new mongoose.model("Listing", ListingSchema);
module.exports = Listing;
