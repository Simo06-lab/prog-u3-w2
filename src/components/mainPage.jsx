import { useState, useEffect } from "react"
import {
  GeoAltFill,
  Search,
  ThermometerHalf,
  Cloud,
  CloudRain,
} from "react-bootstrap-icons"

const API_KEY = "7c6ed9752046497ac44259b6f00041ce"

export default function WeatherApp() {
  const [weather, setWeather] = useState(null)
  const [forecast, setForecast] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [inputVal, setInputVal] = useState("")

  useEffect(() => {
    fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=Modena&appid=${API_KEY}&lang=it&units=metric`,
    )
      .then((res) => {
        if (res.ok) return res.json()
        if (res.status === 404) throw new Error(`Città "Modena" non trovata.`)
        throw new Error("Errore nel recupero dei dati meteo.")
      })
      .then((data) => setWeather(data))
      .catch((err) => setError(err.message))

    fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=Modena&appid=${API_KEY}&units=metric&cnt=40`,
    )
      .then((res) => {
        if (res.ok) return res.json()
        if (res.status === 404) throw new Error(`Città "Modena" non trovata.`)
        throw new Error("Errore nel recupero delle previsioni.")
      })
      .then((data) => setForecast(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const fetchWeather = (cityName) => {
    setLoading(true)
    setError(null)

    fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${API_KEY}&lang=it&units=metric`,
    )
      .then((res) => {
        if (res.ok) return res.json()
        if (res.status === 404)
          throw new Error(`Città "${cityName}" non trovata.`)
        throw new Error("Errore nel recupero dei dati meteo.")
      })
      .then((data) => setWeather(data))
      .catch((err) => setError(err.message))

    fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&appid=${API_KEY}&units=metric&cnt=40`,
    )
      .then((res) => {
        if (res.ok) return res.json()
        if (res.status === 404)
          throw new Error(`Città "${cityName}" non trovata.`)
        throw new Error("Errore nel recupero delle previsioni.")
      })
      .then((data) => setForecast(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (inputVal.trim()) {
      fetchWeather(inputVal.trim())
      setInputVal("")
    }
  }

  const formatHour = (timestamp) => {
    const date = new Date(timestamp * 1000)
    return date.toLocaleTimeString("it-IT", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const w = weather
  const f = forecast

  return (
    <div className="wx-app">
      <div className="wx-inner">
        <div className="wx-topbar">
          <div className="wx-location">
            <span
              style={{
                fontSize: 15,
                fontWeight: 500,
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <GeoAltFill size={16} />
              {w ? `${w.name}, ${w.sys.country}` : "Caricamento…"}
            </span>
          </div>

          <form className="wx-search-form" onSubmit={handleSearch}>
            <input
              className="wx-search-input"
              type="text"
              placeholder="Cerca città…"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
            />
            <button
              className="wx-search-btn"
              type="submit"
              style={{ display: "flex", alignItems: "center", gap: 6 }}
            >
              <Search size={16} />
            </button>
          </form>
        </div>

        {error && <div className="wx-error">{error}</div>}

        {loading && (
          <div className="wx-loader">
            <div className="wx-spinner" />
            <span style={{ fontSize: 14 }}>Caricamento meteo…</span>
          </div>
        )}

        {!loading && w && (
          <div className="wx-main">
            <div className="wx-temp">
              <img
                src={`https://openweathermap.org/img/wn/${w.weather[0].icon}@2x.png`}
                alt={w.weather[0].description}
                className="wx-temp-icon"
              />

              <div className="wx-temp-val">
                <ThermometerHalf size={26} />
                {Math.round(w.main.temp)}°
              </div>
            </div>

            <div className="wx-cond">
              <Cloud size={20} />
              {w.weather[0].description}
            </div>

            <div className="wx-feels">
              Percepita {Math.round(w.main.feels_like)}° · Max{" "}
              {Math.round(w.main.temp_max)}° · Min {Math.round(w.main.temp_min)}
              °
            </div>

            <div className="wx-stats d-flex justify-content-center">
              <div className="wx-stat">
                <div className="wx-stat-icon"></div>
                <div className="wx-stat-val">{w.main.humidity}%</div>
                <div className="wx-stat-lbl">Umidità</div>
              </div>

              <div className="wx-stat">
                <div className="wx-stat-icon"></div>
                <div className="wx-stat-val">
                  {Math.round(w.wind.speed * 3.6)} km/h
                </div>
                <div className="wx-stat-lbl">Vento</div>
              </div>

              <div className="wx-stat">
                <div className="wx-stat-icon"></div>
                <div className="wx-stat-val">
                  {Math.round(w.visibility / 1000)} km
                </div>
                <div className="wx-stat-lbl">Visibilità</div>
              </div>
            </div>
            {f && f.list && (
              <div className="wx-hourly">
                <div className="wx-daily-title">Previsioni di oggi</div>

                <div className="wx-hourly-list">
                  {f.list.slice(0, 7).map((item, index) => (
                    <div key={index} className="wx-hourly-item">
                      <div className="wx-hourly-time">
                        {formatHour(item.dt)}
                      </div>

                      <img
                        className="wx-hourly-bigicon"
                        src={`https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`}
                        alt={item.weather[0].description}
                      />

                      <div className="wx-hourly-temp">
                        {Math.round(item.main.temp)}°
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {forecast && forecast.list && (
              <div className="wx-daily">
                <div className="wx-daily-title">PROSSIMI 7 GIORNI</div>

                <div className="wx-daily-list">
                  {forecast.list
                    .filter((item, index, arr) => {
                      const day = new Date(item.dt * 1000).getDate()
                      const prevDay =
                        index > 0
                          ? new Date(arr[index - 1].dt * 1000).getDate()
                          : null
                      return day !== prevDay
                    })
                    .slice(0, 7)
                    .map((item, index) => (
                      <div key={index} className="wx-daily-row">
                        <div className="wx-daily-day">
                          {index === 0
                            ? "Oggi"
                            : new Date(item.dt * 1000).toLocaleDateString(
                                "it-IT",
                                {
                                  weekday: "short",
                                },
                              )}
                        </div>

                        <img
                          className="wx-daily-icon"
                          src={`https://openweathermap.org/img/wn/${item.weather[0].icon}.png`}
                          alt={item.weather[0].description}
                        />

                        <div className="wx-daily-rain">
                          <CloudRain size={18} style={{ marginRight: 4 }} />
                          {item.pop ? Math.round(item.pop * 100) : 0}%
                        </div>

                        <div className="wx-daily-temps">
                          <span className="min">
                            {Math.round(item.main.temp_min)}°
                          </span>
                          <span className="max">
                            {Math.round(item.main.temp_max)}°
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
