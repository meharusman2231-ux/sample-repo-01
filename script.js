// Contact Management App
let contacts = [];
let editingId = null;

// Load contacts from localStorage when page loads
document.addEventListener('DOMContentLoaded', function() {
    loadContacts();
    displayContacts();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    const contactForm = document.getElementById('contactForm');
    const cancelBtn = document.getElementById('cancelBtn');

    contactForm.addEventListener('submit', handleFormSubmit);
    cancelBtn.addEventListener('click', resetForm);
}

// Handle form submission (Add or Update)
function handleFormSubmit(e) {
    e.preventDefault();

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const address = document.getElementById('address').value.trim();

    // Validation
    if (!name || !email || !phone) {
        alert('Please fill in all required fields!');
        return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert('Please enter a valid email address!');
        return;
    }

    // Phone validation (basic)
    const phoneRegex = /^\d{10,}$/;
    if (!phoneRegex.test(phone.replace(/[\s\-()]/g, ''))) {
        alert('Please enter a valid phone number (at least 10 digits)!');
        return;
    }

    if (editingId !== null) {
        // Update existing contact
        updateContact(editingId, { name, email, phone, address });
    } else {
        // Add new contact
        addContact({ name, email, phone, address });
    }

    resetForm();
    displayContacts();
}

// Add new contact
function addContact(contactData) {
    const contact = {
        id: Date.now(),
        ...contactData
    };
    contacts.push(contact);
    saveContacts();
}

// Update contact
function updateContact(id, contactData) {
    contacts = contacts.map(contact =>
        contact.id === id ? { ...contact, ...contactData } : contact
    );
    saveContacts();
}

// Delete contact
function deleteContact(id) {
    if (confirm('Are you sure you want to delete this contact?')) {
        contacts = contacts.filter(contact => contact.id !== id);
        saveContacts();
        displayContacts();
    }
}

// Edit contact (populate form with existing data)
function editContact(id) {
    const contact = contacts.find(c => c.id === id);
    if (contact) {
        document.getElementById('name').value = contact.name;
        document.getElementById('email').value = contact.email;
        document.getElementById('phone').value = contact.phone;
        document.getElementById('address').value = contact.address;

        editingId = id;
        document.getElementById('submitBtn').textContent = 'Update Contact';
        document.getElementById('submitBtn').className = 'btn btn-warning w-100';
        document.getElementById('cancelBtn').style.display = 'block';
        document.getElementById('name').focus();
    }
}

// Reset form
function resetForm() {
    document.getElementById('contactForm').reset();
    editingId = null;
    document.getElementById('submitBtn').textContent = 'Add Contact';
    document.getElementById('submitBtn').className = 'btn btn-success w-100';
    document.getElementById('cancelBtn').style.display = 'none';
}

// Display all contacts
function displayContacts() {
    const contactsList = document.getElementById('contactsList');
    const noContacts = document.getElementById('noContacts');

    if (contacts.length === 0) {
        contactsList.innerHTML = '';
        noContacts.style.display = 'block';
        return;
    }

    noContacts.style.display = 'none';
    contactsList.innerHTML = contacts.map(contact => `
        <div class="contact-card">
            <h5>${escapeHtml(contact.name)}</h5>
            <div class="contact-info">
                <strong>Email:</strong> <a href="mailto:${escapeHtml(contact.email)}">${escapeHtml(contact.email)}</a>
            </div>
            <div class="contact-info">
                <strong>Phone:</strong> <a href="tel:${escapeHtml(contact.phone)}">${escapeHtml(contact.phone)}</a>
            </div>
            ${contact.address ? `
            <div class="contact-info">
                <strong>Address:</strong> ${escapeHtml(contact.address)}
            </div>
            ` : ''}
            <div class="contact-actions">
                <button class="btn-edit" onclick="editContact(${contact.id})">Edit</button>
                <button class="btn-delete" onclick="deleteContact(${contact.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

// Save contacts to localStorage
function saveContacts() {
    localStorage.setItem('contacts', JSON.stringify(contacts));
}

// Load contacts from localStorage
function loadContacts() {
    const saved = localStorage.getItem('contacts');
    if (saved) {
        contacts = JSON.parse(saved);
    }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}
