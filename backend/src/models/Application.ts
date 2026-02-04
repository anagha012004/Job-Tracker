import mongoose, { Schema, Document } from 'mongoose';
import { IApplication } from '../types';

interface IApplicationDocument extends IApplication, Document {}

const ApplicationSchema: Schema = new Schema({
  company: { type: String, required: true },
  jobTitle: { type: String, required: true },
  url: { type: String },
  date: { type: Date, default: Date.now },
  status: { 
    type: String, 
    enum: ['Applied', 'Interview', 'Rejected', 'Offer'],
    default: 'Applied'
  },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  salaryExpected: { type: Number },
  salaryOffered: { type: Number },
  responseDate: { type: Date },
  notes: { type: String }
});

export default mongoose.model<IApplicationDocument>('Application', ApplicationSchema);