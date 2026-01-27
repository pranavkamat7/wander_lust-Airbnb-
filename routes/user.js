const express = require("express");
const router = express.Router({ mergeParams: true });
const User = require("../models/user");
const wrapAsync = require("../utils/wrapAsync");
const passport = require("passport");

router.get("/signup", (req, res) => {
  res.render("users/signup");
});
router.get("/login", (req, res) => {
  res.render("users/login");
});

router.post(
  "/signup",
  wrapAsync(async (req, res) => {
    try {
      let { email, password, username } = req.body;
      let newUser = new User({
        email: email,
        username: username,
      });
      await User.register(newUser, password);
      req.flash("success", "Welcome to Wanderlust!");
      res.redirect("/listings");
    } catch (e) {
        req.flash("error", e.message);
        res.redirect("/signup");
    }
  }),
);


router.post('/login',passport.authenticate("local",{failureRedirect:'/login',failureFlash:true}),async(req,res)=>{
    req.flash('success',"Welcome back!!")
    res.redirect("/listings")
})

module.exports = router;
