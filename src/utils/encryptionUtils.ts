import { app } from '../config/config';

// const bcrypt = require('bcrypt');
import bcrypt from "bcrypt";
// const jwt = require('jsonwebtoken');
import jwt from "jsonwebtoken";
const generateHash = async (
  password: string,
  saltRounds: number,
): Promise<string> =>
  new Promise((resolve, reject) => {
    bcrypt.hash(password, saltRounds, (err: any, hash: string) => {
      if (!err) {
        resolve(hash);
      }
      reject(err);
    });
  });

const verifyHash = async (
  password: string,
  hash: string,
): Promise<boolean> =>
  new Promise((resolve, reject) => {
    bcrypt.compare(password, hash, (err: Error, result: boolean) => {
      if (result) {
        resolve(true);
      }
      resolve(false);
    });
  });

const generateCookie = async (key: string, value: string) => {
  const data: { [key: string]: string } = {};
  data[key] = value;
  return await jwt.sign({ data }, app.env.authSecret, {
    expiresIn: app.timers.userCookieExpiry,
  });
};

const verifyCookie = async (token: string): Promise<any> =>
  new Promise(resolve => {
    jwt.verify(
      token,
      app.env.authSecret,
      (err: Error, decoded: any) => {
        if (err) {
          resolve(null);
        } else {
          resolve(decoded);
        }
      },
    );
  });

export { generateHash, verifyHash, generateCookie, verifyCookie };
