const apiKey = "978752f0a1967dd2ce108cfcd49286d5"; // OpenWeather API Key

// Fetch weather data when user clicks on 'Get Weather' button
function getWeather() {
    const city = document.getElementById("city").value.trim();
    if (!city) {
        alert("Please enter a city name! 😃");
        return;
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

    fetch(url)
        .then(response => response.json())
        .then(data => {
            if (data.cod === 200) {
                displayWeatherInfo(data);
            } else {
                document.getElementById("weather-info").innerHTML = "City not found! 😢";
            }
        })
        .catch(error => {
            console.error("Error fetching weather data:", error);
            alert("There was an issue fetching the weather data. 🚨");
        });
}

// Display weather info on the page
function displayWeatherInfo(data) {
    const weatherData = `
        <h3>${data.name}, ${data.sys.country} 🌍</h3>
        <p>🌡️ Temperature: ${data.main.temp}°C</p>
        <p>🌥️ Weather: ${data.weather[0].description}</p>
        <p>💦 Humidity: ${data.main.humidity}%</p>
        <p>💨 Wind Speed: ${data.wind.speed} m/s</p>
    `;
    document.getElementById("weather-info").innerHTML = weatherData;
    speak(weatherData);
}

// Handle chatbot responses (text and voice)
function chat() {
    const userInput = document.getElementById("userInput").value.trim();
    if (!userInput) return;

    const chatbox = document.getElementById("chatbox");
    chatbox.innerHTML += `<p class="user">${userInput}</p>`;

    let botReply = "I don't understand. Please ask about the weather or temperature.";

    // Check if the user asked for weather in a specific city
    if (userInput.toLowerCase().includes("weather in") || userInput.toLowerCase().includes("temperature")) {
        const city = userInput.split("in")[1]?.trim() || userInput.split("temperature in")[1]?.trim();
        if (city) {
            fetchWeatherForChatbot(city);
        } else {
            botReply = "Please specify the city name after asking for weather or temperature.";
            speak(botReply);
        }
    } else {
        botReply = "I couldn't understand your query. Please ask about the weather.";
        speak(botReply);
    }

    chatbox.innerHTML += `<p class="bot">${botReply}</p>`;
    document.getElementById("userInput").value = "";
    chatbox.scrollTop = chatbox.scrollHeight;
}

// Fetch weather for chatbot queries
function fetchWeatherForChatbot(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

    fetch(url)
        .then(response => response.json())
        .then(data => {
            let botReply;
            if (data.cod === 200) {
                botReply = `The current weather in ${data.name} is ${data.weather[0].description}, with a temperature of ${data.main.temp}°C.`;
            } else {
                botReply = `City not found. Please enter a valid city name.`;
            }
            document.getElementById("chatbox").innerHTML += `<p class="bot">${botReply}</p>`;
            speak(botReply);
            document.getElementById("chatbox").scrollTop = document.getElementById("chatbox").scrollHeight;
        })
        .catch(error => {
            console.error("Error fetching weather data:", error);
            speak("There was an issue fetching the weather data.");
        });
}

// Convert text to speech
function speak(text) {
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = 'en-US'; // Language set to English
    window.speechSynthesis.speak(speech);
}

// Start voice recognition for chatbot
function startVoiceRecognition() {
    const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognition.lang = 'en-US';
    recognition.start();

    recognition.onresult = function (event) {
        const voiceInput = event.results[0][0].transcript;
        document.getElementById("userInput").value = voiceInput;
        chat();
    };

    recognition.onerror = function () {
        alert("Sorry, I couldn't understand that. Please try again.");
    };
}

// Handle Enter key press to send message
function handleKeyPress(event) {
    if (event.key === "Enter") {
        chat();
    }
}
