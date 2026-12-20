# Dolphin-crm

Dolphin CRM is a web-based Customer Relationship Management system developed using PHP, MySQL, HTML, CSS and JavaScript.

## Requirements

- XAMPP
- PHP
- MySQL
- A web browser
- Git


Dolphin CRM is a web-based Customer Relationship Management system developed using PHP, MySQL, HTML, CSS and JavaScript.

## Installation and Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/breee1we/Dolphin-crm.git
   ```
2. Place the project folder inside XAMPP's `htdocs` directory.
3. Start Apache and MySQL using the XAMPP Control Panel.
4. Open phpMyAdmin at `http://localhost/phpmyadmin/`.
5. Import `schema.sql` to create the `dolphin_crm` database and its tables.
6. Open the application at `http://localhost/Dolphin-crm/`.

## User Roles

The system supports two user roles:

- **Admin:** Can view and manage registered users and create new accounts.
- **Member:** Can access permitted CRM features but cannot manage users.

## Users Feature (P3)

The Users feature allows administrators to:

- View all registered users.
- Create new user accounts.
- Assign users an Admin or Member role.

### User Validation

The system validates:
- Required fields (first name, last name, email, password and role).
- Email address format.
- Passwords must contain at least 8 characters, an uppercase letter, a lowercase letter and a number.
- Duplicate email addresses are not allowed.
- User roles must be either Admin or Member.

Passwords are hashed using PHP's `password_hash()` function before being stored in the database.

### Users API Endpoints

| Endpoint | Method | Access |
|---|---|---|
| `api/users_list.php` | GET | Admin only |
| `api/users_add.php` | POST | Admin only |
| `api/users_dropdown.php` | GET | Logged-in users |

### Testing

The following tests were performed:

- Admin can view the Users list.
- Admin can create a new user.
- Newly created users appear in the Users list.
- Invalid email addresses are rejected.
- Weak passwords are rejected.
- Duplicate email addresses are rejected.
- Members cannot access the Users page.
- Members cannot access the Users List API.
- Members cannot access the Add User API.
- Logged-in Members can access the Users Dropdown API.