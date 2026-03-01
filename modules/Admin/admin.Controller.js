import Agency from "../../Model/AgencyModel.js";
import User from "../../Model/UserModel.js";
import { asyncHandler, AppError } from "../../middelWares/errorMiddleware.js";
import { validation } from "../../middelWares/validation.js";

//====================admin dashbord==============//=>>>

//=========================git all Agency====================================
export const gitAgencys = async (req, res, next) => {
  //   const { id } = req.user;
  //   console.log(id);

  //   //==chech user ==>
  //   const checkUser = await User.findById(id);
  //   if (checkUser !== "admin") return next(new AppError("User not Admin", 404));

  //======get all agency ===>
  const { id } = req.params;

  const agency = await Agency.findById(id);
  if (!agency) return next(new AppError("Agency not found", 404));

  res.status(200).json({
    success: true,
    data: agency,
    message: "Agency fetched successfully",
  });
};



