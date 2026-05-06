import { getTasks, createTask, deleteTaskApi, toggleTaskApi } from './api.js';
//html დან წამოღება 
const addButton = document.querySelector('#addbtn');
const inputElement = document.querySelector('#taskInput'); 
const taskList = document.querySelector('#taskList');
const clearAllBtn = document.querySelector('#clearbtn');
const statTotal = document.querySelector('#statTotal');
const statDone = document.querySelector('#statDone');
const statLeft = document.querySelector('#statLeft');

// მთავარი მასივი მონაცემებისთვის
let tasks = [];

// ფუნქცია, რომელსაც სერვერიდან მოაქვს ინფრომაცია
async function init() {
    try {
        const fetchedTasks = await getTasks();
        // ვამოწმებ, რომ ნამდვილად მასივია
        if (Array.isArray(fetchedTasks)) {
            tasks = fetchedTasks;
        } else {
            tasks = [];
        }
        renderTasks(); // მონაცემების გამოჩენა ეკრანზე
    } catch (error) {
        console.error("მონაცემების წამოღება ვერ მოხერხდა:", error);
        tasks = [];
    }
}

// რენდერ ფუნქცია - ხატავს სიას
function renderTasks() {
    taskList.innerHTML = ""; 
    tasks.forEach(task => {
        const li = document.createElement("li");
        if (task.completed) {
            li.classList.add("completed");
        }
        const content = task.text || task.title || "ტექსტი არ არის";
        li.innerHTML = `
            <div class="product-info">
                <input 
                    type="checkbox" 
                    ${task.completed ? 'checked' : ''} 
                    onchange="handleToggle('${task.id}')"
                >
                <span>${content}</span>
            </div>
            <button class="delete-btn" onclick="handleDelete('${task.id}')">🗑️</button>
        `;
        taskList.appendChild(li);  
    });
    updateStats(); 
}

// ახალი დავალების დამატება
addButton.addEventListener("click", async () => {
    const taskText = inputElement.value;
    
    if (taskText.trim() !== "") {
        try {
            // 1. ჯერ ვქმნით სერვერზე
            await createTask(taskText);
            // 2. ვასუფთავებთ ინპუტს
            inputElement.value = ""; 
            // 3. ვიძახებთ init-ს, რომ სერვერიდან ახალი სია წამოვიდეს და ეგრევე გამოჩნდეს
            await init(); 
            
        } catch (error) {
            alert("დამატება ვერ მოხერხდა!");
        }
    }
});

window.handleToggle = async (id) => {
    const task = tasks.find(t => t.id === id);
    if (task) {
        try {
            await toggleTaskApi(id, task.completed);
            // განახლება სერვერიდან, რომ ეკრანზეც აისახოს ცვლილება
            await init();
        } catch (error) {
            alert("სტატუსის შეცვლა ვერ მოხერხდა");
        }
    }
};

// წაშლის ფუნქცია
window.handleDelete = async (id) => {
    try {
        // სერვერიდან წაშლა
        await deleteTaskApi(id);
        // სიის თავიდან წამოღება
        await init();
    } catch (error) {
        alert("წაშლა ვერ მოხერხდა!");
    }
};

// სტატისტიკის განახლება
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    statTotal.textContent = total;
    statDone.textContent = completed;
    statLeft.textContent = total - completed; 
}

// ყველა დავალების წაშლა
clearAllBtn.addEventListener("click", async () => {
    if (tasks.length === 0) return;
    
    const confirmDelete = confirm("ნამდვილად გსურთ ყველას წაშლა?");
    if (!confirmDelete) return;
    try {
        // ციკლით მივყვებით და სათითაოდ ვშლით სერვერიდან
        for (const task of tasks) {
            await deleteTaskApi(task.id);
        }
        // ბოლოს ვაახლებთ ეკრანს
        await init();
    } catch (error) {
        alert(" წაშლა ვერ მოხერხდა!");
    }
});

// პროგრამის გაშვება
init();