
import {
    db,
    doc,
    getDoc,
    setDoc
} from "./firebase.js";

const sampleBuses = [
    {
        id: "BUS101",
        name: "City Express",
        driverId: "demo-driver",
        type: "Local",
        stops: [
            "Gulshan-e-Iqbal",
            "NIPA",
            "University Road",
            "Saddar"
        ],
        time: "10:30",
        fare: 100,
        capacity: 20
    },
    {
        id: "BUS102",
        name: "Green City Bus",
        driverId: "demo-driver",
        type: "Local",
        stops: [
            "Gulshan-e-Iqbal",
            "NIPA",
            "Saddar",
            "Tower"
        ],
        time: "11:00",
        fare: 80,
        capacity: 20
    },
    {
        id: "BUS103",
        name: "Karachi Metro Express",
        driverId: "demo-driver",
        type: "Local",
        stops: [
            "Malir",
            "NIPA",
            "Gulshan-e-Iqbal",
            "Saddar"
        ],
        time: "12:00",
        fare: 120,
        capacity: 20
    },
    {
        id: "BUS201",
        name: "Intercity Express",
        driverId: "demo-driver",
        type: "Intercity",
        stops: ["Karachi", "Hyderabad"],
        time: "14:00",
        fare: 1000,
        capacity: 30
    }
];

export async function ensureSampleBuses() {
    for (const bus of sampleBuses) {
        const busRef = doc(db, "buses", bus.id);
        const busSnapshot = await getDoc(busRef);

        if (!busSnapshot.exists()) {
            await setDoc(busRef, {
                ...bus,
                availableSeats: bus.capacity,
                isDemo: true,
                createdAt: new Date().toISOString()
            });
        }
    }
}
