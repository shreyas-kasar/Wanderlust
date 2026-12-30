const express = require("express");
const app = express();
const path = require("path");
const ejs = require("ejs");
const port = 8080;
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
// ---------- Requiring MongoDB Models (Collections) ----------------
const Listing = require("./models/listing.js");
const warpAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const listingSchema = require("./listingSchema.js");

// ---------- Basic EJS Setup ---------------------------------------
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "./views"));

// ---------- Basic EJS - Mate Setup ---------------------------------------
app.engine("ejs", ejsMate);
/* 
=> EJS-MATE

1. It is a package that provides the functionality of { includes of ejs }
2. If we want same HTML code on Every Page Like a. Navbar b. Footer c. SideBar then
    a. We Create The Static Things In BoilerPlate First.
    b. Save That BoilerPlate HTML In
          views -> layouts -> boilerplate.ejs
    c. In that BoilerPlate.ejs file Mention 
          <%- body %>
       " -body " will replace actual dynamic pages on boilerplate.
3. In the views ejs pages ..
    a. Remove all code Expect the " <body> " tag. So body tag will be Included inside boilerplate's <%- body %>
    b. On First Line Mention 
          <% layout("/layouts/boilerplate.ejs") %>
        -> This function will Exprot Entier Body Tag to boilerplate.ejs file.
        -> Always mention boilerplate's file path from ejs directory. Not from current Directory.
*/

// ---------- Setup of JSON Data ---------------------------------------
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ---------- Serving Static Files ---------------------------------------
app.use(express.static(path.join(__dirname, "/public")));
/* 
1. While Linking CSS or JS files to HTML/EJS files Provide The Absolute Path From Public Directory.
  <link rel="stylesheet" href="/css/style.css" />
  a. / -> Home Directory that will Be Public Directory .. Beacuse We Served /public directory for static files
       so Express Will Always Find Statc Files into /public drectory.
  b. css/style.css -> In the Public Directory -> CSS directory -> style.css.
*/

// ---------- MethodOverride Setup ---------------------------------------
app.use(methodOverride("_method"));

// ---------- MongoDB Setup ---------------------------------
const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

async function main() {
  return await mongoose.connect(MONGO_URL);
}

main()
  .then((result) => {
    console.log("Connected To DB");
  })
  .catch((err) => {
    console.log(err);
  });

// ------------- Root Route --------------------------
app.get("/", (req, res) => {
  res.send("Hi I Am Root");
});

// ---------- Intitlization of Database With Sample Data ---------------------------------------
/* -> We are Initializating DB With Sample Data .. Inside { inti } folder there is a data.js file 
That File Stores the Array of Sample Data objects .. Each Object will Represent Single Document In DB.
-> In same Folder There is { index.js } file that will initialize the DB with sample Data.

-> Followed Code shows how Only Single Document is Stored In Collection
*/

// app.get("/testListing", async (req, res) => {
//   let sampleListing = new Listing({
//     title: "My New Villa",
//     description: "By The Beach",
//     price: 1200,
//     location: "Calanguta, Goa",
//     country: "India",
//   });

//   console.log(await sampleListing.save());

//   res.send("Succesful Listing");
// });

// ------------- Request Data Validator MiddleWare --------------------------
// Middleware that check Data in Body of Request is in Correct Format according to our DB Schema Using
// Joi Schema Validator.
// This Middleware is Passed as Argument in Route Handelers.
const validateListing = (req, res, next) => {
  // Extract error Field From .validate() returned Data
  let { error } = listingSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    // If Error is Present Then Throw New Custom Error
    throw new ExpressError(400, errMsg);
  } else {
    // Otherwise Call Next . Callback of Route Handeler.
    next();
  }
};
// ---------- Index Route ---------------------------------------
app.get(
  "/listings",
  warpAsync(async (req, res) => {
    const allListings = await Listing.find({});
    res.render("./listings/index.ejs", { allListings });
  }),
);

// ---------- New Route ---------------------------------------
app.get("/listings/new", (req, res) => {
  res.render("./listings/new.ejs");
});

// ---------- Show Route ---------------------------------------
app.get(
  "/listings/:id",
  warpAsync(async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    res.render("./listings/show.ejs", { listing });
  }),
);

// ---------- Create Route ---------------------------------------
app.post(
  "/listings",
  validateListing,
  warpAsync(async (req, res) => {
    await new Listing(req.body).save();
    /*
  1. Here we Directly Passed The Received request body into Model's Constructor to Create an New Document
     & saved that Document. We passed the Body Object Directly Because It was in Appropriate Formate
     of MongoDB model (Data was in Prefect Schema .. Only KEY:VALUE pairs matters .. Order of Pairs dose
     not matters).
  */
    res.redirect("/listings");
  }),
);

/*
1. { req.body } -> Returns an object of HTTP request Body.
  -> When Form submitted through "GET" method then data is sent through Query Strings { key = value } pair
     through URL. All Sent Data is Visible in URL & It can be Trapped AnyWhere.
  -> So We Sends the Data fo Form through Request Body of "POST" request. When we sents any data bu using
     "POST" request then that data is sent through HTTP REQUEST BODY in the form of JSON object.

2. When in EXPRESS that body is Received .. then Express Middelwhere Parses that JSON data into JS object
   & that JS object is Accessed Through { req.body } property of { req } request object.
*/

// ---------- Edit Route ---------------------------------------
app.get(
  "/listings/:id/edit",
  warpAsync(async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findById(id);

    res.render("./listings/edit.ejs", { listing });
  }),
);

// ---------- Update Route ---------------------------------------
app.put(
  "/listings/:id",
  validateListing,
  warpAsync(async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndUpdate(id, req.body);
    res.redirect(`/listings/${id}`); // Redirecting on Show Route
  }),
);

// ---------- Delete Route ---------------------------------------
app.delete(
  "/listings/:id",
  warpAsync(async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndDelete(id);
    res.redirect("/listings");
  }),
);

// ---------- Error Handeling Middlewares ---------------------------------------
// 1.-> .all() -> Method Will Math All Request To of Any Route On Our Domain
// 2.-> Here it is Used as Error Handeling Middleware. If Request Is Not Matched On Any Route Handeler
//      Upward then At Last It Will Match With This Middleware And It Wll Throw an Custom Error with
//      ststusCode = 404 (code of Page Not Found) and message
// 3. -> Now This Error will Handle By Last Error Handeling MiddleWare.
app.all(/.*/, (req, res, next) => {
  throw new ExpressError(404, "Page Not Exist!");
});
// MiddleWare To Handle Any Error Occured In Any MiddleWare or RouteHandeler
app.use((err, req, res, next) => {
  // First Deconstruct The Error Object.
  let { statusCode = 500, message = "Something Went Wrong" } = err;
  //res.status(statusCode).send(message);
  res.status(statusCode).render("error.ejs", { message });
  console.log(message);
});

// ------------- Strating the Server --------------------------
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

// 02:50:26
