const BASE_URL = 'http://127.0.0.1:8000/api/';
let allMedications = [];
let token = localStorage.getItem('token');

function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden'; 
    }
}

function hideModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto'; 
    }
}

document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        hideModal(e.target.id);
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const openModals = document.querySelectorAll('.modal[style*="flex"]');
        openModals.forEach(modal => hideModal(modal.id));
    }
});

document.addEventListener('DOMContentLoaded', () => {
    if (token) {
        showDashboard();
        fetchTodayMeds();
        fetchAllMeds();
    } else {
        showAuthSection();
    }
    requestNotificationPermission();
    setInterval(checkReminders, 10000); 

    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    document.getElementById('addForm').addEventListener('submit', handleAddMedication);
    document.getElementById('editForm').addEventListener('submit', handleEditMedication);
    document.getElementById('confirmDelete').addEventListener('click', handleDeleteMedication);
});

function requestNotificationPermission() {
    if ('Notification' in window) {
        if (Notification.permission === 'default') {
            Notification.requestPermission().then(permission => {
                console.log('Notification permission:', permission);
                if (permission !== 'granted') {
                    alert('Notifications are required for reminders. Please enable them in browser settings.');
                }
            });
        } else if (Notification.permission === 'granted') {
            console.log('Notification permission already granted');
        } else {
            console.log('Notification permission denied');
            alert('Notifications are blocked. Please enable them in browser settings.');
        }
    } else {
        console.log('This browser does not support notifications.');
        alert('Your browser does not support notifications. Reminders won\'t work.');
    }
}

function fetchTodayMeds() {
    const today = new Date().toISOString().split('T')[0]; 
    fetch(`${BASE_URL}medications/`, {
        headers: { 'Authorization': `Token ${token}` }
    })
    .then(response => {
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return response.json();
    })
    .then(data => {
        allMedications = data;
        const todayMeds = data.filter(med => 
            med.start_date <= today && med.end_date >= today
        );
        updateTable('todayList', todayMeds);
    })
    .catch(error => {
        console.error('Error fetching today meds:', error);
        alert('Error fetching today\'s medications. Please try again.');
    });
}

function fetchAllMeds() {
    fetch(`${BASE_URL}medications/`, {
        headers: { 'Authorization': `Token ${token}` }
    })
    .then(response => {
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return response.json();
    })
    .then(data => {
        allMedications = data;
        updateTable('allList', data);
    })
    .catch(error => {
        console.error('Error fetching all meds:', error);
        alert('Error fetching all medications. Please try again.');
    });
}

function updateTable(tableId, meds) {
    const tableBody = document.getElementById(tableId);
    tableBody.innerHTML = '';
    meds.forEach(med => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${med.name || 'N/A'}</td>
            <td>${med.dosage || 'N/A'}</td>
            <td>${med.time || 'N/A'}</td>
            ${tableId === 'allList' ? `<td>${med.start_date || 'N/A'}</td><td>${med.end_date || 'N/A'}</td>` : ''}
            <td>${med.status || 'N/A'}</td>
            <td>
                <button class="btn btn-warning btn-sm" onclick="openEditModal(${med.id || 0})" style="margin-right: 0.5rem;">Edit</button>
                <button class="btn btn-danger btn-sm" onclick="openDeleteModal(${med.id || 0})" style="margin-right: 0.5rem;">Delete</button>
                ${med.status === 'Upcoming' ? '<button class="btn btn-success btn-sm" onclick="markTaken(' + med.id + ')">Mark Taken</button>' : ''}
            </td>
        `;
        tableBody.appendChild(row);
    });
    if (tableId === 'todayList') {
        document.getElementById('todaySchedule').style.display = 'block';
        document.getElementById('allMeds').style.display = 'none';
    } else {
        document.getElementById('todaySchedule').style.display = 'none';
        document.getElementById('allMeds').style.display = 'block';
    }
}

function showAllMeds() {
    updateTable('allList', allMedications);
}

function showAuthSection() {
    document.getElementById('authSection').style.display = 'block';
    document.getElementById('dashboardSection').style.display = 'none';
    document.getElementById('todaySchedule').style.display = 'none';
    document.getElementById('allMeds').style.display = 'none';
}

function showDashboard() {
    document.getElementById('authSection').style.display = 'none';
    document.getElementById('dashboardSection').style.display = 'block';
    document.getElementById('todaySchedule').style.display = 'block';
}

function showLoginModal() {
    document.getElementById('loginForm').reset();
    showModal('loginModal');
}

function showRegisterModal() {
    document.getElementById('registerForm').reset();
    showModal('registerModal');
}

function showAddModal() { 
    document.getElementById('addForm').reset();
    showModal('addModal');
}

function openEditModal(id) { 
    const med = allMedications.find(m => m.id === id);
    if (med) {
        document.getElementById('editId').value = med.id;
        document.getElementById('editName').value = med.name || '';
        document.getElementById('editDosage').value = med.dosage || '';
        document.getElementById('editTime').value = med.time || '';
        document.getElementById('editStartDate').value = med.start_date || '';
        document.getElementById('editEndDate').value = med.end_date || '';
        showModal('editModal');
    }
}

function openDeleteModal(id) { 
    document.getElementById('deleteId').value = id;
    showModal('deleteModal');
}

function handleLogin(e) {
    e.preventDefault();
    const data = {
        username: document.getElementById('loginUsername').value,
        password: document.getElementById('loginPassword').value
    };
    fetch(`${BASE_URL}login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(response => {
        if (!response.ok) {
            console.error('Login response:', response.status, response.statusText);
            return response.text().then(text => { throw new Error(text); });
        }
        return response.json();
    })
    .then(data => {
        if (data.token) {
            token = data.token;
            localStorage.setItem('token', token);
            hideModal('loginModal');
            showDashboard();
            fetchTodayMeds();
            fetchAllMeds();
        } else {
            alert(data.error || 'Login failed');
        }
    })
    .catch(error => {
        console.error('Login error:', error);
        alert('Login failed: ' + error.message);
    });
}

function handleRegister(e) {
    e.preventDefault();
    const data = {
        username: document.getElementById('registerUsername').value,
        email: document.getElementById('registerEmail').value,
        password: document.getElementById('registerPassword').value
    };
    fetch(`${BASE_URL}register/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    })
    .then(response => {
        if (!response.ok) {
            console.error('Register response:', response.status, response.statusText);
            return response.text().then(text => { throw new Error(text); });
        }
        return response.json();
    })
    .then(data => {
        if (data.token) {
            token = data.token;
            localStorage.setItem('token', token);
            hideModal('registerModal');
            showDashboard();
            fetchTodayMeds();
            fetchAllMeds();
        } else {
            alert(data.error || 'Registration failed');
        }
    })
    .catch(error => {
        console.error('Register error:', error);
        alert('Registration failed: ' + error.message);
    });
}

function handleAddMedication(e) {
    e.preventDefault();
    const data = {
        name: document.getElementById('name').value,
        dosage: document.getElementById('dosage').value,
        time: document.getElementById('time').value,
        start_date: document.getElementById('start_date').value,
        end_date: document.getElementById('end_date').value
    };
    fetch(`${BASE_URL}medications/`, {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Token ${token}`
        },
        body: JSON.stringify(data)
    })
    .then(response => {
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return response.json();
    })
    .then(() => {
        hideModal('addModal');
        fetchTodayMeds();
        fetchAllMeds();
    })
    .catch(error => {
        console.error('Error adding med:', error);
        alert('Error adding medication. Please try again.');
    });
}

function handleEditMedication(e) {
    e.preventDefault();
    const id = document.getElementById('editId').value;
    const data = {
        name: document.getElementById('editName').value,
        dosage: document.getElementById('editDosage').value,
        time: document.getElementById('editTime').value,
        start_date: document.getElementById('editStartDate').value,
        end_date: document.getElementById('editEndDate').value
    };
    fetch(`${BASE_URL}medications/${id}/`, {
        method: 'PUT',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Token ${token}`
        },
        body: JSON.stringify(data)
    })
    .then(response => {
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return response.json();
    })
    .then(() => {
        hideModal('editModal');
        fetchTodayMeds();
        fetchAllMeds();
    })
    .catch(error => {
        console.error('Error editing med:', error);
        alert('Error editing medication. Please try again.');
    });
}

function handleDeleteMedication() {
    const id = document.getElementById('deleteId').value;
    fetch(`${BASE_URL}medications/${id}/`, {
        method: 'DELETE',
        headers: { 'Authorization': `Token ${token}` }
    })
    .then(response => {
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return response.json();
    })
    .then(() => {
        hideModal('deleteModal');
        fetchTodayMeds();
        fetchAllMeds();
    })
    .catch(error => {
        console.error('Error deleting med:', error);
        alert('Error deleting medication. Please try again.');
    });
}

function markTaken(id) {
    fetch(`${BASE_URL}medications/${id}/`, {
        method: 'PATCH',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Token ${token}`
        },
        body: JSON.stringify({ status: 'Taken' })
    })
    .then(response => {
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return response.json();
    })
    .then(() => {
        fetchTodayMeds();
        fetchAllMeds();
    })
    .catch(error => {
        console.error('Error marking taken:', error);
        alert('Error marking medication as taken. Please try again.');
    });
}

function checkReminders() {
    const now = new Date(); 
    const today = now.toISOString().split('T')[0]; 
    console.log('Checking reminders... Current time:', now.toISOString()); 
    allMedications.forEach(med => {
        if (med.status === 'Upcoming' && med.start_date <= today && med.end_date >= today) {
            const medTime = new Date();
            const [hours, minutes] = med.time.split(':');
            medTime.setHours(parseInt(hours), parseInt(minutes), 0, 0); 
            const medTimeEnd = new Date(medTime.getTime() + 60000); 
            console.log(`Checking med ${med.name}: Time window ${medTime} to ${medTimeEnd}, Now: ${now}`);
            if (now >= medTime && now < medTimeEnd) {
                console.log(`Reminder triggered for ${med.name}!`);
                if (Notification.permission === 'granted') {
                    new Notification('Medication Reminder', { 
                        body: `Time to take ${med.name} (${med.dosage})!` 
                    });
                } else {
                    console.warn('Notification not sent: Permission not granted');
                }
               
                fetch(`${BASE_URL}medications/${med.id}/`, {
                    method: 'PATCH',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Token ${token}`
                    },
                    body: JSON.stringify({ status: 'Taken' })
                })
                .then(response => {
                    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
                    return response.json();
                })
                .then(() => {
                    fetchTodayMeds();
                    fetchAllMeds();
                })
                .catch(error => console.error('Error auto-marking taken:', error));
            }
        }
    });
}


function logout() {
    fetch(`${BASE_URL}logout/`, {
        method: 'POST',
        headers: { 'Authorization': `Token ${token}` }
    })
    .then(response => {
        if (!response.ok) {
            console.error('Logout response:', response.status, response.statusText);
            return response.text().then(text => { throw new Error(text); });
        }
        return response.json();
    })
    .then(() => {
        token = null;
        localStorage.removeItem('token');
        showAuthSection();
    })
    .catch(error => console.error('Logout error:', error));
}


window.showLoginModal = showLoginModal;
window.showRegisterModal = showRegisterModal;
window.showAddModal = showAddModal; 
window.openEditModal = openEditModal;
window.openDeleteModal = openDeleteModal;
window.showAllMeds = showAllMeds;
window.logout = logout;
window.markTaken = markTaken;