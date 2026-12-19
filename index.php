<!DOCTYPE html>
<!--
  index.php - the page shell (P2)
  This is the only full page in the app. app.js swaps what is inside
  <main id="content">, so the browser never has to refresh.
-->
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dolphin CRM</title>
    <link rel="stylesheet" href="assets/css/style.css">
    <link rel="stylesheet" href="assets/css/users.css">
    <link rel="stylesheet" href="assets/css/contacts.css">
    <link rel="stylesheet" href="assets/css/details.css">
</head>
<body>
    <header class="topbar">
        <span aria-hidden="true">🐬</span> Dolphin CRM
    </header>

    <div class="layout">
        <!-- Hidden until app.js confirms that someone is logged in -->
        <nav class="sidebar" id="sidebar" aria-label="Main menu" hidden>
            <a href="#/dashboard">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/></svg>
                Home
            </a>
            <a href="#/new-contact">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.5 19a6 6 0 0 1 11 0"/></svg>
                New Contact
            </a>
            <!-- Admin only: app.js shows this link -->
            <a href="#/users" id="nav-users" hidden>
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/></svg>
                Users
            </a>
            <hr>
            <button type="button" id="logout-btn">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4H5v16h9M10 12h11M17 8l4 4-4 4"/></svg>
                Logout
            </button>
        </nav>

        <!-- Every page is drawn in here -->
        <main id="content"></main>
    </div>

    <!-- app.js must come first: the other files use Views, App, api(), etc. -->
    <script src="assets/js/app.js"></script>
    <script src="assets/js/login.js"></script>
    <script src="assets/js/users.js"></script>
    <script src="assets/js/dashboard.js"></script>
    <script src="assets/js/newcontact.js"></script>
    <script src="assets/js/contact.js"></script>
</body>
</html>
