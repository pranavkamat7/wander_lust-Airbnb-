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
      const registeredUser = await User.register(newUser, password);
      req.login(registeredUser, (err, next) => {
        if (err) {
          return next(err);
        }

        req.flash("success", "Welcome to Wanderlust!");
        res.redirect("/listings");
      });
    } catch (e) {
      req.flash("error", e.message);
      res.redirect("/signup");
    }
  }),
);

router.post(
  "/login",
  passport.authenticate("local", {
    failureRedirect: "/login",
    failureFlash: true,
  }),
  async (req, res) => {
    req.flash("success", "Welcome back!!");
    res.redirect("/listings");
  },
);

router.get("/logout", (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    req.flash("success", "Logged you out!");
    res.redirect("/login");
  });
});
module.exports = router;
