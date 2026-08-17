import Complaint, { IComplaint } from '../models/Complaint';
import OutageEvent, { IOutageEvent } from '../models/OutageEvent';

const CLUSTER_RADIUS_KM = 0.5; // 500 meters

export class IntelligenceEngine {
  /**
   * Evaluates a new complaint to see if it belongs to an existing outage cluster,
   * or if it creates a new cluster with nearby unclustered complaints.
   */
  static async clusterComplaint(complaint: IComplaint): Promise<IOutageEvent | null> {
    const [longitude, latitude] = complaint.location.coordinates;

    // 1. Check if it's near an existing OPEN Outage Event
    const existingEvents = await OutageEvent.find({
      status: { $in: ['OPEN', 'ASSIGNED', 'IN_PROGRESS'] },
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [longitude, latitude]
          },
          $maxDistance: CLUSTER_RADIUS_KM * 1000 // meters
        }
      }
    });

    const event = existingEvents[0];
    if (event) {
      // Add to closest existing event
      event.complaintCount += 1;
      event.affectedCustomers += Math.floor(Math.random() * 5) + 1; // Demo: add random customers
      
      // Update Priority if critical
      if (complaint.priority === 'CRITICAL' && event.priority !== 'CRITICAL') {
        event.priority = 'CRITICAL';
      } else if (event.complaintCount > 10 && event.priority === 'NORMAL') {
        event.priority = 'HIGH';
      }

      await event.save();

      complaint.clusterId = event._id as any;
      complaint.status = 'CLUSTERED';
      await complaint.save();

      return event;
    }

    // 2. Check if there are other unclustered SUBMITTED complaints nearby to form a new cluster
    const nearbyComplaints = await Complaint.find({
      _id: { $ne: complaint._id },
      status: { $in: ['SUBMITTED', 'VERIFIED'] },
      clusterId: { $exists: false },
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [longitude, latitude]
          },
          $maxDistance: CLUSTER_RADIUS_KM * 1000 // meters
        }
      }
    });

    if (nearbyComplaints.length >= 2) {
      // Create new Outage Event
      const allComplaints = [complaint, ...nearbyComplaints];
      
      // Calculate center
      const centerLon = allComplaints.reduce((sum, c) => sum + (c?.location?.coordinates?.[0] ?? 0), 0) / allComplaints.length;
      const centerLat = allComplaints.reduce((sum, c) => sum + (c?.location?.coordinates?.[1] ?? 0), 0) / allComplaints.length;

      let highestPriority: 'CRITICAL' | 'HIGH' | 'NORMAL' = 'NORMAL';
      if (allComplaints.some(c => c.priority === 'CRITICAL')) highestPriority = 'CRITICAL';
      else if (allComplaints.some(c => c.priority === 'HIGH') || allComplaints.length >= 5) highestPriority = 'HIGH';

      const newEvent = new OutageEvent({
        eventId: `BS-EVT-${Math.floor(Math.random() * 100000)}`,
        title: `Outage at ${complaint.zone || 'Unknown Zone'}`,
        priority: highestPriority,
        location: { type: 'Point', coordinates: [centerLon, centerLat] },
        affectedArea: `${complaint.zone} cluster`,
        complaintCount: allComplaints.length,
        affectedCustomers: allComplaints.length * 12,
        status: 'OPEN'
      });
      await newEvent.save();

      // Update all complaints
      for (const c of allComplaints) {
        c.clusterId = newEvent._id as any;
        c.status = 'CLUSTERED';
        await c.save();
      }

      return newEvent;
    }

    return null;
  }

  /**
   * Rule-based priority scoring
   */
  static analyzePriority(category: string, description: string, isHazard: boolean = false): { priority: 'CRITICAL' | 'HIGH' | 'NORMAL', score: number, reason: string } {
    const criticalKeywords = ['fire', 'sparking', 'smoke', 'live wire', 'shock', 'hospital', 'blast'];
    const highKeywords = ['transformer', 'pole down', 'area out', 'feeder'];

    let score = 20; // base score
    let reason = 'Routine complaint';
    let priority: 'CRITICAL' | 'HIGH' | 'NORMAL' = 'NORMAL';

    if (isHazard) {
      return { priority: 'CRITICAL', score: 95, reason: 'Reported as physical hazard' };
    }

    const text = (category + ' ' + description).toLowerCase();

    for (const word of criticalKeywords) {
      if (text.includes(word)) {
        return { priority: 'CRITICAL', score: 90, reason: `Critical keyword detected: ${word}` };
      }
    }

    for (const word of highKeywords) {
      if (text.includes(word)) {
        return { priority: 'HIGH', score: 70, reason: `High impact keyword detected: ${word}` };
      }
    }

    if (category === 'Complete Power Outage') {
      score = 45;
      reason = 'Standard outage report';
    }

    return { priority, score, reason };
  }
}
