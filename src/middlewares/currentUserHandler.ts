/**
 * This middleware differentiate from the authenticate one
 * because is called after the authentication to retrieve
 * the jwt token stored in the cookie. This is useful to be
 * exported in a shared library
 */
import { Request, Response } from "express";
export interface ICurrentUserPayload {
  id: string;
  email: string;
  active: boolean;
  role: string;
  firstName: string;
  middleName: string;
  lastName: string;
}

/**
 * An interface representing the custom Express request object.
 */
export interface ICustomExpressRequest extends Request {
  currentUser?: ICurrentUserPayload;
}

export default interface IController {
  (req: ICustomExpressRequest, res: Response): void;
}
