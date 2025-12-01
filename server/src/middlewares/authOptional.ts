// middlewares/authOptional.ts
import { jwtHelpers } from '../app/utils/jwtHelper';
import config from '../app/config';
import { CustomPayload } from '../app/interface';
import { User } from '../app/modules/user/user.model';
import { RequestHandler } from 'express';

export const authOptional: RequestHandler = async (req, _res, next) => {
  const token = req.headers.authorization;

  if (!token) {
    req.user = { role: 'guest' };
    return next(); // Guest user
  }

  try {
    const decoded = jwtHelpers.verifyToken(token, config.jwt.accessSecret) as CustomPayload;

    const user = await User.validateUser(decoded.email); // ✅ Only active users
    req.user = {
      ...decoded,
      role: user.role, // in case user role changed
    };
  } catch (err) {
    // token is invalid → treat as guest
    req.user = { role: 'guest' };
  }

  return next(); // ✅ Always call next!
};
