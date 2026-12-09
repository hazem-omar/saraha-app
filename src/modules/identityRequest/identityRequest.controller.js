import {
  createIdentityRequest,
  getIncomingIdentityRequests,
  respondToIdentityRequest,
  getIdentityRequestStatus,
} from "./identityRequest.service.js";

import {
  messageIdSchema,
  requestIdSchema,
  respondRequestSchema,
} from "./identityRequest.validation.js";

export const createRequest = async (req, res) => {
  try {
    const { error, value } = messageIdSchema.validate(req.params);

    if (error) {
      return res.status(400).json({
        status: "fail",
        message: "Invalid message ID",
      });
    }

    const request = await createIdentityRequest(req.user._id, value.messageId);

    return res.status(201).json({
      status: "success",
      message: "Identity request sent successfully",
      data: { request },
    });
  } catch (error) {
    console.error("Create Identity Request Error:", error);

    return res.status(error.statusCode || 500).json({
      status: "error",
      message: error.message || "Internal server error",
    });
  }
};

export const getIncomingRequests = async (req, res) => {
  try {
    const requests = await getIncomingIdentityRequests(req.user._id);

    return res.status(200).json({
      status: "success",
      results: requests.length,
      data: { requests },
    });
  } catch (error) {
    console.error("Get Incoming Requests Error:", error);

    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
};

export const respondToRequest = async (req, res) => {
  try {
    const { error: paramsError, value: paramsValue } = requestIdSchema.validate(
      req.params,
    );

    if (paramsError) {
      return res.status(400).json({
        status: "fail",
        message: "Invalid request ID",
      });
    }

    const { error, value } = respondRequestSchema.validate(req.body);

    if (error) {
      return res.status(400).json({
        status: "fail",
        message: error.details[0].message,
      });
    }

    const result = await respondToIdentityRequest(
      req.user._id,
      paramsValue.requestId,
      value.status,
    );

    return res.status(200).json({
      status: "success",
      message: `Identity request ${value.status} successfully`,
      data: result,
    });
  } catch (error) {
    console.error("Respond to Identity Request Error:", error);

    return res.status(error.statusCode || 500).json({
      status: "error",
      message: error.message || "Internal server error",
    });
  }
};

export const getRequestStatus = async (req, res) => {
  try {
    const { error, value } = messageIdSchema.validate(req.params);

    if (error) {
      return res.status(400).json({
        status: "fail",
        message: "Invalid message ID",
      });
    }

    const request = await getIdentityRequestStatus(
      req.user._id,
      value.messageId,
    );

    return res.status(200).json({
      status: "success",
      data: { request },
    });
  } catch (error) {
    console.error("Get Identity Request Status Error:", error);

    return res.status(error.statusCode || 500).json({
      status: "error",
      message: error.message || "Internal server error",
    });
  }
};
