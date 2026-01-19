const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listing");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require('./utils/wrapAsync')
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "/public")));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine("ejs", ejsMate);
const ExpressError = require('./utils/ExpressError.js')
app.use(express.urlencoded({ extended: true }));
const {listingSchema} = require("./schema.js");
const {reviewSchema} = require("./schema.js");
const { required } = require("joi");
const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
const Review = require('./models/reviews');
const reviews = require("./models/reviews");

main()
  .then(() => {
    console.log("Connection Successfull!");
  })
  .catch((err) => console.log(err));

async function main() {
  await mongoose.connect(MONGO_URL);
}

app.get("/", (req, res) => {
  res.redirect("/listings");
});


const validateListing = (req,res,next)=>{
let {error} = listingSchema.validate(req.body);
    if(error){
        let errMsg =  error.details.map((e)=>(e.message)).join(',')
        throw new ExpressError(400,errMsg)
    }
    else{
        next();
    }
}

const validateReview = (req,res,next)=>{
let {error} = reviewSchema.validate(req.body);
    if(error){
        let errMsg =  error.details.map((e)=>(e.message)).join(',')
        throw new ExpressError(400,errMsg)
    }
    else{
        next();
    }
}


app.get("/listings", wrapAsync(async (req, res) => {
  const allListing = await Listing.find({});

  res.render("listings/index.ejs", { allListing });
}));

app.get("/listings/new", (req, res) => {
  res.render("listings/new.ejs");
});

app.post("/listings",validateListing,wrapAsync(async (req, res, next) => {
    if(!req.body.listing){
        throw new ExpressError(400,"Please send valid data")
    }
    const listing = new Listing(req.body.listing);
    await listing.save();
    res.redirect("/listings");
}));

app.get("/listings/:id", wrapAsync(async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id).populate("reviews");
  res.render("listings/show.ejs", { listing });
}));

app.get("/listings/:id/edit", wrapAsync(async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  res.render("listings/edit.ejs", { listing });
}));

app.put("/listings/:id",validateListing, wrapAsync(async (req, res) => {

  let { id } = req.params;
  await Listing.findByIdAndUpdate(id, { ...req.body.listing });
  res.redirect(`/listings/${id}`);
}));

app.delete("/listings/:id", wrapAsync(async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndDelete(id);
  res.redirect(`/listings`);
}));



app.post('/listings/:id/reviews',validateReview,wrapAsync( async(req,res)=>{
  let listing = await Listing.findById(req.params.id)
  let newReview = new Review(req.body.review)
  listing.reviews.push(newReview)
  await newReview.save()
  await listing.save()
  res.redirect(`/listings/${req.params.id}`)
  console.log('Review Saved!!')

}))

app.delete('/listings/:id/reviews/:reviewId', async(req,res)=>{
  let {id , reviewId} = req.params;
  await Listing.findByIdAndUpdate(id,{$pull: {reviews: reviewId}})
  await Review.findByIdAndDelete(reviewId);
  res.redirect(`/listings/${id}`)

})

app.all(/.*/,(req,res,next)=>{
    next(new ExpressError(404,"Page Not Found!!"))
})
app.use((err, req, res, next) => {
  let {statusCode=500, message="Something Went Wrong!"} = err  ;
  res.status(statusCode).render("error.ejs",{err})
  
});


app.listen("8080", () => {
  console.log("server is listening");
});
