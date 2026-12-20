/*
 * dashboard.js - Contacts Dashboard (P4)
 */

Views.dashboard = {
    async render(container) {
        container.innerHTML = `
            <section class="contacts-page">
                <div class="page-heading">
                    <h1>Dashboard</h1>
                    <a href="#/new-contact" class="btn">
                        + Add Contact
                    </a>
                </div>

                <div class="card">
                    <div class="contact-filters">
                        <strong>Filter By:</strong>

                        <button class="filter-btn active"
                                data-filter="all">All</button>

                        <button class="filter-btn"
                                data-filter="sales">Sales Leads</button>

                        <button class="filter-btn"
                                data-filter="support">Support</button>

                        <button class="filter-btn"
                                data-filter="mine">Assigned to me</button>
                    </div>

                    <div id="contacts-message"></div>

                    <div class="contacts-table-container">
                        <table class="contacts-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Company</th>
                                    <th>Type</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody id="contacts-body"></tbody>
                        </table>
                    </div>
                </div>
            </section>
        `;

        const tableBody = container.querySelector('#contacts-body');
        const message = container.querySelector('#contacts-message');
        const buttons = container.querySelectorAll('.filter-btn');

        let requestId = 0;

        // Retrieve contacts using the selected filter
        async function loadContacts(filter = 'all') {
            const currentRequest = ++requestId;

            message.innerHTML = '';

            tableBody.innerHTML = `
                <tr>
                    <td colspan="5">Loading contacts...</td>
                </tr>
            `;

            const res = await api(
                'api/contacts_list.php?filter=' +
                encodeURIComponent(filter)
            );

            // Ignore outdated requests
            if (currentRequest !== requestId) return;

            if (!res.success) {
                tableBody.innerHTML = '';
                showMessage(
                    message,
                    'error',
                    res.message || 'Unable to load contacts.'
                );
                return;
            }

            const contacts = Array.isArray(res.data)
                ? res.data : [];

            if (contacts.length === 0) {
                tableBody.innerHTML = `
                    <tr>
                        <td colspan="5">No contacts found.</td>
                    </tr>
                `;
                return;
            }

            // Display contacts in the table
            tableBody.innerHTML = contacts.map(contact => {
                const badgeClass = contact.type === 'Sales Lead'
                    ? 'badge-sales'
                    : 'badge-support';

                const name = [
                    contact.title,
                    contact.firstname,
                    contact.lastname
                ].filter(Boolean).join(' ');

                const contactId = Number(contact.id);

                return `
                    <tr>
                        <td>
                            <a class="contact-name"
                               href="#/contact/${contactId}">
                                ${esc(name)}
                            </a>
                        </td>
                        <td>${esc(contact.email)}</td>
                        <td>${esc(contact.company)}</td>
                        <td>
                            <span class="badge ${badgeClass}">
                                ${esc(contact.type)}
                            </span>
                        </td>
                        <td>
                            <a class="contact-view"
                               href="#/contact/${contactId}">
                                View
                            </a>
                        </td>
                    </tr>
                `;
            }).join('');
        }

        // Handle filter button clicks
        buttons.forEach(button => {
            button.addEventListener('click', () => {
                buttons.forEach(btn => {
                    btn.classList.remove('active');
                });

                button.classList.add('active');

                loadContacts(button.dataset.filter);
            });
        });

        // Initially display all contacts
        await loadContacts('all');
    }
};
