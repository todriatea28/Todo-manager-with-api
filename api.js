const BASE_URL = 'https://us-central1-js04-b4877.cloudfunctions.net';

//ამ ნაწილის გამართვაში ბატონო გიგა,ai დავიხმარე, ამერია რაღაცეები და აქედან გამომდინარე, თუმცა გავაგრძელებ მუშაობას...


// 1. ყველა დავალების მიღება
export async function getTasks() {
    try {
        const response = await fetch(`${BASE_URL}/tasks`);
        const result = await response.json(); 
        // ვამოწმებთ, სად დევს რეალური მასივი
        const actualTasks = Array.isArray(result) ? result : (result.data || result.tasks || []);
        console.log("სერვერიდან მოსული რეალური თასქები:", actualTasks);
        return actualTasks.sort((a, b) => a.create_time - b.create_time);
    } catch (error) {
        console.error("Fetch Error:", error);
        return []; // შეცდომის შემთხვევაში ვაბრუნებთ ცარიელ მასივს
    }
}

// 2. ახალი თასქის შექმნა -
export async function createTask(text) {
    try {
        const response = await fetch(`${BASE_URL}/tasks/create`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: text })
        });
        return await response.json();
    } catch (error) {
        console.error("Create Error:", error);
    }
}

// 3. თასქის წაშლა
export async function deleteTaskApi(id) {
    try {
        const response = await fetch(`${BASE_URL}/tasks/${id}`, {
            method: 'DELETE'
        });
        return response.ok;
    } catch (error) {
        console.error("Delete Error:", error);
    }
}

// 4. სტატუსის შეცვლა (Check/Uncheck) 
export async function toggleTaskApi(id, isCompleted) {
    // თუ უკვე შესრულებული გვაქვს, ვიძახებთ uncheck-ს, თუ არა - check-ს
    const endpoint = isCompleted ? 'uncheck' : 'check';
    try {
        const response = await fetch(`${BASE_URL}/tasks/${endpoint}/${id}`, {
            method: 'POST'
        });
        return await response.json();
    } catch (error) {
        console.error("Toggle Error:", error);
    }
}