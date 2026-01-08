var allTasks = [];
var displayedTasks = [];
var currentSort = 'newest';
var currentFilter = 'all';

function loadTasks() {
    var saved = localStorage.getItem('tasks');
    
    if (saved) {
        allTasks = JSON.parse(saved);
    } else {
        allTasks = [];
    }
    
    displayedTasks = allTasks.slice();
}

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(allTasks));
}

function addTask() {
    var titleInput = document.getElementById('todo');
    var dateInput = document.getElementById('date');
    var title = titleInput.value.trim();
    var date = dateInput.value;
    
    if (title === '') {
        alert('Tolong isi title task!');
        return;
    }
    
    if (date === '') {
        var today = new Date();
        var year = today.getFullYear();
        var month = String(today.getMonth() + 1).padStart(2, '0');
        var day = String(today.getDate()).padStart(2, '0');
        date = year + '-' + month + '-' + day;
    }
    
    var newTask = {
        id: Date.now(),
        title: title,
        date: date,
        status: 'notstarted',
        createdAt: new Date().toISOString()
    };
    
    allTasks.unshift(newTask);
    
    saveTasks();
    
    displayedTasks = allTasks.slice();
    render();
    
    titleInput.value = '';
    dateInput.value = '';
}

function deleteTask(taskId) {
    var indexToDelete = -1;
    for (var i = 0; i < allTasks.length; i++) {
        if (allTasks[i].id === taskId) {
            indexToDelete = i;
            break;
        }
    }
    
    if (indexToDelete !== -1) {
        allTasks.splice(indexToDelete, 1);
    }
    
    saveTasks();
    applyFilters();
    render();
}

function deleteAllTasks() {
    var confirmed = confirm('Apakah kamu yakin mau hapus semua tasks?');
    
    if (confirmed) {
        allTasks = [];
        displayedTasks = [];
        saveTasks();
        render();
    }
}

function editTask(taskId) {
    var taskToEdit = null;
    for (var i = 0; i < allTasks.length; i++) {
        if (allTasks[i].id === taskId) {
            taskToEdit = allTasks[i];
            break;
        }
    }
    
    if (!taskToEdit) return;
    
    var newTitle = prompt('Edit nama task:', taskToEdit.title);
    if (newTitle === null) return;
    
    newTitle = newTitle.trim();
    if (newTitle === '') {
        alert('Nama task tidak boleh kosong!');
        return;
    }
    
    var newDate = prompt('Edit tanggal (YYYY-MM-DD):', taskToEdit.date);
    if (newDate === null) return;
    
    newDate = newDate.trim();
    if (newDate === '') {
        alert('Tanggal tidak boleh kosong!');
        return;
    }
    
    taskToEdit.title = newTitle;
    taskToEdit.date = newDate;
    
    saveTasks();
    applyFilters();
    render();
}

function updateStatus(taskId) {
    for (var i = 0; i < allTasks.length; i++) {
        if (allTasks[i].id === taskId) {
            var task = allTasks[i];
            
            if (task.status === 'notstarted') {
                task.status = 'inprogress';
            } else if (task.status === 'inprogress') {
                task.status = 'completed';
            } else {
                task.status = 'notstarted';
            }
            
            break;
        }
    }
    
    saveTasks();
    applyFilters();
    render();
}

function searchTasks(query) {
    query = query.trim();
    
    if (query === '') {
        applyFilters();
        render();
        return;
    }
    
    var results = [];
    var searchLower = query.toLowerCase();
    
    for (var i = 0; i < allTasks.length; i++) {
        var task = allTasks[i];
        var titleMatch = task.title.toLowerCase().indexOf(searchLower) !== -1;
        var dateMatch = task.date.indexOf(query) !== -1;
        
        if (titleMatch || dateMatch) {
            results.push(task);
        }
    }
    
    displayedTasks = results;
    render();
}

function applyFilters() {
    displayedTasks = [];
    
    for (var i = 0; i < allTasks.length; i++) {
        var task = allTasks[i];
        
        if (currentFilter === 'all') {
            displayedTasks.push(task);
        }
        else if (task.status === currentFilter) {
            displayedTasks.push(task);
        }
    }
}

function toggleFilter() {
    var filters = ['all', 'completed', 'inprogress', 'notstarted'];
    var currentIndex = filters.indexOf(currentFilter);

    currentIndex = (currentIndex + 1) % filters.length;
    currentFilter = filters[currentIndex];

    var filterNames = {
        'all': 'Semua',
        'completed': 'Selesai',
        'inprogress': 'Sedang Dikerjakan',
        'notstarted': 'Belum Dimulai'
    };
    
    alert('Filter sekarang: ' + filterNames[currentFilter]);

    applyFilters();
    render();
}

function sortTasks() {
    var toSort = [];
    for (var i = 0; i < displayedTasks.length; i++) {
        toSort.push(displayedTasks[i]);
    }

    if (currentSort === 'newest') {
        toSort.sort(function(a, b) {
            var dateA = new Date(a.createdAt);
            var dateB = new Date(b.createdAt);
            return dateB - dateA;
        });
    } else if (currentSort === 'oldest') {
        toSort.sort(function(a, b) {
            var dateA = new Date(a.createdAt);
            var dateB = new Date(b.createdAt);
            return dateA - dateB;
        });
    } else if (currentSort === 'alphabetical') {
        toSort.sort(function(a, b) {
            if (a.title < b.title) return -1;
            if (a.title > b.title) return 1;
            return 0;
        });
    }
    
    displayedTasks = toSort;
}

function toggleSort() {
    var sorts = ['newest', 'oldest', 'alphabetical'];
    var currentIndex = sorts.indexOf(currentSort);
    currentIndex = (currentIndex + 1) % sorts.length;
    currentSort = sorts[currentIndex];

    var sortNames = {
        'newest': 'Terbaru Dulu',
        'oldest': 'Tertua Dulu',
        'alphabetical': 'A-Z'
    };
    
    alert('Sort sekarang: ' + sortNames[currentSort]);
    sortTasks();
    render();
}

function getStats() {
    var total = allTasks.length;
    var completed = 0;
    var inprogress = 0;
    var notstarted = 0;

    for (var i = 0; i < allTasks.length; i++) {
        var status = allTasks[i].status;
        if (status === 'completed') {
            completed++;
        } else if (status === 'inprogress') {
            inprogress++;
        } else {
            notstarted++;
        }
    }
    
    var pending = inprogress + notstarted;
    var progress = total === 0 ? 0 : Math.round((completed / total) * 100);
    
    return {
        total: total,
        completed: completed,
        pending: pending,
        progress: progress
    };
}

function updateStats() {
    var stats = getStats();

    document.getElementById('totalTasks').textContent = stats.total;
    document.getElementById('completedCount').textContent = stats.completed;
    document.getElementById('pendingCount').textContent = stats.pending;
    document.getElementById('progressPercent').textContent = stats.progress + '%';

    var progressBar = document.getElementById('progressBar');
    progressBar.style.width = stats.progress + '%';
}

function safeHtml(text) {
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function renderTasks() {
    var taskList = document.getElementById('taskList');
    taskList.innerHTML = '';

    if (displayedTasks.length === 0) {
        taskList.innerHTML = '<div class="empty-message">Tidak ada tasks. Tambahkan satu untuk memulai!</div>';
        return;
    }
    
    for (var i = 0; i < displayedTasks.length; i++) {
        var task = displayedTasks[i];

        var taskEl = document.createElement('div');
        taskEl.className = 'task-item';
        if (task.status === 'completed') {
            taskEl.className += ' completed';
        }
        taskEl.setAttribute('data-status', task.status);

        var statusText = '';
        if (task.status === 'completed') {
            statusText = 'Selesai';
        } else if (task.status === 'inprogress') {
            statusText = 'Sedang Dikerjakan';
        } else {
            statusText = 'Belum Dimulai';
        }
        
        var html = '';
        html += '<div class="task-title">' + safeHtml(task.title) + '</div>';
        html += '<div class="task-date">' + task.date + '</div>';
        html += '<div class="status-badge ' + task.status + '">' + statusText + '</div>';
        html += '<div class="task-actions">';
        html += '  <button class="task-icon-btn btn-edit" onclick="editTask(' + task.id + ')" title="Edit Task">✎</button>';
        html += '  <button class="task-icon-btn btn-complete" onclick="updateStatus(' + task.id + ')" title="Update Status">✓</button>';
        html += '  <button class="task-icon-btn btn-delete" onclick="deleteTask(' + task.id + ')" title="Delete Task">🗑</button>';
        html += '</div>';
        
        taskEl.innerHTML = html;
        taskList.appendChild(taskEl);
    }
}

function render() {
    sortTasks();
    updateStats();
    renderTasks();
}

function setupEventListeners() {
    document.getElementById('addBtn').addEventListener('click', function() {
        addTask();
    });

    document.getElementById('todo').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    document.getElementById('searchInput').addEventListener('input', function(e) {
        searchTasks(e.target.value);
    });

    document.getElementById('sortBtn').addEventListener('click', function() {
        toggleSort();
    });

    document.getElementById('filterBtn').addEventListener('click', function() {
        toggleFilter();
    });

    document.getElementById('deleteAllBtn').addEventListener('click', function() {
        deleteAllTasks();
    });
    
    document.addEventListener('keydown', function(e) {
        if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
            e.preventDefault();
            document.getElementById('searchInput').focus();
        }
    });
}

document.addEventListener('DOMContentLoaded', function() {
    loadTasks();
    setupEventListeners();
    render();
});