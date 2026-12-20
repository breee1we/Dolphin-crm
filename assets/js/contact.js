/*
 * contact.js - Contact Details and Notes view (P5)
 * Route: #/contact/ID
 */

Views.contact = {
    async render(container, params) {
        container.innerHTML = '<h1>Contact</h1><div class="card"><p>Loading...</p></div>';

        const res = await api('api/contact_get.php?id=' + encodeURIComponent(params.id));

        if (!res.success) {
            container.innerHTML = '<h1>Contact</h1>';
            showMessage(container, 'error', res.errors.length ? res.errors : res.message);
            return;
        }

        const { contact, notes } = res.data;
        const fullName = `${contact.title} ${contact.firstname} ${contact.lastname}`;

        container.innerHTML = `
            <div class="contact-header">
                <div>
                    <h1>${esc(fullName)}</h1>
                    <p class="contact-meta">
                        Created on ${esc(contact.created_at)} by ${esc(contact.created_by_name || 'Unknown')}<br>
                        Updated on <span id="updated-at">${esc(contact.updated_at)}</span>
                    </p>
                </div>
                <div class="contact-actions">
                    <button type="button" class="btn btn-green" id="assign-btn">Assign to me</button>
                    <button type="button" class="btn btn-yellow" id="switch-btn">
                        Switch to ${contact.type === 'Sales Lead' ? 'Support' : 'Sales Lead'}
                    </button>
                </div>
            </div>

            <div class="card details-grid">
                <div><label>Email</label><p>${esc(contact.email)}</p></div>
                <div><label>Telephone</label><p>${esc(contact.telephone)}</p></div>
                <div><label>Company</label><p>${esc(contact.company)}</p></div>
                <div><label>Assigned To</label><p id="assigned-to">${esc(contact.assigned_to_name || 'Unassigned')}</p></div>
            </div>

            <div class="card">
                <h2>Notes</h2>
                <div id="notes-list"></div>
                <div class="note-form">
                    <label for="note-comment">Add a note about ${esc(contact.firstname)}</label>
                    <textarea id="note-comment" rows="3" placeholder="Enter details here"></textarea>
                    <button type="button" class="btn" id="add-note-btn">Add Note</button>
                </div>
            </div>
        `;

        const notesList = container.querySelector('#notes-list');

        function drawNotes(list) {
            notesList.innerHTML = '';
            if (!list.length) {
                notesList.innerHTML = '<p class="muted">No notes yet.</p>';
                return;
            }
            list.forEach(note => {
                const div = document.createElement('div');
                div.className = 'note-item';
                const author = document.createElement('strong');
                author.textContent = note.author_name || 'Unknown';
                const comment = document.createElement('p');
                comment.textContent = note.comment;
                const date = document.createElement('small');
                date.textContent = note.created_at;
                div.append(author, comment, date);
                notesList.appendChild(div);
            });
        }
        drawNotes(notes);

        // Assign to me
        container.querySelector('#assign-btn').addEventListener('click', async () => {
            const r = await api('api/contact_assign.php', {
                method: 'POST',
                body: new URLSearchParams({ id: contact.id })
            });
            if (!r.success) {
                showMessage(container, 'error', r.errors.length ? r.errors : r.message);
                return;
            }
            container.querySelector('#assigned-to').textContent = r.data.assigned_to_name;
            container.querySelector('#updated-at').textContent = new Date().toLocaleString();
            showMessage(container, 'success', 'Assigned to you.');
        });

        // Switch type
        container.querySelector('#switch-btn').addEventListener('click', async () => {
            const r = await api('api/contact_switch.php', {
                method: 'POST',
                body: new URLSearchParams({ id: contact.id })
            });
            if (!r.success) {
                showMessage(container, 'error', r.errors.length ? r.errors : r.message);
                return;
            }
            contact.type = r.data.type;
            container.querySelector('#switch-btn').textContent =
                'Switch to ' + (contact.type === 'Sales Lead' ? 'Support' : 'Sales Lead');
            container.querySelector('#updated-at').textContent = new Date().toLocaleString();
            showMessage(container, 'success', 'Contact type changed to ' + contact.type + '.');
        });

        // Add note
        container.querySelector('#add-note-btn').addEventListener('click', async () => {
            const box = container.querySelector('#note-comment');
            const text = box.value.trim();
            if (!text) {
                showMessage(container, 'error', 'Note cannot be empty.');
                return;
            }
            const r = await api('api/notes_add.php', {
                method: 'POST',
                body: new URLSearchParams({ contact_id: contact.id, comment: text })
            });
            if (!r.success) {
                showMessage(container, 'error', r.errors.length ? r.errors : r.message);
                return;
            }
            notes.unshift(r.data);
            drawNotes(notes);
            box.value = '';
            container.querySelector('#updated-at').textContent = new Date().toLocaleString();
            showMessage(container, 'success', 'Note added.');
        });
    }
};