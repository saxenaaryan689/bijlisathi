import { Router } from 'express';
import Complaint from '../models/Complaint';
import OutageEvent from '../models/OutageEvent';
import Technician from '../models/Technician';
import { IntelligenceEngine } from '../services/IntelligenceEngine';
import { DispatchEngine } from '../services/DispatchEngine';

const router = Router();

// --- Complaints ---
router.post('/complaints', async (req, res) => {
  try {
    const { citizenId, category, description, coordinates, address, isHazard } = req.body;
    
    // Analyze Priority
    const aiResult = IntelligenceEngine.analyzePriority(category, description, isHazard);

    const complaint = new Complaint({
      complaintId: `BS-CMP-${Date.now()}`,
      citizenId,
      category,
      description,
      priority: aiResult.priority,
      status: 'SUBMITTED',
      location: { type: 'Point', coordinates },
      address,
      aiAnalysis: aiResult
    });
    
    await complaint.save();

    // Try clustering
    const event = await IntelligenceEngine.clusterComplaint(complaint);
    
    res.status(201).json({ complaint, eventCreated: !!event, event });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create complaint' });
  }
});

router.get('/complaints', async (req, res) => {
  const complaints = await Complaint.find().sort({ createdAt: -1 }).limit(100);
  res.json(complaints);
});

// --- Outages ---
router.get('/outages', async (req, res) => {
  const outages = await OutageEvent.find().sort({ createdAt: -1 });
  res.json(outages);
});

router.get('/outages/:id', async (req, res) => {
  const outage = await OutageEvent.findById(req.params.id);
  res.json(outage);
});

router.patch('/outages/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const outage = await OutageEvent.findById(req.params.id);
    if (!outage) return res.status(404).json({ error: 'Outage not found' });

    outage.status = status;
    await outage.save();

    // Cascading updates
    if (status === 'RESOLVED') {
      if (outage.assignedTechnicianId) {
        const tech = await Technician.findById(outage.assignedTechnicianId);
        if (tech) {
          tech.availability = 'AVAILABLE';
          tech.currentTaskId = undefined;
          tech.completedTasks = (tech.completedTasks || 0) + 1;
          await tech.save();
        }
      }
      // Resolve all complaints associated with this outage
      await Complaint.updateMany(
        { clusterId: outage._id },
        { status: 'RESOLVED', resolutionNotes: 'Resolved by technician' }
      );
    } else if (status === 'IN_PROGRESS') {
      await Complaint.updateMany(
        { clusterId: outage._id },
        { status: 'IN_PROGRESS' }
      );
    }

    res.json({ message: `Outage status updated to ${status}`, outage });
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update status' });
  }
});

// --- Technicians ---
router.get('/technicians', async (req, res) => {
  const techs = await Technician.find();
  res.json(techs);
});

router.get('/technicians/:techId/active-task', async (req, res) => {
  try {
    const tech = await Technician.findOne({ technicianId: req.params.techId });
    if (!tech) return res.status(404).json({ error: 'Technician not found' });

    if (!tech.currentTaskId) {
      return res.json({ activeTask: null, technician: tech });
    }

    const task = await OutageEvent.findById(tech.currentTaskId);
    res.json({ activeTask: task, technician: tech });
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch active task' });
  }
});

router.post('/technicians/dispatch', async (req, res) => {
  try {
    const { eventId } = req.body;
    const event = await OutageEvent.findById(eventId);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    const tech = await DispatchEngine.findBestTechnician(event);
    if (tech) {
      tech.availability = 'ON_DUTY';
      tech.currentTaskId = event._id as any;
      await tech.save();
      
      event.assignedTechnicianId = tech._id as any;
      event.status = 'ASSIGNED';
      await event.save();
      
      res.json({ message: 'Technician dispatched', tech, event });
    } else {
      res.status(400).json({ error: 'No technicians available' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Dispatch failed' });
  }
});

export default router;
