const express = require("express");
const router = express.Router()
const wrapAsync = require('../utils/wrapAsync')
const Listing = require("../models/listing");
const {listingSchema} = require("../schema.js");
const ExpressError = require('../utils/ExpressError.js')
const {isLoggedIn} =  require('../middleware.js')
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


router.get("/", wrapAsync(async (req, res) => {
  const allListing = await Listing.find({});
  res.render("listings/index.ejs", { allListing });
}));


router.get("/new",isLoggedIn,(req, res) => {
  res.render("listings/new.ejs");
});


router.post("/",isLoggedIn,validateListing,wrapAsync(async (req, res, next) => {
    if(!req.body.listing){
        throw new ExpressError(400,"Please send valid data")
    }
    const listing = new Listing(req.body.listing);
    await listing.save();
    req.flash('success',"New listing created!")
    res.redirect("/listings");
}));


router.get("/:id", wrapAsync(async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id).populate("reviews");
  if(!listing){
    req.flash('error',"Listing does not exists!")
    res.redirect("/listings");
  }else{
    res.render("listings/show.ejs", { listing });
  }
  
}));


router.get("/:id/edit",isLoggedIn, wrapAsync(async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if(!listing){
    req.flash('error',"Listing does not exists!")
    res.redirect("/listings");
  }else{
    res.render("listings/edit.ejs", { listing });
  }
  
}));


router.put("/:id",isLoggedIn,validateListing, wrapAsync(async (req, res) => {

  let { id } = req.params;
  await Listing.findByIdAndUpdate(id, { ...req.body.listing });
  req.flash('success',"Listing updated!")
  res.redirect(`/listings/${id}`);
}));


router.delete("/:id",isLoggedIn, wrapAsync(async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndDelete(id);
  req.flash('success',"Listing Deleted!")
  res.redirect(`/listings`);
}));



module.exports = router