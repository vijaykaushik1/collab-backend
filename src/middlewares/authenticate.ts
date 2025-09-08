import express from "express";
import httpStatusCodes from "http-status-codes";

import { app } from "../config/config";
import userService from "../api/v1/services/user.service";
import apiResponse from "../utils/apiResponse";
import { verifyCookie } from "../utils/encryptionUtils";
import { extractCookieFromRequest } from "../utils/apiUtils";

/**
 * Route authentication middleware to verify a token
 *
 * @param {object} req
 * @param {object} res
 * @param {function} next
 *
 */

export default async (
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) => {
  if (req.originalUrl !== '/' && app.authorizationIgnorePath.indexOf(`${req.originalUrl}`) === -1) {
    const authorizationHeader = extractCookieFromRequest(req, "currentUser");

    if (authorizationHeader && authorizationHeader.startsWith("Bearer ")) {
      const jwtFromBearer = authorizationHeader.split(" ");

      const decoded = await verifyCookie(jwtFromBearer[1]);
      if (decoded) {
        const user = await userService.getUserById(decoded.data["userId"]);
        if (user) {
          // @ts-ignore
          req.currentUser = user;
        } else {
          apiResponse.error(res, httpStatusCodes.UNAUTHORIZED);
          return;
        }
      } else {
        apiResponse.error(res, httpStatusCodes.UNAUTHORIZED);
        return;
      }
    } else if (
      authorizationHeader &&
      !authorizationHeader.startsWith("Bearer ")
    ) {
      const decoded = await verifyCookie(authorizationHeader);
      if (decoded) {
        const user = await userService.getUserById(decoded.data["userId"]);
        if (user) {
          // @ts-ignore
          req.currentUser = user;
        } else {
          apiResponse.error(res, httpStatusCodes.UNAUTHORIZED);
          return;
        }
      } else {
        apiResponse.error(res, httpStatusCodes.UNAUTHORIZED);
        return;
      }
    } else {
      apiResponse.error(res, httpStatusCodes.FORBIDDEN);
      return;
    }
  }

  next();
};
