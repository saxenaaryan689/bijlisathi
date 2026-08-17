import mongoose, { Schema, Document } from 'mongoose';

export interface ITechnician extends Document {
  technicianId: string;
  userId: mongoose.Types.ObjectId;
  name: string;
  phone: string;
  zone: string;
  circle: string;
  skills: string[];
  location: {
    type: 'Point';
    coordinates: number[] // [longitude, latitude]
  };
  availability: 'AVAILABLE' | 'UNAVAILABLE' | 'ON_DUTY';
  currentTaskId?: mongoose.Types.ObjectId | undefined;
  completedTasks: number;
  rating: number;
  createdAt: Date;
  updatedAt: Date;
}

const TechnicianSchema: Schema = new Schema(
  {
    technicianId: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    phone: { type: String },
    zone: { type: String },
    circle: { type: String },
    skills: { type: [String], default: [] },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }
    },
    availability: { type: String, enum: ['AVAILABLE', 'UNAVAILABLE', 'ON_DUTY'], default: 'AVAILABLE' },
    currentTaskId: { type: mongoose.Schema.Types.ObjectId, ref: 'OutageEvent' },
    completedTasks: { type: Number, default: 0 },
    rating: { type: Number, default: 5.0 }
  },
  { timestamps: true }
);

TechnicianSchema.index({ location: '2dsphere' });

export default mongoose.model<ITechnician>('Technician', TechnicianSchema);
