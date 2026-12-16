
/* AYO PERSONAL ASSISTANT v1.0 */

(function () {
    "use strict";

    const STORAGE_KEY = "ayo_personal_tasks_v1";

    function getLanguage() {
        return window.AYOLanguage === "en" ? "en" : "sw";
    }

    function getTasks() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch (error) {
            return [];
        }
    }

    function saveTasks(tasks) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }

    function normalize(text) {
        return String(text || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[.,!?;:'"()]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    }

    function addTask(task) {
        const name = String(task || "").trim();

        if (!name) return false;

        const tasks = getTasks();

        tasks.push({
            id: Date.now().toString(),
            title: name,
            completed: false,
            createdAt: new Date().toISOString()
        });

        saveTasks(tasks);
        return true;
    }

    function listTasks() {
        return getTasks();
    }

    function completeTask(search) {
        const tasks = getTasks();
        const query = normalize(search);

        const task = tasks.find(item =>
            !item.completed &&
            normalize(item.title).includes(query)
        );

        if (!task) return false;

        task.completed = true;
        task.completedAt = new Date().toISOString();

        saveTasks(tasks);
        return true;
    }

    function deleteTask(search) {
        const tasks = getTasks();
        const query = normalize(search);

        const index = tasks.findIndex(item =>
            normalize(item.title).includes(query)
        );

        if (index === -1) return false;

        tasks.splice(index, 1);
        saveTasks(tasks);

        return true;
    }

    function respond(message) {
        const text = String(message || "").trim();
        const normalized = normalize(text);
        const language = getLanguage();

        let match;

        // Add a task.
        match = text.match(/^(?:kumbuka|ongeza jukumu|niwekee jukumu)\s+(.+)$/i);

        if (!match) {
            match = text.match(/^(?:remember|add task|add a task|save task)\s+(.+)$/i);
        }

        if (match) {
            const task = match[1].trim();

            if (addTask(task)) {
                return language === "en"
                    ? "Okay. I have saved this task: " + task
                    : "Sawa. Nimehifadhi jukumu hili: " + task;
            }
        }

        // List tasks.
        const listCommands = [
            "onyesha majukumu",
            "orodha ya majukumu",
            "majukumu yangu",
            "onyesha kazi zangu",
            "show my tasks",
            "list my tasks",
            "what are my tasks",
            "show my to do list"
        ];

        if (listCommands.some(command => normalized.includes(command))) {
            const tasks = listTasks();

            if (tasks.length === 0) {
                return language === "en"
                    ? "You do not have any saved tasks."
                    : "Huna majukumu yaliyohifadhiwa kwa sasa.";
            }

            const pending = tasks.filter(task => !task.completed);
            const completed = tasks.filter(task => task.completed);

            if (language === "en") {
                return "Your pending tasks are: " +
                    (pending.length
                        ? pending.map((task, i) => (i + 1) + ". " + task.title).join(". ")
                        : "None.") +
                    " Completed tasks: " + completed.length + ".";
            }

            return "Majukumu ambayo bado hujakamilisha ni: " +
                (pending.length
                    ? pending.map((task, i) => (i + 1) + ". " + task.title).join(". ")
                    : "Hakuna.") +
                " Uliyokamilisha ni " + completed.length + ".";
        }

        // Complete a task.
        match = text.match(/^(?:maliza|kamilisha|nimemaliza)\s+(.+)$/i);

        if (!match) {
            match = text.match(/^(?:complete|finish|mark done)\s+(.+)$/i);
        }

        if (match) {
            const success = completeTask(match[1]);

            if (success) {
                return language === "en"
                    ? "Great! I marked that task as completed."
                    : "Hongera! Nimeweka jukumu hilo kuwa limekamilika.";
            }

            return language === "en"
                ? "I could not find that pending task."
                : "Sijapata jukumu hilo kwenye majukumu ambayo hayajakamilika.";
        }

        // Delete a task.
        match = text.match(/^(?:futa jukumu|futa kazi)\s+(.+)$/i);

        if (!match) {
            match = text.match(/^(?:delete task|remove task)\s+(.+)$/i);
        }

        if (match) {
            const success = deleteTask(match[1]);

            if (success) {
                return language === "en"
                    ? "The task has been deleted."
                    : "Jukumu limefutwa.";
            }

            return language === "en"
                ? "I could not find that task."
                : "Sijapata jukumu hilo.";
        }

        return null;
    }

    window.AYOAssistant = {
        version: "1.0.0",
        addTask,
        listTasks,
        completeTask,
        deleteTask,
        respond
    };

})();
