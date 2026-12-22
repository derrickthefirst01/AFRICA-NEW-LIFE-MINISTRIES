const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');

const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Please choose an image to upload.');

  res.status(201).json({
    message: 'Image uploaded.',
    url: `/uploads/${req.file.filename}`,
    filename: req.file.filename,
    size: req.file.size,
  });
});

module.exports = { uploadImage };
