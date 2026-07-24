import { Router } from 'express';
import {
  getAllKegiatan,
  getKegiatanById,
  createKegiatan,
  updateKegiatan,
  deleteKegiatan,
  uploadPosterKegiatan,
} from '../controllers/kegiatanController';
import { authMiddleware } from '../middlewares/authMiddleware';
import { roleMiddleware } from '../middlewares/roleMiddleware';
import { upload } from '../config/upload';

const router = Router();

router.get('/', authMiddleware, getAllKegiatan);
router.get('/:id', authMiddleware, getKegiatanById);
router.post('/', authMiddleware, roleMiddleware('admin', 'operator'), createKegiatan);
router.put('/:id', authMiddleware, roleMiddleware('admin', 'operator'), updateKegiatan);
router.delete('/:id', authMiddleware, roleMiddleware('admin'), deleteKegiatan);
router.post('/:id/upload', authMiddleware, roleMiddleware('admin', 'operator'), upload.single('poster'), uploadPosterKegiatan);

export default router;
