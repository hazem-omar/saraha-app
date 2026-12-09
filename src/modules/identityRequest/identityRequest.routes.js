import express from "express";

import {
  createRequest,
  getIncomingRequests,
  respondToRequest,
  getRequestStatus,
} from "./identityRequest.controller.js";

import { authenticate } from "../../middlewares/auth.middleware.js";

const router = express.Router();

router.use(authenticate);

router.get("/incoming", getIncomingRequests);

router.post("/:messageId", createRequest);

router.get("/:messageId/status", getRequestStatus);

router.patch("/:requestId/respond", respondToRequest);

export default router;
