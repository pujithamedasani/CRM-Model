const express  = require('express');
const multer   = require('multer');
const path     = require('path');
const fs       = require('fs');
const { v4: uuidv4 }  = require('uuid');
const mime     = require('mime-types');
const { authenticate } = require('../../../../shared/src/middleware/auth');
const { sendSuccess, sendCreated, sendError } = require('../../../../shared/src/utils/response');
const { HTTP_STATUS } = require('../../../../shared/src/constants/statusCodes');

const router     = express.Router();
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, '..', '..', 'uploads');
const MAX_SIZE   = (parseInt(process.env.MAX_FILE_SIZE_MB) || 10) * 1024 * 1024;
const ALLOWED    = (process.env.ALLOWED_FILE_TYPES || 'jpg,jpeg,png,pdf,doc,docx,xls,xlsx').split(',');

const storage = multer.diskStorage({
  destination: (req, _file, cb) => {
    const subDir = req.query.folder || 'general';
    const dir    = path.join(UPLOAD_DIR, subDir);
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${uuidv4()}${ext}`);
  },
});

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase().slice(1);
  if (ALLOWED.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`File type .${ext} is not allowed. Allowed: ${ALLOWED.join(', ')}`), false);
  }
};

const upload = multer({ storage, fileFilter, limits: { fileSize: MAX_SIZE } });

router.post('/upload', authenticate, upload.single('file'), (req, res) => {
  if (!req.file) return sendError(res, 'No file uploaded', HTTP_STATUS.BAD_REQUEST);

  const subDir  = req.query.folder || 'general';
  const fileUrl = `/uploads/${subDir}/${req.file.filename}`;

  sendCreated(res, {
    filename:     req.file.filename,
    originalName: req.file.originalname,
    mimeType:     req.file.mimetype,
    size:         req.file.size,
    url:          fileUrl,
    folder:       subDir,
  }, 'File uploaded successfully');
});

router.post('/upload-multiple', authenticate, upload.array('files', 5), (req, res) => {
  if (!req.files?.length) return sendError(res, 'No files uploaded', HTTP_STATUS.BAD_REQUEST);

  const subDir = req.query.folder || 'general';
  const files  = req.files.map((f) => ({
    filename:     f.filename,
    originalName: f.originalname,
    mimeType:     f.mimetype,
    size:         f.size,
    url:          `/uploads/${subDir}/${f.filename}`,
  }));

  sendCreated(res, files, `${files.length} file(s) uploaded`);
});

router.delete('/:folder/:filename', authenticate, (req, res) => {
  const filePath = path.join(UPLOAD_DIR, req.params.folder, req.params.filename);

  if (!fs.existsSync(filePath)) {
    return sendError(res, 'File not found', HTTP_STATUS.NOT_FOUND);
  }


  if (!filePath.startsWith(UPLOAD_DIR)) {
    return sendError(res, 'Invalid path', HTTP_STATUS.BAD_REQUEST);
  }

  fs.unlinkSync(filePath);
  sendSuccess(res, null, 'File deleted');
});

module.exports = router;
