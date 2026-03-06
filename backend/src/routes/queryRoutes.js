import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth.js';
import { raiseQuery, getMyQueries, getAllQueries, updateQueryStatus } from '../controllers/queryController.js';
import multer from 'multer';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const storage = multer.diskStorage({
  destination: join(__dirname, '../../uploads'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname),
});
const upload = multer({ storage });

const router = Router();
router.use(protect);
router.post('/', restrictTo('patient'), upload.single('attachment'), raiseQuery);
router.get('/mine', restrictTo('patient'), getMyQueries);
router.get('/all', restrictTo('admin'), getAllQueries);
router.patch('/:id/status', restrictTo('admin'), updateQueryStatus);

export default router;
