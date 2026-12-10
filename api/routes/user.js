const express = require("express");
const router = express.Router();
const userController = require('../controllers/user.js')
const { registerUser, loginUser} = require("../controllers/user.js");
const {verify, verifyAdmin} = require("../auth");

router.post("/register", registerUser);
router.post("/login", loginUser);


router.get("/details", verify, userController.getProfile);
router.patch("/:id/set-as-admin", verify, verifyAdmin, userController.setUserAsAdmin);
router.patch("/update-password", verify, userController.updatePassword);
module.exports = router;
 