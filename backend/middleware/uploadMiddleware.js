const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const uploadsDir = path.join(__dirname, "../uploads");

fs.mkdirSync(uploadsDir, { recursive: true });

const allowedTypes = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp"
};

// Store temporarily in memory for validation
const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1,
    fields: 20
  },

  fileFilter: (req, file, cb) => {
    if (!allowedTypes[file.mimetype]) {
      const error = new Error(
        "Only JPEG, PNG and WebP images are allowed"
      );

      error.status = 400;
      return cb(error);
    }

    cb(null, true);
  }
});

// Validate image file signatures
const isValidImage = (buffer, mimetype) => {
  if (mimetype === "image/jpeg") {
    return buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff;
  }

  if (mimetype === "image/png") {
    return buffer.length >= 8 &&
      buffer.subarray(0, 8).equals(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
      );
  }

  if (mimetype === "image/webp") {
    return buffer.length >= 12 &&
      buffer.toString("ascii", 0, 4) === "RIFF" &&
      buffer.toString("ascii", 8, 12) === "WEBP";
  }

  return false;
};

// Process and save uploaded profile picture
const uploadProfilePicture = (req, res, next) => {
  upload.single("profile_picture")(req, res, async (error) => {
    if (error) {
      if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          message: "Profile picture must not exceed 2 MB"
        });
      }

      return res.status(400).json({
        message: error.message || "Invalid file upload"
      });
    }

    if (!req.file) {
      return next();
    }

    try {
      if (!isValidImage(req.file.buffer, req.file.mimetype)) {
        return res.status(400).json({
          message: "Invalid image file content"
        });
      }

      const extension = allowedTypes[req.file.mimetype];

      const filename =
        crypto.randomUUID() + extension;

      const filePath = path.join(uploadsDir, filename);

      await fs.promises.writeFile(
        filePath,
        req.file.buffer,
        { flag: "wx" }
      );

      req.file.filename = filename;
      req.file.path = filePath;

      delete req.file.buffer;

      next();
    } catch (error) {
      next(error);
    }
  });
};

module.exports = uploadProfilePicture;