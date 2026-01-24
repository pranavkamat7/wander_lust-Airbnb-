const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "/public")));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine("ejs", ejsMate);
const ExpressError = require('./utils/ExpressError.js')
app.use(express.urlencoded({ extended: true }));
const session = require("express-session");
const flash = require('connect-flash')


const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
const review = require("./routes/review.js")
const listing = require("./routes/listing.js")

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


const sessionOptions ={
  secret : "mysecretcode",
  resave : false,
  saveUninitialized: true,
  cookie:{
    expires: Date.now() + 7 * 24 * 60 * 60 *1000,
    maxAge : 7 * 24 * 60 * 60 *1000,
    httpOnly: true
  }
}



app.use(session(sessionOptions));
app.use(flash());


app.use((req,res,next)=>{
  res.locals.success = req.flash('success')
  res.locals.error = req.flash('error')
  next()
})


app.use('/listings/:id/reviews',review)
app.use('/listings',listing)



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
