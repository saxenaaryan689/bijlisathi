import Technician, { ITechnician } from '../models/Technician';
import { IOutageEvent } from '../models/OutageEvent';

export class DispatchEngine {
  /**
   * Finds the best technician for a given outage event using distance, skills, and workload.
   */
  static async findBestTechnician(event: IOutageEvent): Promise<ITechnician | null> {
    const [lon, lat] = event.location.coordinates;
    if (lon === undefined || lat === undefined) return null;
    const requiredSkill = event.priority === 'CRITICAL' ? 'HT_LINE' : 'LT_LINE'; // Simplistic mapping

    // Find available technicians within a reasonable radius (e.g. 10km), sorted by distance
    const candidates = await Technician.find({
      availability: 'AVAILABLE',
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [lon, lat]
          },
          $maxDistance: 10000 // 10 km
        }
      }
    });

    if (candidates.length === 0) return null;

    // Score them
    let bestTech: ITechnician | null = null;
    let highestScore = -1;

    for (const tech of candidates) {
      let score = 100;
      
      // Calculate basic geographic distance proxy (for scoring)
      const tLon = tech.location.coordinates[0];
      const tLat = tech.location.coordinates[1];
      if (tLon === undefined || tLat === undefined) continue;

      const distanceApprox = Math.sqrt(Math.pow(tLon - lon, 2) + Math.pow(tLat - lat, 2)) * 111; // approx km

      score -= (distanceApprox * 5); // penalty for distance

      if (tech.skills.includes(requiredSkill)) {
        score += 20; // bonus for having the required skill
      }

      if (tech.rating >= 4.5) {
        score += 10;
      }

      if (score > highestScore) {
        highestScore = score;
        bestTech = tech;
      }
    }

    return bestTech;
  }
}
