const statusEl = document.getElementById("status");
const refreshBtn = document.getElementById("refreshBtn");
const gridEl = document.getElementById("ratesGrid");

const targetCurrencies = ["BRL", "VES", "COP", "CLP"];
const endpoint = "https://open.er-api.com/v6/latest/USD";

const formatterByCurrency = {
  BRL: new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 4 }),
  VES: new Intl.NumberFormat("es-VE", { maximumFractionDigits: 4 }),
  COP: new Intl.NumberFormat("es-CO", { maximumFractionDigits: 2 }),
  CLP: new Intl.NumberFormat("es-CL", { maximumFractionDigits: 2 }),
};

function setStatus(message, state = "") {
  statusEl.textContent = message;
  statusEl.classList.remove("ok", "error");
  if (state) statusEl.classList.add(state);
}

function updateCard(currencyCode, value) {
  const card = gridEl.querySelector(`[data-code="${currencyCode}"]`);
  if (!card) return;

  const valueEl = card.querySelector(".value");
  const formatter = formatterByCurrency[currencyCode];
  valueEl.textContent = formatter ? formatter.format(value) : String(value);
}

async function loadRates() {
  refreshBtn.disabled = true;
  setStatus("Loading latest rates...");

  try {
    const response = await fetch(endpoint);
    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }

    const data = await response.json();
    if (!data.rates) {
      throw new Error("Rates payload is missing.");
    }

    targetCurrencies.forEach((code) => {
      const rate = data.rates[code];
      if (typeof rate === "number") updateCard(code, rate);
    });

    const updateTime = data.time_last_update_utc
      ? new Date(data.time_last_update_utc).toLocaleString()
      : "just now";
    setStatus(`Updated successfully. Last update: ${updateTime}`, "ok");
  } catch (error) {
    setStatus(
      "Could not load rates right now. Please try again in a moment.",
      "error"
    );
    console.error(error);
  } finally {
    refreshBtn.disabled = false;
  }
}

refreshBtn.addEventListener("click", loadRates);
loadRates();
