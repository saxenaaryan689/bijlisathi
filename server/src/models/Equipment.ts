import mongoose, { Schema, Document } from 'mongoose';

export interface IEquipment extends Document {
  equipmentId: string;
  type: 'TRANSFORMER' | 'POLE' | 'FEEDER' | 'SUBSTATION';
  zone: string;
  circle: string;
  location: {
    type: 'Point';
    coordinates: number[] // [longitude, latitude]
  };
  installationDate: Date;
  lastMaintenance: Date;
  outageCount: number;
  complaintCount: number;
  riskScore: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'ACTIVE' | 'MAINTENANCE' | 'FAILED';
  createdAt: Date;
  updatedAt: Date;
}

const EquipmentSchema: Schema = new Schema(
  {
    equipmentId: { type: String, required: true, unique: true },
    type: { type: String, enum: ['TRANSFORMER', 'POLE', 'FEEDER', 'SUBSTATION'], required: true },
    zone: { type: String, required: true },
    circle: { type: String },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }
    },
    installationDate: { type: Date },
    lastMaintenance: { type: Date },
    outageCount: { type: Number, default: 0 },
    complaintCount: { type: Number, default: 0 },
    riskScore: { type: Number, default: 0 }, // 0 to 100
    riskLevel: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'LOW' },
    status: { type: String, enum: ['ACTIVE', 'MAINTENANCE', 'FAILED'], default: 'ACTIVE' }
  },
  { timestamps: true }
);

EquipmentSchema.index({ location: '2dsphere' });

export default mongoose.model<IEquipment>('Equipment', EquipmentSchema);
