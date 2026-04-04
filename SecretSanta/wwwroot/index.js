// --- Текущий пользователь ---
let currentUser = "";

// --- Универсальный запрос к серверу ---
async function request(url, options = {}) {
    const res = await fetch(url, options);

    let data = null;
    try {
        data = await res.json();
    } catch {
        // если сервер вернул не JSON
    }

    if (!res.ok) {
        throw new Error(data?.error || "Ошибка сервера");
    }

    return data;
}

// --- Регистрация / получение тайного друга ---
document.getElementById("actionBtn").onclick = async () => {
    const nameInput = document.getElementById("userName");
    const name = nameInput.value.trim();

    if (!name) {
        alert("Введите имя");
        return;
    }

    try {
        const data = await request('/api/santa/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name })
        });

        currentUser = data.userName;

        // показать блок результата
        document.getElementById("resultBlock").style.display = "block";

        // вывод результата
        const resultText = document.getElementById("resultText");

        if (!data.giftFor) {
            resultText.innerText =
                `Привет, ${currentUser}! Пока нет подопечного.`;
        } else {
            resultText.innerText =
                `Привет, ${currentUser}! Твой тайный друг — ${data.giftFor}`;
        }

    } catch (e) {
        alert(e.message);
    }
};

// --- Отправка пожелания ---
document.getElementById("sendWishBtn").onclick = async () => {
    const wishInput = document.getElementById("wishInput");
    const wish = wishInput.value.trim();
    const wishMessage = document.getElementById("wishMessage");

    if (!currentUser) {
        alert("Сначала получите тайного друга");
        return;
    }

    if (!wish) {
        alert("Введите пожелание");
        return;
    }

    try {
        await request('/api/santa/wish', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: currentUser, wish })
        });

        wishMessage.innerText = "Пожелание сохранено";
        wishMessage.className = "small success";

        wishInput.value = ""; // очистить поле

    } catch (e) {
        wishMessage.innerText = e.message;
        wishMessage.className = "small error";
    }
};

// --- Получить пожелание друга ---
document.getElementById("getWishBtn").onclick = async () => {
    const friendInput = document.getElementById("friendName");
    const name = friendInput.value.trim();
    const result = document.getElementById("friendWishResult");

    if (!name) {
        alert("Введите имя");
        return;
    }

    try {
        const data = await request(
            `/api/santa/wish/${encodeURIComponent(name)}`
        );

        if (!data.wish) {
            result.innerText = `${data.name}: пожелание пока не указано`;
        } else {
            result.innerText = `${data.name}: ${data.wish}`;
        }

    } catch (e) {
        result.innerText = e.message;
        result.className = "result error";
    }
};