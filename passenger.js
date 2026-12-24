
// ==========================================
// SAFAR SAATHI - PASSENGER DASHBOARD
// Local Storage Version (No Firebase)
// ==========================================

import {
    initializeStorage,
    getBuses,
    getBookings,
    saveBookings
} from "./storage.js";

// ==========================================
// GLOBAL VARIABLES
// ==========================================

let selectedBus = null;
let selectedSeatNumber = null;
let allBuses = [];

const GUEST_BOOKINGS_KEY = "safarSaathiGuestBookings";

// ==========================================
// HELPER FUNCTION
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
// INITIALIZE DASHBOARD
// ==========================================

function initializePassengerDashboard() {

    initializeStorage();

    document.getElementById("dashboard").hidden = false;

    allBuses = getBuses();

    loadPassengerBookings();

    loadPassengerAnalytics();

    console.log("Safar Saathi passenger dashboard initialized.");

}

// ==========================================
// SEARCH BUSES
// ==========================================

function searchBuses() {

    const results = document.getElementById("results");

    const type = document.getElementById("type").value;

    const from = document.getElementById("from").value
        .trim().toLowerCase();

    const to = document.getElementById("to").value
        .trim().toLowerCase();

    const requestedTime = document.getElementById("time").value;

    if (!from || !to) {
        alert("Please enter starting location and destination.");
        return;
    }

    if (from === to) {
        alert("Starting location and destination cannot be the same.");
        return;
    }

    allBuses = getBuses();

    selectedBus = null;
    selectedSeatNumber = null;

    document.getElementById("seatBox").hidden = true;

    const matchingBuses = allBuses.filter(bus => {

        const stops = (bus.stops || []).map(stop =>
            String(stop).trim().toLowerCase()
        );

        const fromIndex = stops.indexOf(from);
        const toIndex = stops.indexOf(to);

        const correctRoute =
            fromIndex !== -1 &&
            toIndex !== -1 &&
            fromIndex < toIndex;

        const correctType =
            type === "All" || bus.type === type;

        const correctTime =
            !requestedTime || bus.time >= requestedTime;

        return correctRoute && correctType && correctTime;

    });

    if (matchingBuses.length === 0) {

        results.innerHTML = `
            <div class="form-box">
                <h3>No buses found!</h3>
                <p>Try another route or departure time.</p>
            </div>
        `;

        return;
    }

    results.innerHTML = matchingBuses.map(bus => {

        const bookings = getBookings();

        const bookedCount = bookings.filter(booking =>
            booking.busId === bus.id &&
            booking.status === "Confirmed"
        ).length;

        const availableSeats = Math.max(
            0,
            Number(bus.capacity) - bookedCount
        );

        return `
            <div class="bus-card">

                <h3>${escapeHTML(bus.name)}</h3>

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

                <p><strong>Available Seats:</strong>
                    ${availableSeats}
                </p>

                <button
                    class="btn"
                    onclick="selectBus('${bus.id}')"
                    ${availableSeats === 0 ? "disabled" : ""}
                >
                    Select Bus
                </button>

            </div>
        `;

    }).join("");

}

// ==========================================
// SELECT BUS AND DISPLAY SEATS
// ==========================================

function selectBus(busId) {

    allBuses = getBuses();

    selectedBus = allBuses.find(bus => bus.id === busId);

    if (!selectedBus) {
        alert("Bus not found.");
        return;
    }

    selectedSeatNumber = null;

    document.getElementById("seatBox").hidden = false;

    document.getElementById("selectedSeat").textContent =
        "No seat selected";

    const seatGrid = document.getElementById("seatGrid");

    seatGrid.innerHTML = "";

    const bookings = getBookings();

    const bookedSeats = bookings
        .filter(booking =>
            booking.busId === busId &&
            booking.status === "Confirmed"
        )
        .map(booking => Number(booking.seat));

    const capacity = Number(selectedBus.capacity);

    for (let i = 1; i <= capacity; i++) {

        const seatButton = document.createElement("button");

        seatButton.type = "button";

        seatButton.textContent = "S" + i;

        seatButton.className = "seat";

        if (bookedSeats.includes(i)) {

            seatButton.disabled = true;

            seatButton.classList.add("booked");

        } else {

            seatButton.addEventListener("click", () => {

                document.querySelectorAll("#seatGrid button").forEach(button => {
                    button.classList.remove("selected");
                });

                seatButton.classList.add("selected");

                selectedSeatNumber = i;

                document.getElementById("selectedSeat").textContent =
                    "Selected Seat: S" + i;

            });

        }

        seatGrid.appendChild(seatButton);

    }

}

// ==========================================
// BOOK BUS WITHOUT LOGIN
// ==========================================

function payAndBook() {

    if (!selectedBus || !selectedSeatNumber) {
        alert("Please select a bus and a seat.");
        return;
    }

    const passengerName = document.getElementById("guestName")
        .value.trim();

    const passengerPhone = document.getElementById("guestPhone")
        .value.trim();

    if (!passengerName || !passengerPhone) {
        alert("Please enter your full name and phone number.");
        return;
    }

    if (!/^03\d{9}$/.test(passengerPhone)) {
        alert("Enter a valid Pakistani phone number, e.g. 03001234567.");
        return;
    }

    const bookings = getBookings();

    // Check if another booking has taken this seat
    const seatAlreadyBooked = bookings.some(booking =>
        booking.busId === selectedBus.id &&
        Number(booking.seat) === selectedSeatNumber &&
        booking.status === "Confirmed"
    );

    if (seatAlreadyBooked) {
        alert("Sorry! This seat has already been booked.");
        selectBus(selectedBus.id);
        return;
    }

    const bookingId = "SS" + Date.now();

    const bookingData = {

        id: bookingId,

        passengerName: passengerName,

        passengerPhone: passengerPhone,

        passengerType: "guest",

        busId: selectedBus.id,

        busName: selectedBus.name,

        driverId: selectedBus.driverId,

        route: selectedBus.stops,

        seat: selectedSeatNumber,

        fare: Number(selectedBus.fare),

        status: "Confirmed",

        bookingDate: new Date().toLocaleString(),

        paymentStatus: "Demo Payment Successful"

    };

    bookings.push(bookingData);

    saveBookings(bookings);

    // Save booking ID for this browser
    const savedBookings = JSON.parse(
        localStorage.getItem(GUEST_BOOKINGS_KEY) || "[]"
    );

    savedBookings.push(bookingId);

    localStorage.setItem(
        GUEST_BOOKINGS_KEY,
        JSON.stringify(savedBookings)
    );

    alert(
        "Booking Successful!\n\n" +
        "Booking ID: " + bookingId +
        "\nBus: " + selectedBus.name +
        "\nSeat: " + selectedSeatNumber +
        "\nFare: Rs. " + selectedBus.fare +
        "\nPayment: Demo Only"
    );

    document.getElementById("guestName").value = "";

    document.getElementById("guestPhone").value = "";

    selectedSeatNumber = null;

    document.getElementById("seatBox").hidden = true;

    searchBuses();

    loadPassengerBookings();

    loadPassengerAnalytics();

}

// ==========================================
// LOAD PASSENGER BOOKINGS
// ==========================================

function loadPassengerBookings() {

    const container = document.getElementById("myBookings");

    const bookings = getBookings();

    const savedBookings = JSON.parse(
        localStorage.getItem(GUEST_BOOKINGS_KEY) || "[]"
    );

    const myBookings = bookings.filter(booking =>
        savedBookings.includes(booking.id)
    );

    if (myBookings.length === 0) {

        container.innerHTML = `
            <h2>My Bookings</h2>
            <p>You haven't booked any buses yet.</p>
        `;

        return;
    }

    container.innerHTML = `
        <h2>My Bookings</h2>

        ${myBookings.map(booking => `

            <div class="booking-card">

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

                <p><strong>Payment:</strong>
                    ${escapeHTML(booking.paymentStatus)}
                </p>

                ${booking.status === "Confirmed" ? `
                    <button
                        class="btn"
                        onclick="cancelBooking('${booking.id}')"
                    >
                        Cancel Booking
                    </button>
                ` : ""}

            </div>

        `).join("")}
    `;

}

// ==========================================
// CANCEL BOOKING
// ==========================================

function cancelBooking(bookingId) {

    if (!confirm("Are you sure you want to cancel this booking?")) {
        return;
    }

    const savedBookings = JSON.parse(
        localStorage.getItem(GUEST_BOOKINGS_KEY) || "[]"
    );

    if (!savedBookings.includes(bookingId)) {
        alert("Booking not found in this browser.");
        return;
    }

    const bookings = getBookings();

    const booking = bookings.find(item => item.id === bookingId);

    if (!booking || booking.status !== "Confirmed") {
        alert("This booking cannot be cancelled.");
        return;
    }

    booking.status = "Cancelled";

    saveBookings(bookings);

    alert("Booking cancelled successfully.");

    loadPassengerBookings();

    loadPassengerAnalytics();

    searchBuses();

}

// ==========================================
// PASSENGER ANALYTICS
// ==========================================

function loadPassengerAnalytics() {

    const buses = getBuses();

    const bookings = getBookings();

    const confirmedBookings = bookings.filter(
        booking => booking.status === "Confirmed"
    );

    const savedBookingIds = JSON.parse(
        localStorage.getItem(GUEST_BOOKINGS_KEY) || "[]"
    );

    const myBookings = confirmedBookings.filter(booking =>
        savedBookingIds.includes(booking.id)
    );

    document.getElementById("totalMyBookings").textContent =
        myBookings.length;

    const totalAvailableSeats = buses.reduce((total, bus) => {

        const bookedCount = confirmedBookings.filter(
            booking => booking.busId === bus.id
        ).length;

        return total + Math.max(
            0,
            Number(bus.capacity) - bookedCount
        );

    }, 0);

    document.getElementById("totalAvailableSeats").textContent =
        totalAvailableSeats;

    document.getElementById("totalRoutePassengers").textContent =
        confirmedBookings.length;

    // Route demand
    const routeDemand = document.getElementById("routeDemand");

    routeDemand.innerHTML = buses.map(bus => {

        const count = confirmedBookings.filter(
            booking => booking.busId === bus.id
        ).length;

        const capacity = Number(bus.capacity);

        const percentage = capacity > 0
            ? (count / capacity) * 100
            : 0;

        return `
            <div class="demand-card">

                <h3>${escapeHTML(bus.name)}</h3>

                <p>${escapeHTML((bus.stops || []).join(" → "))}</p>

                <p>${count} / ${capacity} seats booked</p>

                <p>${percentage.toFixed(0)}% occupancy</p>

            </div>
        `;

    }).join("");

    // Notifications
    const notifications = document.getElementById(
        "passengerNotifications"
    );

    const highDemandBuses = buses.filter(bus => {

        const count = confirmedBookings.filter(
            booking => booking.busId === bus.id
        ).length;

        const capacity = Number(bus.capacity);

        return capacity > 0 && (count / capacity) * 100 >= 85;

    });

    if (highDemandBuses.length > 0) {

        notifications.innerHTML = highDemandBuses.map(bus => `
            <p>
                High demand on ${escapeHTML(bus.name)}.
                Consider booking early!
            </p>
        `).join("");

    } else {

        notifications.textContent =
            "No high-demand alerts right now.";

    }

}

// ==========================================
// CONNECT HTML BUTTONS
// ==========================================

window.searchBuses = searchBuses;

window.selectBus = selectBus;

window.payAndBook = payAndBook;

window.cancelBooking = cancelBooking;

// ==========================================
// START APPLICATION
// ==========================================

initializePassengerDashboard();
