/*
 * newcontact.js - New Contact Page (P4)
 */

Views.newContact = {
    async render(container) {
        container.innerHTML = `
            <section class="contacts-page">
                <div class="page-heading">
                    <h1>New Contact</h1>
                </div>

                <div class="card">
                    <form id="new-contact-form">

                        <div class="form-group contact-title">
                            <label for="title">Title</label>
                            <select id="title" name="title" required>
                                <option value="">Select title</option>
                                <option value="Mr">Mr</option>
                                <option value="Mrs">Mrs</option>
                                <option value="Ms">Ms</option>
                                <option value="Dr">Dr</option>
                                <option value="Prof">Prof</option>
                            </select>
                        </div>

                        <div class="form-grid contact-form-grid">

                            <div class="form-group">
                                <label for="firstname">First Name</label>
                                <input type="text"
                                       id="firstname"
                                       name="firstname"
                                       placeholder="Jane"
                                       required>
                            </div>

                            <div class="form-group">
                                <label for="lastname">Last Name</label>
                                <input type="text"
                                       id="lastname"
                                       name="lastname"
                                       placeholder="Doe"
                                       required>
                            </div>

                            <div class="form-group">
                                <label for="email">Email</label>
                                <input type="email"
                                       id="email"
                                       name="email"
                                       placeholder="jane@example.com"
                                       required>
                            </div>

                            <div class="form-group">
                                <label for="telephone">Telephone</label>
                                <input type="tel"
                                       id="telephone"
                                       name="telephone"
                                       placeholder="876-555-0123"
                                       required>
                            </div>

                            <div class="form-group">
                                <label for="company">Company</label>
                                <input type="text"
                                       id="company"
                                       name="company"
                                       required>
                            </div>

                            <div class="form-group">
                                <label for="type">Type</label>
                                <select id="type" name="type" required>
                                    <option value="">Select type</option>
                                    <option value="Sales Lead">Sales Lead</option>
                                    <option value="Support">Support</option>
                                </select>
                            </div>

                            <div class="form-group">
                                <label for="assigned_to">Assigned To</label>
                                <select id="assigned_to"
                                        name="assigned_to"
                                        required>
                                    <option value="">Loading users...</option>
                                </select>
                            </div>

                        </div>

                        <div class="contact-form-actions">
                            <button type="submit" class="btn" disabled>
                                Save
                            </button>
                        </div>

                    </form>
                </div>
            </section>
        `;

        const form = container.querySelector('#new-contact-form');
        const assignedTo = form.querySelector('#assigned_to');
        const button = form.querySelector('button[type="submit"]');

        // Retrieve users for the Assigned To dropdown
        const usersRes = await api('api/users_dropdown.php');

        if (!usersRes.success) {
            assignedTo.innerHTML =
                '<option value="">Unable to load users</option>';

            showMessage(
                container,
                'error',
                usersRes.message || 'Unable to load users.'
            );
            return;
        }

        const users = Array.isArray(usersRes.data)
            ? usersRes.data : [];

        assignedTo.innerHTML =
            '<option value="">Select a user</option>' +
            users.map(user => `
                <option value="${esc(user.id)}">
                    ${esc(user.name)}
                </option>
            `).join('');

        if (users.length === 0) {
            showMessage(container, 'error', 'No users available.');
            return;
        }

        button.disabled = false;

        // Submit the form using AJAX
        form.addEventListener('submit', async event => {
            event.preventDefault();

            const oldMessage = container.querySelector('.msg');
            if (oldMessage) oldMessage.remove();

            button.disabled = true;
            button.textContent = 'Saving...';

            const res = await api('api/contacts_add.php', {
                method: 'POST',
                body: new FormData(form)
            });

            button.disabled = false;
            button.textContent = 'Save';

            if (res.success) {
                form.reset();

                showMessage(
                    container,
                    'success',
                    res.message || 'Contact added successfully.'
                );

                return;
            }

            let errors = res.errors || [];

            if (!Array.isArray(errors)) {
                errors = Object.values(errors).flat();
            }

            showMessage(
                container,
                'error',
                errors.length > 0
                    ? errors
                    : res.message || 'Unable to add contact.'
            );
        });
    }
};
