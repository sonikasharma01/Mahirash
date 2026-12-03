import { Router } from "express";
import { body, validationResult } from "express-validator";
import Subscriber from "../models/Subscriber.js";

const router = Router();

router.post("/",
  body("email").isEmail().normalizeEmail().withMessage("Enter a valid email address."),
  async (req, res, next) => {
    const result = validationResult(req);
    if (!result.isEmpty()) return res.status(400).json({ message: result.array()[0].msg });
    try {
      await Subscriber.updateOne({ email: req.body.email }, { $setOnInsert: { email: req.body.email } }, { upsert: true });
      return res.status(201).json({ message: "You're on the list. Keep an eye on your inbox." });
    } catch (error) { return next(error); }
  }
);

export default router;
