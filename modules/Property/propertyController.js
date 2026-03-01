// server/modules/Property/PropertyController.js

import propertyModel, { SaleProperty, RentProperty, StudentProperty } from '../../Model/PropertyModel.js';
import { AppError, asyncHandler } from '../../middelWares/errorMiddleware.js';
import { deleteMultipleImages } from '../../services/cloudinary.js';
import ApiFeatures from '../../utils/apiFeatures.js';


//=====================================get all properties=====================================
export const getAllProperties = asyncHandler(async (req, res, next) =>
{

    const properties = await propertyModel.find({})
        .populate('owner', 'userName email')
        .populate('agent', 'userName email');
        
    if (properties.length === 0)
    {
        return res.status(200).json({
            success: true,
            data: ['No properties found, try again later'],
            message: 'No properties found',
        });
    }

    res.status(200).json({
        success: true,
        count: properties.length,
        data: properties,
        message: 'Properties fetched successfully',
    });
});

//=====================================get property details=====================================

export const getPropertyDetails = asyncHandler(async (req, res, next) =>
{
    const { _id } = req.params;
    const property = await propertyModel.findById(_id)
        .populate('owner', 'userName email phoneNumber')
        .populate('agent', 'userName email phoneNumber')
        .populate('approvedBy', 'userName email');

    if (!property)
    {
        return res.status(200).json({
            success: true,
            data: ['Property not found, try again later'],
            message: 'Property not found',
        });
    }

    await property.incrementViews();

    res.status(200).json({
        success: true,
        data: property,
        message: 'Property details fetched successfully',
    });
});

//=====================================search properties=====================================

export const searchProperties = asyncHandler(async (req, res, next) =>
{
    const apiFeatures = new ApiFeatures(propertyModel.find(), req.query)
        .paginate()
        .filter()
        .sort()
        .limitFields()
        .search();

    const properties = await apiFeatures.mongooseQuery
        .populate('owner', 'userName  email')
        .populate('agent', 'userName email');

    if (!properties.length)
    {
        return res.status(200).json({
            success: true,
            data: ['No properties found with the specified criteria'],
            message: 'No properties found',
        });
    }

    res.status(200).json({
        success: true,
        count: properties.length,
        data: properties,
        message: 'Properties fetched successfully based on search criteria',
    });
});

//=====================================add property=====================================

export const addProperty = asyncHandler(async (req, res, next) =>
{
    const { category, ...propertyData } = req.body;
    const uploadedFiles = req.files;

    // 2. Select the correct Mongoose model based on the category
    let PropertyModel;
    if (category === 'sale') PropertyModel = SaleProperty;
    else if (category === 'rent') PropertyModel = RentProperty;
    else if (category === 'student') PropertyModel = StudentProperty;
    else return next(new AppError('Invalid property category provided.', 400));

    // 3. Ensure the user is authenticated
    if (!req.user || !req.user._id)
    {
        return next(new AppError('Authentication error: User ID is missing.', 401));
    }

    // 4. Map uploaded files to the format required by the Property schema
    const mediaLinks = (uploadedFiles || []).map(file => ({
        publicId: file.filename, // public_id from Cloudinary
        url: file.path,          // secure_url from Cloudinary
        isMain: false
    }));

    // 5. Designate the first uploaded file as the main image/media
    if (mediaLinks.length > 0)
    {
        mediaLinks[0].isMain = true;
    }

    // 6. Create a new property instance with all data
    const newProperty = new PropertyModel({
        ...propertyData,
        owner: req.user._id,
        images: mediaLinks // 'images' is the field name in your schema for all media
    });

    // 7. Save the new property to the database
    await newProperty.save();

    res.status(201).json({
        success: true,
        message: 'Property created successfully.',
        data: newProperty,
    });
});

//=====================================update property=====================================

export const updateProperty = asyncHandler(async (req, res, next) =>
{
    const { id } = req.params;
    const { _id, category, imagesToDelete, ...updateData } = req.body;
    const newFiles = req.files;

    let property = await propertyModel.findById(id);
    if (!property) return next(new AppError('Property not found', 404));

    if (req.user.role !== 'admin' && req.user.role !== 'agent' !== req.user.id.toString())
        return next(new AppError('User is not authorized to update this property', 403));

    let finalImagesList = property.images || [];

    if (Array.isArray(imagesToDelete) && imagesToDelete.length > 0)
    {
        await deleteMultipleImages(imagesToDelete);
        finalImagesList = finalImagesList.filter(img => !imagesToDelete.includes(img.publicId));
    }

    const newlyUploadedImages = (newFiles || []).map(file => ({
        publicId: file.filename,
        url: file.path,
        isMain: false,
    }));

    finalImagesList = [...finalImagesList, ...newlyUploadedImages];

    if (Array.isArray(updateData.images))
    {
        const frontendManagedImages = updateData.images;
        const combinedImages = [];
        const processedIds = new Set();

        newlyUploadedImages.forEach(img =>
        {
            combinedImages.push(img);
            processedIds.add(img.publicId);
        });

        frontendManagedImages.forEach(img =>
        {
            if (img.publicId && !processedIds.has(img.publicId))
            {
                const dbImg = property.images.find(db => db.publicId === img.publicId);
                if (dbImg)
                {
                    combinedImages.push({
                        publicId: img.publicId,
                        url: dbImg.url,
                        isMain: img.isMain || false,
                    });
                }
            }
        });

        finalImagesList = combinedImages;
        delete updateData.images;
    }

    if (finalImagesList.length > 0 && !finalImagesList.some(img => img.isMain))
    {
        finalImagesList[0].isMain = true;
    }
    updateData.images = finalImagesList;

    property = await propertyModel.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
    });

    res.status(200).json({
        success: true,
        data: property,
        message: 'Property updated successfully',
    });
});

//=====================================delete property================================================

export const deleteProperty = asyncHandler(async (req, res, next) =>
{
    const { id } = req.params;
    const property = await propertyModel.findById(id);

    if (!property) return next(new AppError('Property not found', 404));

    if (req.user.role !== 'admin' && req.user.role !== 'agent' !== req.user.id.toString())
        return next(new AppError('User is not authorized to delete this property', 403));

    if (property.images?.length > 0)
    {
        const idsToDelete = property.images.map(img => img.publicId);
        await deleteMultipleImages(idsToDelete);
    }

    await property.deleteOne();

    res.status(200).json({
        success: true,
        message: 'Property deleted successfully',
    });
});

//=====================================get most viewed properties=====================================

// get most viewed properties (for home page)
export const getMostViewedProperties = asyncHandler(async (req, res, next) =>
{
    const properties = await propertyModel.find({})
        .sort({ views: -1 })
        .limit(10)
        .populate('owner', 'userName email')
        .populate('agent', 'userName email');

    if (properties.length === 0)
    {
        return res.status(200).json({
            success: true,
            data: ['No properties found'],
            message: 'No properties found',
        });
    }

    res.status(200).json({
        success: true,
        count: properties.length,
        data: properties,
        message: 'Most viewed properties fetched successfully',
    });
});