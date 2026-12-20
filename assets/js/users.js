/*
 * users.js - Users list and New User pages (P3)
 */

/* ---------- Users List Page ---------- */

Views.users = {
    async render(container) {
        container.innerHTML = `
            <section class="users-page">
                <div class="page-heading">
                    <div>
                        <h1>Users</h1>
                        <p>Manage the users registered in Dolphin CRM.</p>
                    </div>
                    <a href="#/new-user" class="btn">Add New User</a>
                </div>

                <div id="users-content">
                    <p>Loading users...</p>
                </div>
            </section>
        `;

        const content = container.querySelector('#users-content');

        const res = await api('api/users_list.php');

        if (!res.success) {
            showMessage(content, 'error', res.message || 'Unable to load users.');
            return;
        }

        const users = Array.isArray(res.data) ? res.data : [];

        if (users.length === 0) {
            content.innerHTML = '<p>No users have been added yet.</p>';
            return;
        }

        content.innerHTML = `
            <div class="users-table-container">
                <table class="users-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>First Name</th>
                            <th>Last Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Date Created</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${users.map(user => `
                            <tr>
                                <td>${esc(user.id)}</td>
                                <td>${esc(user.firstname)}</td>
                                <td>${esc(user.lastname)}</td>
                                <td>${esc(user.email)}</td>
                                <td>${esc(user.role)}</td>
                                <td>${esc(user.created_at)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }
};


/* ---------- New User Page ---------- */

Views.newUser = {
    render(container) {
        container.innerHTML = `
            <section class="users-page">
                <div class="page-heading">
                    <div>
                        <h1>New User</h1>
                        <p>Create a new Dolphin CRM account.</p>
                    </div>
                    <a href="#/users" class="btn">Back to Users</a>
                </div>

                <div class="card">
                    <form id="new-user-form" novalidate>

                        <div class="form-group">
                            <label for="firstname">First Name</label>
                            <input
                                type="text"
                                id="firstname"
                                name="firstname"
                                placeholder="Enter first name"
                                required
                            >
                        </div>

                        <div class="form-group">
                            <label for="lastname">Last Name</label>
                            <input
                                type="text"
                                id="lastname"
                                name="lastname"
                                placeholder="Enter last name"
                                required
                            >
                        </div>

                        <div class="form-group">
                            <label for="email">Email Address</label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                placeholder="Enter email address"
                                required
                            >
                        </div>

                        <div class="form-group">
                            <label for="password">Password</label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                placeholder="At least 8 characters"
                                minlength="8"
                                required
                            >
                        </div>

                        <div class="form-group">
                            <label for="role">User Role</label>
                            <select id="role" name="role" required>
                                <option value="">Select a role</option>
                                <option value="Admin">Admin</option>
                                <option value="Member">Member</option>
                            </select>
                        </div>

                        <button type="submit" class="btn">
                            Create User
                        </button>
                    </form>
                </div>
            </section>
        `;

        const form = container.querySelector('#new-user-form');
        const button = form.querySelector('button');

        form.addEventListener('submit', async event => {
            event.preventDefault();

            button.disabled = true;
            button.textContent = 'Creating User...';

            const res = await api('api/users_add.php', {
                method: 'POST',
                body: new FormData(form)
            });

            button.disabled = false;
            button.textContent = 'Create User';

            if (res.success) {
                form.reset();

                showMessage(
                    container,
                    'success',
                    res.message || 'User added successfully.'
                );

                return;
            }

            let errors = res.errors || [];

            if (!Array.isArray(errors)) {
                errors = Object.values(errors).flat();
            }

            if (errors.length > 0) {
                showMessage(container, 'error', errors);
            } else {
                showMessage(
                    container,
                    'error',
                    res.message || 'Unable to create user.'
                );
            }
        });
    }
};