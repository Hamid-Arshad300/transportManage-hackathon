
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

const STORAGE_KEYS = {
    buses: "safarSaathiBuses",
    bookings: "safarSaathiBookings"
};

export function initializeStorage() {

    if (!localStorage.getItem(STORAGE_KEYS.buses)) {
        localStorage.setItem(
            STORAGE_KEYS.buses,
            JSON.stringify(sampleBuses)
        );
    }

    if (!localStorage.getItem(STORAGE_KEYS.bookings)) {
        localStorage.setItem(
            STORAGE_KEYS.bookings,
            JSON.stringify([])
        );
    }
}

export function getBuses() {
    return JSON.parse(
        localStorage.getItem(STORAGE_KEYS.buses) || "[]"
    );
}

export function getBookings() {
    return JSON.parse(
        localStorage.getItem(STORAGE_KEYS.bookings) || "[]"
    );
}

export function saveBookings(bookings) {
    localStorage.setItem(
        STORAGE_KEYS.bookings,
        JSON.stringify(bookings)
    );
}

export function saveBuses(buses) {
    localStorage.setItem(
        STORAGE_KEYS.buses,
        JSON.stringify(buses)
    );
}
