//Create a userRouter
const express = require("express");
const router = express.Router();

//import depedencies, data entities, and jwt_secret
const zod = require("zod");
const { User, Account } = require("../db");
const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config");

//create a zod parser to verify the signup body sent via POST request
const signupBody = zod.object({
  username: zod.string().email(),
  password: zod.string(),
  firstName: zod.string(),
  lastName: zod.string(),
});

router.post("/signup", async (req, res) => {
  //first check if the signup body(req.body) is correct
  const { success } = signupBody.safeParse(req.body);
  if (!success) {
    return res.status(411).json({
      msg: "Email already taken/Incorrect inputs",
    });
  }

  //then check if the user already exits
  const existingUser = await User.findOne({
    username: req.body.username,
  });
  if (existingUser) {
    return res.status(411).json({
      msg: "Email already taken/Incorrect inputs",
    });
  }

  //if all goes well, proceed to create the user
  const user = await User.create({
    username: req.body.username,
    password: req.body.password,
    firstName: req.body.firstName,
    lastName: req.body.lastName,
  });
  //get the userId created implicitly by mongoDB to sign jwt token
  const userId = user._id;

  //--------Create new Account-------------
  await Account.create({
    userId,
    balance: 1 + Math.random() * 10000,
  });
  //--------------------------------------

  //sign the jwt token
  const token = jwt.sign(
    {
      userId,
    },
    JWT_SECRET
  );

  res.status(200).json({
    msg: "User created successfully",
    token,
  });
});

//-------------------------------------------------------------------------------------------------

//create a zod parser to verify the signin body sent via GET request
const signinBody = zod.object({
  username: zod.string().email(),
  password: zod.string(),
});

router.post("/signin", async (req, res) => {
  //first check if the signin  body is correct
  const { success } = signinBody.safeParse(req.body);
  if (!success) {
    return res.status(411).json({
      msg: "Incorrect inputs",
    });
  }

  //then check is user exists with the given password
  const userExist = await User.findOne({
    username: req.body.username,
    password: req.body.password,
  });

  //now if the user doesn not exist send an error message
  if (!userExist) {
    return res.status(411).json({
      msg: "Error while logging in",
    });
  }

  //else sign a token and return it
  const token = jwt.sign(
    {
      userId: userExist._id,
    },
    JWT_SECRET
  );

  res.status(200).json({
    token,
  });
});

//---------------------------------------------------------------------------------------------------------------------------------------

const { authMiddleware } = require("../middleware");

const updateBody = zod.object({
  password: zod.string().optional(),
  firstName: zod.string().optional(),
  lastName: zod.string().optional(),
});

router.put("/update", authMiddleware, async (req, res, next) => {
  const { success } = updateBody.safeParse(req.body);
  if (!success) {
    res.status(411).json({
      msg: "Error while updating infomation",
    });
  }

  await User.updateOne(
    {
      _id: req.userId,
    },
    req.body
  );

  res.status(200).json({
    msg: "Updated successfully",
  });
});

//-----------------------------------------------------------------------------------------------------------------------------------

//make a route for searching by first or lastname
router.get('/search', async(req, res) => {
    const filter = req.query.filter || "";

    const matchingUsers = await User.find({
        $or: [
            { firstName: { $regex: filter, $options: "i" } },
            { lastName:  { $regex: filter, $options: "i" } }
        ]
    });
    
    res.status(200).json({
        users: matchingUsers.map(user => ({
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            _id: user._id
        }))
    });
});

router.get("/me", async (req, res) => {
    const userId = req.query.userId;

    if (!userId) return res.status(400).json({ msg: "UserId required" });

    const user = await User.findById(userId);

    if (!user) return res.status(404).json({ msg: "User not found" });

    res.json({
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username
    });
});




module.exports = router;
