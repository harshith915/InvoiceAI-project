import mongoose from 'mongoose';

const invoiceSchema = new mongoose.Schema({
  documentType: { type: String, enum: ['Supplier Invoice','Purchase Order','Goods Received Note','Payment Record'], required: true },
  originalFileName: { type: String, required: true, trim: true },
  storedFileName: { type: String, required: true },
  mimeType: { type: String, required: true },
  fileSize: { type: Number, required: true, min: 1 },
  supplierName: { type: String, trim: true, default: 'Pending extraction' },
  invoiceNumber: { type: String, trim: true, default: '' },
  invoiceDate: { type: Date },
  totalAmount: { type: Number, min: 0, default: 0 },
  status: { type: String, enum: ['Review','Approved','Flagged'], default: 'Review' }
}, { timestamps: true });

invoiceSchema.index({ supplierName: 1, invoiceDate: -1 });
invoiceSchema.index({ invoiceNumber: 1 }, { sparse: true });
export default mongoose.model('Invoice', invoiceSchema);
