
import {
    initializeStorage,
    getBuses,
    getBookings,
    saveBuses
} from "./storage.js";

// ==========================================
// GLOBAL VARIABLES
// ==========================================

const currentDriver = {
    id: "shared-driver",
    name: "Driver"
};

const ALERT_KEY = "safarSaathiRouteAlerts";

// ==========================================
// DISPLAY DRIVER DASHBOARD
// ==========================================

function showDriverDashboard() {

    document.getElementById("driverWelcome").textContent =
        "Welcome to Driver Portal";

    showDriverData();
}

// ==========================================
// ADD BUS
// ==========================================

function addBus() {

    const name = document.getElementById("busName").value.trim();

    const type = document.getElementById("busType").value;

    const stopsInput = document.getElementById("busStops").value.trim();

    const time = document.getElementById("busTime").value;

    const fareInput = document.getElementById("busFare").value;

    const capacityInput = document.getElementById("busCapacity").value;

    const fare = Number(fareInput);

    const capacity = Number(capacityInput);

    // VALIDATION

    if (!name || !stopsInput || !time || !fareInput || !capacityInput) {

        alert("Please fill in all bus details.");

        return;
    }

    const stops = stopsInput.split(",")
        .map(stop => stop.trim())
        .filter(Boolean);

    if (stops.length < 2) {

        alert("Please enter at least two stops.");

        return;
    }

    if (
        !Number.isFinite(fare) ||
        fare <= 0 ||
        !Number.isInteger(capacity) ||
        capacity <= 0
    ) {

        alert("Please enter a valid fare and seat capacity.");

        return;
    }

    // GET EXISTING BUSES

    const buses = getBuses();

    // CREATE NEW BUS

    const newBus = {

        id: "BUS" + Date.now(),

        name: name,

        driverId: currentDriver.id,

        type: type,

        stops: stops,

        time: time,

        fare: fare,

        capacity: capacity

    };

    // SAVE BUS

    buses.push(newBus);

    saveBuses(buses);

    alert("Bus added successfully!");

    // CLEAR FORM

    document.getElementById("busName").value = "";
    document.getElementById("busStops").value = "";
    document.getElementById("busTime").value = "";
    document.getElementById("busFare").value = "";
    document.getElementById("busCapacity").value = "";

    // REFRESH DASHBOARD

    showDriverData();
}

// ==========================================
// DISPLAY BUSES AND BOOKINGS
// ==========================================

function showDriverData() {

    const buses = getBuses();

    const bookings = getBookings();

    // All buses are shared in this public prototype.
    // Include older sample buses as well.

    const myBuses = buses;

    const myBusIds = myBuses.map(bus => bus.id);

    const myBookings = bookings.filter(booking =>
        myBusIds.includes(booking.busId)
    );

    const myBusesContainer =
        document.getElementById("myBuses");

    const bookingsContainer =
        document.getElementById("driverBookings");

    myBusesContainer.innerHTML = "";

    bookingsContainer.innerHTML = "";

    // ======================================
    // DISPLAY ALL BUSES
    // ======================================

    if (myBuses.length === 0) {

        myBusesContainer.innerHTML =
            "<p>No buses have been added yet.</p>";

    } else {

        myBuses.forEach(bus => {

            const confirmedBookings = bookings.filter(booking =>
                booking.busId === bus.id &&
                booking.status === "Confirmed"
            );

            const availableSeats =
                Number(bus.capacity) - confirmedBookings.length;

            const card = document.createElement("div");

            card.className = "bus-card";

            card.innerHTML = `
                <h3>${escapeHTML(bus.name)}</h3>

                <p><strong>Bus ID:</strong>
                    ${escapeHTML(bus.id)}
                </p>

                <p><strong>Type:</strong>
                    ${escapeHTML(bus.type)}
                </p>

                <p><strong>Route:</strong>
                    ${escapeHTML((bus.stops || []).join(" → "))}
                </p>

                <p><strong>Departure:</strong>
                    ${escapeHTML(bus.time)}
                </p>

                <p><strong>Fare:</strong>
                    Rs. ${Number(bus.fare)}
                </p>

                <p><strong>Total Seats:</strong>
                    ${Number(bus.capacity)}
                </p>

                <p><strong>Booked Seats:</strong>
                    ${confirmedBookings.length}
                </p>

                <p><strong>Available Seats:</strong>
                    ${availableSeats}
                </p>
            `;

            myBusesContainer.appendChild(card);

        });

    }

    // ======================================
    // DISPLAY PASSENGER BOOKINGS
    // ======================================

    if (myBookings.length === 0) {

        bookingsContainer.innerHTML =
            "<p>No passengers have booked any buses yet.</p>";

    } else {

        myBookings.forEach(booking => {

            const card = document.createElement("div");

            card.className = "booking-card";

            card.innerHTML = `
                <h3>${escapeHTML(booking.busName)}</h3>

                <p><strong>Booking ID:</strong>
                    ${escapeHTML(booking.id)}
                </p>

                <p><strong>Passenger:</strong>
                    ${escapeHTML(booking.passengerName)}
                </p>

                <p><strong>Phone:</strong>
                    ${escapeHTML(booking.passengerPhone)}
                </p>

                <p><strong>Route:</strong>
                    ${escapeHTML((booking.route || []).join(" → "))}
                </p>

                <p><strong>Seat:</strong>
                    ${escapeHTML(booking.seat)}
                </p>

                <p><strong>Fare:</strong>
                    Rs. ${Number(booking.fare)}
                </p>

                <p><strong>Status:</strong>
                    ${escapeHTML(booking.status)}
                </p>
            `;

            bookingsContainer.appendChild(card);

        });

    }

    // DISPLAY ADMIN ALERTS

    showDriverAlerts();
}

// ==========================================
// DISPLAY ADMIN ROUTE ALERTS
// ==========================================

function showDriverAlerts() {

    const container =
        document.getElementById("driverAlerts");

    const alerts = JSON.parse(
        localStorage.getItem(ALERT_KEY) || "[]"
    );

    const relevantAlerts = alerts.filter(alert =>
        alert.status === "Open"
    );

    container.innerHTML = "";

    if (relevantAlerts.length === 0) {

        container.innerHTML =
            "<p>No new route alerts.</p>";

        return;
    }

    relevantAlerts.forEach(alert => {

        const card = document.createElement("div");

        card.className = "booking-card";

        card.innerHTML = `
            <h3>High Passenger Demand</h3>

            <p><strong>Route:</strong>
                ${escapeHTML(alert.from)}
                →
                ${escapeHTML(alert.to)}
            </p>

            <p><strong>Passengers:</strong>
                ${Number(alert.passengerCount)}
            </p>

            <p>${escapeHTML(alert.message)}</p>
        `;

        // SHOW AVAILABLE BUSES

        const buses = getBuses();

        buses.forEach(bus => {

            const button = document.createElement("button");

            button.className = "btn";

            button.textContent = "Offer " + bus.name;

            button.style.margin = "8px";

            button.addEventListener("click", () => {

                acceptRouteAlert(alert.id, bus.id);

            });

            card.appendChild(button);

        });

        container.appendChild(card);

    });

}

// ==========================================
// ACCEPT ADMIN ROUTE ALERT
// ==========================================

function acceptRouteAlert(alertId, busId) {

    const alerts = JSON.parse(
        localStorage.getItem(ALERT_KEY) || "[]"
    );

    const alertItem = alerts.find(alert =>
        alert.id === alertId
    );

    const bus = getBuses().find(item =>
        item.id === busId
    );

    if (!alertItem || !bus) {

        alert("Alert or bus not found.");

        return;
    }

    if (alertItem.status !== "Open") {

        alert("This alert has already been accepted.");

        return;
    }

    const bookings = getBookings();

    const occupiedSeats = bookings.filter(booking =>
        booking.busId === bus.id &&
        booking.status === "Confirmed"
    ).length;

    if (occupiedSeats >= Number(bus.capacity)) {

        alert("This bus has no available seats.");

        return;
    }

    // CHECK ROUTE

    const busStops = (bus.stops || []).map(stop =>
        stop.toLowerCase()
    );

    const busStart = busStops.indexOf(
        alertItem.from.toLowerCase()
    );

    const busEnd = busStops.indexOf(
        alertItem.to.toLowerCase()
    );

    if (
        busStart === -1 ||
        busEnd === -1 ||
        busStart >= busEnd
    ) {

        alert(
            "This bus does not serve the required route in the correct order."
        );

        return;
    }

    // ACCEPT ALERT

    alertItem.status = "Accepted";

    alertItem.acceptedBy = currentDriver.id;

    alertItem.acceptedBusId = bus.id;

    localStorage.setItem(
        ALERT_KEY,
        JSON.stringify(alerts)
    );

    alert("You have accepted the route request!");

    showDriverAlerts();
}

// ==========================================
// HTML ESCAPE HELPER
// ==========================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, character => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"

    })[character]);

}

// ==========================================
// CONNECT HTML BUTTON
// ==========================================

window.addBus = addBus;

// ==========================================
// INITIALIZE DRIVER PORTAL
// ==========================================

initializeStorage();

showDriverDashboard();
