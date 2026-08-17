import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { AlertTriangle, Users, MapPin, Wrench } from 'lucide-react';

// Fix for default leaflet icons not showing in React
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icons
const criticalIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const highIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-orange.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const normalIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const techIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

interface OutageEvent {
  _id: string;
  eventId: string;
  title: string;
  priority: 'CRITICAL' | 'HIGH' | 'NORMAL';
  location: { coordinates: [number, number] };
  affectedArea: string;
  complaintCount: number;
  status: string;
}

interface Technician {
  _id: string;
  name: string;
  location: { coordinates: [number, number] };
  availability: string;
}

export const LiveMap = () => {
  const [outages, setOutages] = useState<OutageEvent[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [outagesRes, techRes] = await Promise.all([
          fetch('http://localhost:5000/api/outages'),
          fetch('http://localhost:5000/api/technicians')
        ]);
        
        if (outagesRes.ok) setOutages(await outagesRes.json());
        if (techRes.ok) setTechnicians(await techRes.json());
      } catch (err) {
        console.error('Failed to fetch map data', err);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  // Default to a central location (Kanpur/Kalyanpur roughly)
  const defaultCenter: [number, number] = [26.4499, 80.3319]; 

  return (
    <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden h-[600px] flex flex-col relative z-0">
      <div className="p-4 border-b border-slate-800 bg-slate-900 flex justify-between items-center z-10">
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <MapPin className="text-cyan-400" />
          Live Outage Map
        </h2>
        <div className="flex gap-4 text-sm font-medium">
          <span className="flex items-center gap-2 text-slate-300"><div className="w-3 h-3 rounded-full bg-red-500"></div> Critical</span>
          <span className="flex items-center gap-2 text-slate-300"><div className="w-3 h-3 rounded-full bg-orange-500"></div> High</span>
          <span className="flex items-center gap-2 text-slate-300"><div className="w-3 h-3 rounded-full bg-green-500"></div> Technician</span>
        </div>
      </div>
      
      <div className="flex-1 relative">
        <MapContainer 
          center={defaultCenter} 
          zoom={12} 
          style={{ height: '100%', width: '100%' }}
          className="z-0"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />
          
          {/* Outage Markers */}
          {outages.map((outage) => {
            const [lon, lat] = outage.location.coordinates;
            let icon = normalIcon;
            if (outage.priority === 'CRITICAL') icon = criticalIcon;
            else if (outage.priority === 'HIGH') icon = highIcon;

            return (
              <Marker key={outage._id} position={[lat, lon]} icon={icon}>
                <Popup>
                  <div className="p-1 custom-popup">
                    <h3 className="font-bold text-slate-900 text-base">{outage.eventId}</h3>
                    <p className="text-sm text-slate-700">{outage.title}</p>
                    <div className="mt-2 text-xs flex items-center gap-1 font-semibold text-red-600">
                      <AlertTriangle className="w-3 h-3" /> Priority: {outage.priority}
                    </div>
                    <div className="mt-1 text-xs flex items-center gap-1 text-slate-600">
                      <Users className="w-3 h-3" /> Complaints Clustered: {outage.complaintCount}
                    </div>
                    <div className="mt-2 text-xs font-bold px-2 py-1 bg-slate-100 rounded inline-block uppercase">
                      Status: {outage.status}
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}

          {/* Technician Markers */}
          {technicians.map((tech) => {
            const [lon, lat] = tech.location.coordinates;
            return (
              <Marker key={tech._id} position={[lat, lon]} icon={techIcon}>
                <Popup>
                  <div className="p-1">
                    <h3 className="font-bold text-slate-900 text-base flex items-center gap-1">
                      <Wrench className="w-4 h-4 text-green-600" /> {tech.name}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1">Status: {tech.availability}</p>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
};
