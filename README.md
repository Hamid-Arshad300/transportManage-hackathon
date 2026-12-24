# transport-management-hackathon
# 🚌 Safar Saathi – Smart Bus Booking System

**Your Journey, Our Responsibility.**

Safar Saathi is a smart bus booking and transportation management prototype designed to make public transportation easier, more accessible, and more organized.

Passengers can search for buses by selecting their starting point and destination, check available seats, and book their journeys without creating an account. Drivers can add buses and view passenger bookings, while administrators can monitor passenger demand and send route alerts when additional buses are needed.

---

## 🚀 Features

### 👤 Passenger Portal
- Search buses by starting point and destination.
- Choose between local and intercity buses.
- View available buses and departure times.
- Check ticket fares and seat availability.
- Select seats before booking.
- Book tickets without registration or login.
- Enter passenger name and phone number.
- Demo payment confirmation.
- View booking history.
- View route demand and notifications.

### 🚌 Driver Portal
- Access the driver dashboard without login.
- Add new buses.
- Select local or intercity bus type.
- Add multiple stops and departure times.
- Set ticket fares and seat capacity.
- View registered buses.
- View passenger booking details.
- Receive administrator route alerts.
- Offer an available bus for a high-demand route.

### 🛡️ Administrator Portal
- Private administrator login.
- Monitor total buses and bookings.
- View active passengers.
- Analyze bus occupancy and route demand.
- Identify high-demand routes.
- Send additional-bus requests to drivers.
- Monitor driver responses to route alerts.
- View all passenger bookings.

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling and responsive design |
| JavaScript | Application functionality |
| JavaScript Modules | Organizing application code |
| LocalStorage | Storing prototype data in the browser |

---

## 📁 Project Structure

```text
safar-saathi/
│
├── index.html
├── passenger.html
├── driver.html
├── admin.html
│
├── style.css
│
├── storage.js
├── passenger.js
├── busOwner.js
├── admin.js
│
└── README.md
```

---

## ⚙️ How to Run the Project

1. Download or clone this repository.
2. Open the project folder in Visual Studio Code.
3. Install the **Live Server** extension if it is not already installed.
4. Open `index.html`.
5. Right-click and select **Open with Live Server**.
6. Explore the Passenger, Driver, and Administrator portals.

**Important:** Run the project through Live Server because the application uses JavaScript ES modules.

---

## 🔄 How the System Works

1. A passenger searches for a bus by entering the starting point and destination.
2. The system displays matching buses.
3. The passenger selects a bus and an available seat.
4. The passenger enters their name and phone number.
5. A demo booking is created and stored in browser LocalStorage.
6. The driver dashboard displays the bus and its passenger bookings.
7. The administrator monitors passenger demand.
8. When a route reaches the configured high-demand threshold, the administrator can send an alert requesting an additional bus.
9. Drivers can offer a bus that serves the requested route.

---

## 💾 Data Storage

This prototype uses browser **LocalStorage** instead of a cloud database.

Data is stored locally in the browser, allowing the prototype to work without Firebase or a paid database service.

**Limitations:**
- Data does not automatically synchronize across different devices or browsers.
- Clearing browser data can delete stored information.
- LocalStorage is not secure for sensitive information.
- Authentication and payment are demonstration-level features.

A production version would require a secure backend, database, authentication system, and real payment integration.

---

## 🎯 Project Objective

The main objective of Safar Saathi is to improve the public transportation experience by connecting passengers, drivers, and administrators through one simple platform.

The system focuses on:
- Easier bus discovery.
- Convenient seat booking.
- Better visibility of passenger demand.
- Improved communication between drivers and administrators.
- More organized transportation management.

---

## 🔮 Future Improvements

- Real-time bus tracking.
- Cloud database integration.
- Secure driver and administrator authentication.
- Online payment gateway.
- QR-based digital tickets.
- Automated route-demand prediction.
- Mobile application.
- Live notifications.

---

## 👨‍💻 Project Information

**Project Name:** Safar Saathi  
**Category:** Smart Transportation / Web Development  
**Project Type:** Hackathon Prototype  
**Development:** HTML, CSS and JavaScript

---

## 📜 Disclaimer

Safar Saathi is an educational and hackathon prototype. Bus information, bookings, payments, and route alerts are intended for demonstration purposes and should not be treated as a real transportation or payment service.

---

**Safar Saathi – Making Every Journey Smarter! 🚌**
