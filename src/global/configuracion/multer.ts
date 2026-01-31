import multer from 'multer';
import fs from 'fs';
import path from 'path';

const UPLOAD_DIR = path.resolve(__dirname, '..', '..', 'uploads');

// asegurar carpeta para los documentos
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    cb(null, UPLOAD_DIR);
  },
  filename: function (_req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${unique}-${file.originalname}`);
  }
});

export const upload = multer({
  storage,
  limits: {
    fileSize: 20 * 1024 * 1024 // es 10MB (se lo puedo modificar el tamañio si tengo problema puedo poner más no olividar)
  },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf') return cb(null, true);
    return cb(new Error('Sólo se permiten PDFs'));
  }
});
