import User from "../../Model/UserModel.js";
import { asyncHandler, AppError } from "../../middelWares/errorMiddleware.js";
import { validation } from '../../middelWares/validation.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

//=========================Register User====================================
export const registerUser = asyncHandler(async (req, res, next) => {
    const { userName, email, password, phone, address } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return next(new AppError("Email already exists", 400));
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
        userName,
        email,
        password: hashedPassword,
        phone,
        address,
    });

    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN,
    });

    res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
            user: newUser,
            token
        }
    });
});

//=========================Get All Users====================================
export const getUsers = asyncHandler(async (req, res, next) => {
    const users = await User.find().select('-password').sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        data: users
    });
});

//=========================Get User By ID====================================
export const getUserById = asyncHandler(async (req, res, next) => {
    const { id } = req.params;

    const user = await User.findById(id).select('-password');

    if (!user) {
        return next(new AppError("User not found", 404));
    }

    res.status(200).json({
        success: true,
        data: user
    });
});

//=========================Update User====================================
export const updateUser = asyncHandler(async (req, res, next) => {
    const { id } = req.params;
    const { userName, email, phone, address, role, status } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
        id,
        { userName, email, phone, address, role, status },
        { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
        return next(new AppError("User not found", 404));
    }

    res.status(200).json({
        success: true,
        message: 'User updated successfully',
        data: updatedUser
    });
});

//=========================Delete User====================================
export const deleteUser = asyncHandler(async (req, res, next) => {
    const { id } = req.params;

    const deletedUser = await User.findByIdAndDelete(id);

    if (!deletedUser) {
        return next(new AppError("User not found", 404));
    }

    res.status(200).json({
        success: true,
        message: 'User deleted successfully'
    });
});