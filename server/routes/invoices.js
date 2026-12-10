import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import Invoice from '../models/Invoice.js';

const router = Router();
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'server/uploads'),
    filename: (req, file, cb) => cb(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`)
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['application/pdf','image/jpeg','image/png'];
    cb(allowed.includes(file.mimetype) ? null : new Error('Only PDF, JPG and PNG files are allowed.'), allowed.includes(file.mimetype));
  }
});
const updateSchema = z.object({
  supplierName: z.string().trim().min(1).max(120).optional(),
  invoiceNumber: z.string().trim().max(80).optional(),
  totalAmount: z.coerce.number().min(0).optional(),
  status: z.enum(['Review','Approved','Flagged']).optional()
}).strict();

// REST: list records, create by upload, read one, update, and delete.
router.get('/', async (req, res, next) => {
  try {
    const rows = await Invoice.find().sort({ createdAt: -1 }).limit(100).lean();
    res.status(200).json(rows);
  } catch (error) { next(error); }
});
router.post('/upload', upload.single('document'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'A document file is required.' });
    const type = z.enum(['Supplier Invoice','Purchase Order','Goods Received Note','Payment Record']).safeParse(req.body.documentType);
    if (!type.success) return res.status(400).json({ message: 'Select a valid document type.' });
    const created = await Invoice.create({
      documentType: type.data,
      originalFileName: req.file.originalname,
      storedFileName: req.file.filename,
      mimeType: req.file.mimetype,
      fileSize: req.file.size
    });
    res.status(201).json({ message: 'Document uploaded.', invoice: created });
  } catch (error) { next(error); }
});
router.get('/:id', async (req, res, next) => {
  try {
    const row = await Invoice.findById(req.params.id);
    if (!row) return res.status(404).json({ message: 'Invoice not found.' });
    res.status(200).json(row);
  } catch (error) { next(error); }
});
router.patch('/:id', async (req, res, next) => {
  try {
    const parsed = updateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: 'Invalid invoice fields.', errors: parsed.error.flatten() });
    const row = await Invoice.findByIdAndUpdate(req.params.id, parsed.data, { new: true, runValidators: true });
    if (!row) return res.status(404).json({ message: 'Invoice not found.' });
    res.status(200).json(row);
  } catch (error) { next(error); }
});
router.delete('/:id', async (req, res, next) => {
  try {
    const row = await Invoice.findByIdAndDelete(req.params.id);
    if (!row) return res.status(404).json({ message: 'Invoice not found.' });
    res.status(200).json({ message: 'Invoice record deleted.' });
  } catch (error) { next(error); }
});
export default router;
