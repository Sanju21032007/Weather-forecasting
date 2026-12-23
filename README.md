# WEATHERWISE – Smart Weather Prediction Website

A 9-page Python Flask weather website using the free Open-Meteo forecast and geocoding APIs. No API key is required.

## Requirements
- Python 3.10 or newer
- Visual Studio Code
- Internet connection (needed to retrieve live forecast data)

## Run in VS Code (Windows)
1. Extract `WEATHERWISE.zip`.
2. Open the `WEATHERWISE` folder in VS Code: **File → Open Folder**.
3. Open **Terminal → New Terminal**.
4. Create a virtual environment:
   ```powershell
   py -m venv venv
   ```
5. Activate it:
   ```powershell
   .\venv\Scripts\Activate.ps1
   ```
   If PowerShell blocks activation, use Command Prompt terminal and run:
   ```cmd
   venv\Scripts\activate.bat
   ```
6. Install packages:
   ```powershell
   pip install -r requirements.txt
   ```
7. Start the website:
   ```powershell
   python app.py
   ```
8. Open this address in your browser:
   `http://127.0.0.1:5000`

## Website pages
1. Dashboard – `/`
2. Live Weather – `/live`
3. Hourly Forecast – `/hourly`
4. Daily Forecast – `/daily`
5. Long-Range Forecast – `/long-range`
6. Rainfall Prediction – `/rainfall`
7. Weather Analytics – `/analytics`
8. Weather Alerts – `/alerts`
9. About & Help – `/about`

## How the data works
- City names are converted to coordinates through Open-Meteo Geocoding.
- Current conditions, hourly values, and daily forecasts come from Open-Meteo.
- The service supports forecasts up to 16 days. Forecasts further ahead are inherently less certain; the Long-Range page displays this limitation.
- This is a live-data forecasting website, not a trained machine-learning model. Do not present it as a certified severe-weather warning service.

## Troubleshooting
- `python is not recognized`: install Python and tick **Add Python to PATH**, then restart VS Code.
- `ModuleNotFoundError`: activate the environment and run `pip install -r requirements.txt`.
- No city result: check spelling and try a nearby major city.
- No weather data: check your internet connection and try again.


project link: https://weatherwise-forecasting.onrender.com/
