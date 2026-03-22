const API_KEY = "API_KEYaeNNV3YU5KZS712WA048SRYY7KGFV6OU"; // put your Finage key here

async function fetchStock(symbol) {
  const url = `https://api.finage.co.uk/last/stock/AAPL?apikey=API_KEYaeNNV3YU5KZS712WA048SRYY7KGFV6OU`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Stock request failed for ${symbol}`);
  return res.json();
}

async function fetchCrypto(pair) {
  const url = `https://api.finage.co.uk/last/crypto/BTCUSD?apikey=API_KEYaeNNV3YU5KZS712WA048SRYY7KGFV6OU`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Crypto request failed for ${pair}`);
  return res.json();
}

async function fetchForex(pair) {
  const url = `https://api.finage.co.uk/last/forex/GBPUSD?apikey=API_KEYaeNNV3YU5KZS712WA048SRYY7KGFV6OU`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Forex request failed for ${pair}`);
  return res.json();
}

function parsePriceAndChange(data) {
  const price = data.price || data.c || data.last || data.ask || data.bid || 0;
  const change = data.change || data.dp || data.d || 0;
  return { price, change };
}

function updateCard(cardId, data) {
  const card = document.getElementById(cardId);
  if (!card) return;

  const priceEl = card.querySelector('[data-role="price"]');
  const changeEl = card.querySelector('[data-role="change"]');
  const timeEl = card.querySelector('[data-role="time"]');

  const { price, change } = parsePriceAndChange(data);

  const priceNum = typeof price === "number" ? price : Number(price);
  const changeNum = typeof change === "number" ? change : Number(change);

  priceEl.textContent =
    !Number.isNaN(priceNum) && priceNum !== 0 ? priceNum.toFixed(2) : price;

  if (!Number.isNaN(changeNum) && changeNum !== 0) {
    const formatted = changeNum.toFixed(2);
    if (changeNum > 0) {
      changeEl.textContent = `+${formatted}`;
      changeEl.classList.add("up");
      changeEl.classList.remove("down");
    } else {
      changeEl.textContent = formatted;
      changeEl.classList.add("down");
      changeEl.classList.remove("up");
    }
  } else {
    changeEl.textContent = "0.00";
    changeEl.classList.remove("up", "down");
  }

  const now = new Date();
  timeEl.textContent = `Updated: ${now.toLocaleTimeString()}`;
}

async function refreshAll() {
  const status = document.getElementById("status");
  status.textContent = "Refreshing…";

  try {
    const stockCards = document.querySelectorAll('[id^="card-stock-"]');
    const cryptoCards = document.querySelectorAll('[id^="card-crypto-"]');
    const forexCards = document.querySelectorAll('[id^="card-forex-"]');

    const stockPromises = Array.from(stockCards).map(card => {
      const symbol = card.dataset.symbol;
      return fetchStock(symbol).then(data =>
        updateCard(card.id, data)
      );
    });

    const cryptoPromises = Array.from(cryptoCards).map(card => {
      const pair = card.dataset.symbol;
      return fetchCrypto(pair).then(data =>
        updateCard(card.id, data)
      );
    });

    const forexPromises = Array.from(forexCards).map(card => {
      const pair = card.dataset.symbol;
      return fetchForex(pair).then(data =>
        updateCard(card.id, data)
      );
    });

    await Promise.all([...stockPromises, ...cryptoPromises, ...forexPromises]);

    status.textContent = "Live data updated.";
  } catch (err) {
    console.error(err);
    status.textContent = "Error fetching data (see console).";
  }
}

document.getElementById("refreshBtn").addEventListener("click", refreshAll);
refreshAll();
setInterval(refreshAll, 30000);
