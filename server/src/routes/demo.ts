import { Router } from 'express';
import mongoose from 'mongoose';
import Complaint from '../models/Complaint';
import OutageEvent from '../models/OutageEvent';
import Technician from '../models/Technician';
import { IntelligenceEngine } from '../services/IntelligenceEngine';
import { DispatchEngine } from '../services/DispatchEngine';

const router = Router();

// 1. Simulate 100 Citizen Reports
router.post('/simulate-reports', async (req, res) => {
  try {
    const complaints = [];
    for (let i = 1; i <= 100; i++) {
      complaints.push({
        complaintId: `BS-CMP-SIM-${Date.now()}-${i}`,
        citizenId: new mongoose.Types.ObjectId(), // dummy ID
        category: 'Complete Power Outage',
        description: 'Power cut since 2 hours in Demo simulation',
        priority: 'HIGH',
        status: 'SUBMITTED',
        location: {
          type: 'Point',
          coordinates: [80.2870 + (Math.random() - 0.5) * 0.005, 26.4950 + (Math.random() - 0.5) * 0.005]
        },
        address: `Kalyanpur House ${i}`,
        zone: 'Kalyanpur'
      });
    }

    await Complaint.insertMany(complaints);
    res.json({ message: '100 reports simulated successfully', count: 100 });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to simulate reports' });
  }
});

// 2. Run AI Clustering
router.post('/run-clustering', async (req, res) => {
  try {
    const unclustered = await Complaint.find({ status: 'SUBMITTED', clusterId: { $exists: false } });
    
    let eventsCreated = 0;
    for (const complaint of unclustered) {
      const event = await IntelligenceEngine.clusterComplaint(complaint);
      if (event) {
        eventsCreated++;
      }
    }
    
    res.json({ message: 'AI Clustering completed', processed: unclustered.length, eventsCreated });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to run clustering' });
  }
});

// 3. Auto Dispatch Technician
router.post('/auto-dispatch', async (req, res) => {
  try {
    const event = await OutageEvent.findOne({ status: 'OPEN' }).sort({ createdAt: -1 });
    if (!event) return res.status(404).json({ error: 'No open events found' });

    const tech = await DispatchEngine.findBestTechnician(event);
    if (tech) {
      tech.availability = 'ON_DUTY';
      tech.currentTaskId = event._id as any;
      await tech.save();
      
      event.assignedTechnicianId = tech._id as any;
      event.status = 'ASSIGNED';
      await event.save();
      
      // Update all complaints in this cluster to ASSIGNED
      await Complaint.updateMany(
        { clusterId: event._id },
        { status: 'ASSIGNED', assignedTechnicianId: tech._id }
      );
      
      res.json({ message: 'Technician dispatched', tech, event });
    } else {
      res.status(400).json({ error: 'No technicians available' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Dispatch failed' });
  }
});

// 4. Simulate Repair Workflow (Resolve)
router.post('/resolve-event', async (req, res) => {
  try {
    const event = await OutageEvent.findOne({ status: 'ASSIGNED' }).sort({ createdAt: -1 });
    if (!event) return res.status(404).json({ error: 'No assigned events found' });

    event.status = 'RESOLVED';
    await event.save();

    if (event.assignedTechnicianId) {
      const tech = await Technician.findById(event.assignedTechnicianId);
      if (tech) {
        tech.availability = 'AVAILABLE';
        tech.currentTaskId = undefined;
        tech.completedTasks = (tech.completedTasks || 0) + 1;
        await tech.save();
      }
    }

    await Complaint.updateMany(
      { clusterId: event._id },
      { status: 'RESOLVED', resolutionNotes: 'Resolved during Demo Mode' }
    );

    res.json({ message: 'Event resolved successfully', event });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Resolution failed' });
  }
});

export default router;
