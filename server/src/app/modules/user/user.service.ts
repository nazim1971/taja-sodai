import QueryBuilder from "../../builder/queryBuilder";
import config from "../../config";
import { StatusFullError } from "../../error/StatusFullError";
import { CustomPayload } from "../../interface";
import { httpStatus } from "../../interface/httpStatus";
import { ensureNotExists } from "../../utils/ensureNotExists";
import { ensureExists } from "../../utils/isExist";
import { jwtHelpers } from "../../utils/jwtHelper";
import { UserRole, UserStatus } from "./user.constant";
import { TUser } from "./user.interface";
import { User } from "./user.model";

//Create a account with role USER
const createUser = async (payload: TUser) => {
  const user = await User.isUserExists(payload?.email);
  ensureNotExists(user, "User Already Exist", httpStatus.CONFLICT);
  const sanitizedPayload = {
    ...payload,
    role: "USER",
  };
  const data = await User.create(sanitizedPayload);
  const { _id, name, email } = data;
  return { _id, name, email };
};

//Get login user profile data
const getMyProfile = async (payload: CustomPayload) => {
  const userData = await User.findOne({
    email: payload?.email,
    status: "ACTIVE",
  }).select("-password");

  ensureExists(userData, "User not found!");
  return userData;
};

//Update login user profile info
const updateProfile = async (
  id: string,
  payload: { name: string; image: string; contactNumber?: string }
): Promise<{
  accessToken: string;
  refreshToken: string;
  user: {
    _id: string;
    name: string;
    email: string;
    role: string;
    image?: string;
    contactNumber?: string;
  };
}> => {
  const user = await User.findOneAndUpdate(
    { _id: id, status: "ACTIVE" },
    payload,
    { new: true }
  ).select("_id name email role image contactNumber");
  ensureExists(user, "User not found!");

  const tokenPayload = {
    email: user.email,
    role: user.role,
    image: user.image,
    name: user.name,
  };

  const accessToken = jwtHelpers.generateToken(
    tokenPayload,
    config.jwt.accessSecret,
    config.jwt.accessExpiresIn
  );
  const refreshToken = jwtHelpers.generateToken(
    tokenPayload,
    config.jwt.refreshSecret,
    config.jwt.refreshExpiresIn
  );
  return {
    accessToken,
    refreshToken,
    user: {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    image: user.image,
    contactNumber: user.contactNumber,
  },
  };
};

//Get all users
const getAllUsers = async (query: Record<string, unknown>) => {
  const userQuery = User.find().select("-password");
  const queryBuilder = new QueryBuilder<TUser>(userQuery, query)
    .search(["name", "email"]) // searchable fields
    .filter()
    .sort()
    .paginate()
    .fields();

  const users = await queryBuilder.modelQuery;
  const meta = await queryBuilder.countTotal();
  return {
    meta,
    data: users,
  };
};

//Get a single user
const getSingleUser = async (id: string): Promise<TUser | null> => {
  const result = await User.findOne({ _id: id }).select(
    "-password"
  );
   ensureExists(result, "User not found");
    if (result.status === "BLOCKED") {
    throw new StatusFullError(
      false,
      "FORBIDDEN",
      httpStatus.FORBIDDEN,
      "User is blocked!"
    );
  }
  return result;
};

//Update user status
const updateStatus = async (
  userId: string,
  payload: { status: UserStatus; role: UserRole }
) => {
  const result = await User.findByIdAndUpdate(
    userId,
    payload,
    { new: true } // Return the updated document
  ).select('-password');
  ensureExists(result, "User not found!");

  return result;
};

export const UserService = {
  createUser,
  getMyProfile,
  updateProfile,
  getAllUsers,
  getSingleUser,
  updateStatus,
};
