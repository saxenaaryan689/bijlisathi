import mongoose, { Schema, Document } from 'mongoose';

export interface IComplaint extends Document {
  complaintId: string;
  citizenId: mongoose.Types.ObjectId;
  category: string;
  description: string;
  priority: 'CRITICAL' | 'HIGH' | 'NORMAL';
  status: 'SUBMITTED' | 'VERIFIED' | 'CLUSTERED' | 'PRIORITIZED' | 'ASSIGNED' | 'EN_ROUTE' | 'ON_SITE' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  location: {
    type: 'Point';
    coordinates: number[] // [longitude, latitude]
  };
  address: string;
  zone: string;
  circle: string;
  imageUrl?: string;
  aiAnalysis?: any;
  clusterId?: mongoose.Types.ObjectId;
  assignedTechnicianId?: mongoose.Types.ObjectId;
  eta?: Date;
  resolutionNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ComplaintSchema: Schema = new Schema(
  {
    complaintId: { type: String, required: true, unique: true },
    citizenId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: String, required: true },
    description: { type: String, required: true },
    priority: { type: String, enum: ['CRITICAL', 'HIGH', 'NORMAL'], default: 'NORMAL' },
    status: { type: String, enum: ['SUBMITTED', 'VERIFIED', 'CLUSTERED', 'PRIORITIZED', 'ASSIGNED', 'EN_ROUTE', 'ON_SITE', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'], default: 'SUBMITTED' },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }
    },
    address: { type: String },
    zone: { type: String },
    circle: { type: String },
    imageUrl: { type: String },
    aiAnalysis: { type: Schema.Types.Mixed },
    clusterId: { type: mongoose.Schema.Types.ObjectId, ref: 'OutageEvent' },
    assignedTechnicianId: { type: mongoose.Schema.Types.ObjectId, ref: 'Technician' },
    eta: { type: Date },
    resolutionNotes: { type: String }
  },
  { timestamps: true }
);

ComplaintSchema.index({ location: '2dsphere' });
ComplaintSchema.index({ complaintId: 1 });
ComplaintSchema.index({ status: 1 });
ComplaintSchema.index({ clusterId: 1 });

export default mongoose.model<IComplaint>('Complaint', ComplaintSchema);
