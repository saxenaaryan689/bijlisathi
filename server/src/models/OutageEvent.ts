import mongoose, { Schema, Document } from 'mongoose';

export interface IOutageEvent extends Document {
  eventId: string;
  title: string;
  priority: 'CRITICAL' | 'HIGH' | 'NORMAL';
  location: {
    type: 'Point';
    coordinates: number[]; // [longitude, latitude]
  };
  affectedArea: string;
  complaintCount: number;
  affectedCustomers: number;
  status: 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  assignedTechnicianId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const OutageEventSchema: Schema = new Schema(
  {
    eventId: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    priority: { type: String, enum: ['CRITICAL', 'HIGH', 'NORMAL'], default: 'NORMAL' },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }
    },
    affectedArea: { type: String },
    complaintCount: { type: Number, default: 1 },
    affectedCustomers: { type: Number, default: 0 },
    status: { type: String, enum: ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'], default: 'OPEN' },
    assignedTechnicianId: { type: mongoose.Schema.Types.ObjectId, ref: 'Technician' }
  },
  { timestamps: true }
);

OutageEventSchema.index({ location: '2dsphere' });

export default mongoose.model<IOutageEvent>('OutageEvent', OutageEventSchema);
