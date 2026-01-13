function dateFormate(timestamp) {
    const date = new Date(timestamp * 1000);

    return date.toLocaleString("en-GB", {
        year: "numeric",
        // day: "2-digit",
        month: "2-digit",
        day: "2-digit",
        // year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
    });
}





async function fetchAQIData(lat, lon) {

    let fetchAQIData = await fetch(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=772b444d89a637b26371ee3b9bf5fcab`);
    let formatedData = await fetchAQIData.json();
    let list = formatedData.list[0].components;

    // $('#co')[0].innerText='CO';
    $('#coValue')[0].innerText = list.co;

    // $('#so2')[0].innerText='SO2';
    $('#so2Value')[0].innerText = list.so2;

    // $('#o3')[0].innerText='O3';
    $('#o3Value')[0].innerText = list.o3;

    // $('#no2')[0].innerText='NO2';
    $('#no2Value')[0].innerText = list.no2;

}





async function fetchData() {
    let cityName = document.getElementsByClassName('inputfield')[0].value;
    let requestData = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=772b444d89a637b26371ee3b9bf5fcab&units=metric`
    );
    let formatedData = await requestData.json();


    let responseCityName = formatedData.name;
    let responseTemp = formatedData.main.temp;
    let hpfv = formatedData.main;
    let skyDescription = formatedData.weather[0].description;
    $('#cityName')[0].innerText = responseCityName;
    $('#cityTem')[0].innerText = responseTemp;
    $('#skydeg')[0].innerText = skyDescription;
    $('#humidity')[0].innerText = hpfv.humidity;
    $('#pressure')[0].innerText = hpfv.pressure;
    $('#feelsLike')[0].innerText = hpfv.feels_like;
    $('#visiblity')[0].innerText = formatedData.visibility;



    let properDate = dateFormate(formatedData.dt);
    let date = properDate.split(',')[0];
    let time = properDate.split(',')[1];
    $('#date')[0].innerText = date;
    $('#time')[0].innerText = time;

    let sunrise = formatedData.sys.sunrise
    let sunset = formatedData.sys.sunset;
    let propersunrise = dateFormate(sunrise);
    let propersunset = dateFormate(sunset);
    let sunriseTime = propersunrise.split(',')[1];
    let sunsetTime = propersunset.split(',')[1];
    $('#sunrisetime')[0].innerText = sunriseTime;
    $('#sunsettime')[0].innerText = sunsetTime;



    let lat = formatedData.coord.lat;
    let lon = formatedData.coord.lon;


    fetchAQIData(lat, lon);
    nextFiveDays(lat, lon);
    todayTemps(lat, lon)



}





async function nextFiveDays(lat, lon) {

    const apiUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=772b444d89a637b26371ee3b9bf5fcab&units=metric`;
    try {
        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error("Failed to fetch weather data");
        }
        const data = await response.json();

        let dailyForecasts = {};

        // Extract unique daily data
        data.list.forEach(item => {
            let date = item.dt_txt.split(" ")[0]; // Extract date only
            if (!dailyForecasts[date]) {
                dailyForecasts[date] = {
                    temp: item.main.temp.toFixed(1), // Round temperature
                    icon: item.weather[0].icon, // Weather icon
                    day: new Date(date).toLocaleDateString('en-US', { weekday: 'long' }) // Get day name
                };
            }
        });

        // Get first 5 unique days
        let forecastHtml = "";
        Object.keys(dailyForecasts).slice(0, 5).forEach(date => {
            let forecast = dailyForecasts[date];
            forecastHtml += `
                        <div class="foreCastRow d-flex align-items-center  justify-content-between">
                        <div class="d-flex gap-1 align-items-center">
                            <img src="https://openweathermap.org/img/wn/${forecast.icon}@2x.png" width="25px">
                            <h6 class="m-0">${forecast.temp} &deg;C</h6>
                        </div>
                        <h6 class="m-0">${forecast.day}</h6>
                        <h6 class="m-0">${date}</h6>
                    </div>
                    `;
        });

        document.getElementById("forecastContainer").innerHTML = forecastHtml;

    } catch (error) {
        console.error(error);
        alert("Failed to retrieve weather data. Please check your API key.");
    }
}




async function todayTemps(lat, lon) {
    const apiUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=772b444d89a637b26371ee3b9bf5fcab&units=metric`;

    try {
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error("Failed to fetch weather data");

        const data = await response.json();

        // ✅ Get next 6 upcoming forecasts (not only today)
        let selectedHours = data.list.slice(0, 6);

        let todayHtml = "";
        selectedHours.forEach(item => {
            let time = new Date(item.dt_txt).toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
            });

            let temp = item.main.temp.toFixed(1);
            let icon = item.weather[0].icon;

            todayHtml += `
        <div class="todayTemp">
          <h6 class="m-0">${time}</h6>
          <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="weather-icon" width="40px">
          <h5 class="m-0">${temp}&deg;C</h5>
        </div>
      `;
        });

        document.getElementById("todayTempContainer").innerHTML = todayHtml;

    } catch (error) {
        console.error(error);
        alert("Failed to retrieve weather data. Please check your API key.");
    }
}



