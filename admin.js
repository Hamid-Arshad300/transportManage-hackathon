
import {
    initializeStorage,
    getBuses,
    getBookings
} from "./storage.js";

// ==========================================
// ADMIN SETTINGS
// DEMO LOGIN ONLY
// ==========================================

const ADMIN_EMAIL = "admin@safar-saathi.com";
const ADMIN_PASSWORD = "Admin123!";

const ADMIN_SESSION_KEY = "safarSaathiAdminLoggedIn";
const ALERT_KEY = "safarSaathiRouteAlerts";

const HIGH_DEMAND_LIMIT = 80;

// ==========================================
// ADMIN LOGIN
// ==========================================

function adminLoginUser() {

    const email = document.getElementById("adminEmail")
        .value.trim().toLowerCase();

    const password = document.getElementById("adminPassword")
        .value;

    if (!email || !password) {
        alert("Please enter email and password.");
        return;
    }

    if (
        email !== ADMIN_EMAIL ||
        password !== ADMIN_PASSWORD
    ) {
        alert("Access denied! Only the authorized admin can login.");
        return;
    }

    localStorage.setItem(ADMIN_SESSION_KEY, "true");

    showAdminDashboard();

    alert("Admin login successful!");
}

// ==========================================
// ADMIN LOGOUT
// ==========================================

function adminLogout() {

    localStorage.removeItem(ADMIN_SESSION_KEY);

    document.getElementById("adminDashboard").hidden = true;
    document.getElementById("adminLogin").hidden = false;
    document.getElementById("logoutButton").hidden = true;

}

// ==========================================
// SHOW ADMIN DASHBOARD
// ==========================================

function showAdminDashboard() {

    document.getElementById("adminLogin").hidden = true;
    document.getElementById("adminDashboard").hidden = false;
    document.getElementById("logoutButton").hidden = false;

    initializeStorage();

    showAnalytics();
    showAllBookings();
    showAdminAlerts();

}

// ==========================================
// GET ALERTS
// ==========================================

function getAlerts() {

    return JSON.parse(
        localStorage.getItem(ALERT_KEY) || "[]"
    );

}

// ==========================================
// ANALYZE BUS DEMAND
// ==========================================

function showAnalytics() {

    const buses = getBuses();

    const bookings = getBookings();

    const confirmedBookings = bookings.filter(
        booking => booking.status === "Confirmed"
    );

    // Update dashboard statistics

    document.getElementById("totalBuses").textContent =
        buses.length;

    document.getElementById("totalBookings").textContent =
        confirmedBookings.length;

    // Guest bookings do not require passenger accounts.
    document.getElementById("totalPassengers").textContent =
        new Set(confirmedBookings.map(booking =>
            booking.passengerPhone
        ).filter(Boolean)).size;

    const analytics = document.getElementById("analytics");

    if (buses.length === 0) {

        analytics.innerHTML = "<p>No buses registered yet.</p>";

        document.getElementById("highDemandRoutes").textContent = "0";

        return;
    }

    let highDemandCount = 0;

    analytics.innerHTML = buses.map(bus => {

        const busBookings = confirmedBookings.filter(
            booking => booking.busId === bus.id
        );

        const capacity = Number(bus.capacity) || 0;

        const bookedSeats = busBookings.length;

        const availableSeats = Math.max(
            0,
            capacity - bookedSeats
        );

        const percentage = capacity > 0
            ? Math.min(100, (bookedSeats / capacity) * 100)
            : 0;

        const isHighDemand =
            capacity > 0 &&
            percentage >= HIGH_DEMAND_LIMIT;

        if (isHighDemand) {
            highDemandCount++;
        }

        return `
            <div class="bus-card">

                <h3>${escapeHTML(bus.name)}</h3>

                <p>
                    <strong>Route:</strong>
                    ${escapeHTML((bus.stops || []).join(" → "))}
                </p>

                <p>
                    <strong>Departure:</strong>
                    ${escapeHTML(bus.time)}
                </p>

                <p>
                    <strong>Confirmed Bookings:</strong>
                    ${bookedSeats}
                </p>

                <p>
                    <strong>Available Seats:</strong>
                    ${availableSeats}
                </p>

                <p>
                    <strong>Occupancy:</strong>
                    ${percentage.toFixed(0)}%
                </p>

                <div style="
                    background:#e2e8f0;
                    height:12px;
                    border-radius:10px;
                    overflow:hidden;
                ">
                    <div style="
                        width:${percentage}%;
                        background:${isHighDemand ? '#dc2626' : '#10a66a'};
                        height:12px;
                    "></div>
                </div>

                ${
                    isHighDemand
                    ? `
                        <p style="color:#dc2626">
                            <strong>High Demand Detected!</strong>
                        </p>

                        <button class="btn"
                            onclick="sendRouteAlert('${bus.id}')">
                            Alert Drivers for This Route
                        </button>
                    `
                    : "<p>Normal passenger demand.</p>"
                }

            </div>
        `;

    }).join("");

    document.getElementById("highDemandRoutes").textContent =
        highDemandCount;

}

// ==========================================
// SEND ROUTE ALERT TO DRIVERS
// ==========================================

function sendRouteAlert(busId) {

    const buses = getBuses();

    const bookings = getBookings();

    const bus = buses.find(item => item.id === busId);

    if (!bus || !bus.stops || bus.stops.length < 2) {
        alert("Bus route information is incomplete.");
        return;
    }

    const confirmedBookings = bookings.filter(booking =>
        booking.busId === busId &&
        booking.status === "Confirmed"
    );

    const capacity = Number(bus.capacity);

    const percentage = capacity > 0
        ? (confirmedBookings.length / capacity) * 100
        : 0;

    if (percentage < HIGH_DEMAND_LIMIT) {
        alert("This route does not currently meet the high-demand threshold.");
        return;
    }

    const from = bus.stops[0];
    const to = bus.stops[bus.stops.length - 1];

    const alerts = getAlerts();

    // Avoid sending duplicate active alerts for the same route.

    const existingAlert = alerts.find(alert =>
        alert.status === "Open" &&
        alert.from.toLowerCase() === from.toLowerCase() &&
        alert.to.toLowerCase() === to.toLowerCase()
    );

    if (existingAlert) {
        alert("An open alert already exists for this route.");
        return;
    }

    const newAlert = {

        id: "ALERT" + Date.now(),

        sourceBusId: bus.id,

        from: from,

        to: to,

        passengerCount: confirmedBookings.length,

        message:
            "High passenger demand detected. " +
            "We need an additional bus on this route. " +
            "Drivers, please offer an available bus.",

        status: "Open",

        createdAt: new Date().toLocaleString()

    };

    alerts.push(newAlert);

    localStorage.setItem(
        ALERT_KEY,
        JSON.stringify(alerts)
    );

    alert(
        "Route alert sent successfully!\n\n" +
        "Route: " + from + " to " + to
    );

    showAdminAlerts();

}

// ==========================================
// SHOW ALL ADMIN ALERTS
// ==========================================

function showAdminAlerts() {

    const container = document.getElementById("adminAlerts");

    const alerts = getAlerts();

    if (alerts.length === 0) {

        container.innerHTML = "<p>No route alerts have been sent.</p>";

        return;
    }

    container.innerHTML = alerts.map(alert => {

        return `
            <div class="booking-card">

                <h3>${escapeHTML(alert.from)} → ${escapeHTML(alert.to)}</h3>

                <p>
                    Passengers: ${Number(alert.passengerCount)}
                </p>

                <p>
                    Message: ${escapeHTML(alert.message)}
                </p>

                <p>
                    Status: <strong>${escapeHTML(alert.status)}</strong>
                </p>

                <p>
                    Accepted Driver: 
                    ${escapeHTML(alert.acceptedBy || "Waiting for driver")}
                </p>

                <p>
                    Accepted Bus:
                    ${escapeHTML(alert.acceptedBusId || "Not assigned")}
                </p>

            </div>
        `;

    }).join("");

}

// ==========================================
// SHOW ALL PASSENGER BOOKINGS
// ==========================================

function showAllBookings() {

    const container = document.getElementById("allBookings");

    const bookings = getBookings();

    if (bookings.length === 0) {

        container.innerHTML = "<p>No bookings available.</p>";

        return;
    }

    container.innerHTML = bookings.map(booking => {

        return `
            <div class="booking-card">

                <h3>${escapeHTML(booking.busName)}</h3>

                <p>Booking ID: ${escapeHTML(booking.id)}</p>

                <p>Passenger: ${escapeHTML(booking.passengerName)}</p>

                <p>Phone: ${escapeHTML(booking.passengerPhone)}</p>

                <p>
                    Route:
                    ${escapeHTML((booking.route || []).join(" → "))}
                </p>

                <p>Seat: ${escapeHTML(booking.seat)}</p>

                <p>Fare: Rs. ${Number(booking.fare)}</p>

                <p>Status: ${escapeHTML(booking.status)}</p>

            </div>
        `;

    }).join("");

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
// CONNECT HTML BUTTONS
// ==========================================

window.adminLoginUser = adminLoginUser;
window.adminLogout = adminLogout;
window.sendRouteAlert = sendRouteAlert;

// ==========================================
// START ADMIN APPLICATION
// ==========================================

initializeStorage();

if (localStorage.getItem(ADMIN_SESSION_KEY) === "true") {
    showAdminDashboard();
}
