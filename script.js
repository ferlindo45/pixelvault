const galleryGrid = document.getElementById("galleryGrid");
const coverUpload = document.getElementById("coverUpload");
const secretText = document.getElementById("secretText");
const encodePin = document.getElementById("encodePin");
const saveSecretBtn = document.getElementById("saveSecretBtn");
const saveStatus = document.getElementById("saveStatus");
const vaultCanvas = document.getElementById("vaultCanvas");
const canvasPlaceholder = document.getElementById("canvasPlaceholder");
const downloadVaultImg = document.getElementById("downloadVaultImg");

const stegoUpload = document.getElementById("stegoUpload");
const decodePin = document.getElementById("decodePin");
const unlockBtn = document.getElementById("unlockBtn");
const unlockStatus = document.getElementById("unlockStatus");
const revealedText = document.getElementById("revealedText");

let hasCoverImage = false;

// --- Generate 3 Built-in Gallery Photos ---
const galleryPresets = [
  {
    title: "Senja Samudra",
    draw: (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#1e1b4b");
      g.addColorStop(0.55, "#be123c");
      g.addColorStop(1, "#f59e0b");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255, 237, 213, 0.85)";
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.58, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(15, 23, 42, 0.45)";
      ctx.fillRect(0, h * 0.65, w, h * 0.35);
    }
  },
  {
    title: "Aurora Malam",
    draw: (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#020617");
      g.addColorStop(0.5, "#065f46");
      g.addColorStop(1, "#0284c7");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      for (let i = 0; i < 35; i++) {
        ctx.fillRect((i * 73) % w, (i * 41) % (h * 0.7), 2, 2);
      }
    }
  },
  {
    title: "Geometri Biru",
    draw: (ctx, w, h) => {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, w, h);
      const colors = ["#38bdf8", "#818cf8", "#34d399"];
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = colors[i % colors.length] + "33";
        ctx.beginPath();
        ctx.arc(60 + i * 50, 120 + (i % 2 === 0 ? -35 : 35), 55, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
];

function initGallery() {
  galleryPresets.forEach((preset) => {
    const item = document.createElement("div");
    item.className = "gallery-item";

    const c = document.createElement("canvas");
    c.width = 480;
    c.height = 300;
    preset.draw(c.getContext("2d"), c.width, c.height);

    const meta = document.createElement("div");
    meta.className = "gallery-meta";
    meta.innerHTML = `<strong>${preset.title}</strong><span>Gunakan Foto</span>`;

    item.appendChild(c);
    item.appendChild(meta);

    item.addEventListener("click", () => {
      vaultCanvas.width = c.width;
      vaultCanvas.height = c.height;
      vaultCanvas.getContext("2d").drawImage(c, 0, 0);
      vaultCanvas.style.display = "block";
      canvasPlaceholder.style.display = "none";
      downloadVaultImg.classList.add("hidden");
      hasCoverImage = true;
      saveStatus.textContent = `Foto "${preset.title}" dipilih sebagai media penyimpan.`;
      document.getElementById("simpan").scrollIntoView({ behavior: "smooth" });
    });

    galleryGrid.appendChild(item);
  });
}

initGallery();

// --- Upload Custom Cover ---
coverUpload.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const img = new Image();
  img.onload = () => {
    vaultCanvas.width = img.width;
    vaultCanvas.height = img.height;
    vaultCanvas.getContext("2d").drawImage(img, 0, 0);
    vaultCanvas.style.display = "block";
    canvasPlaceholder.style.display = "none";
    downloadVaultImg.classList.add("hidden");
    hasCoverImage = true;
    saveStatus.textContent = `Foto kustom dimuat (${img.width}x${img.height} px).`;
  };
  img.src = URL.createObjectURL(file);
});

// --- Simple PIN XOR Cipher ---
function xorWithPin(bytes, pin) {
  if (!pin) return bytes;
  const key = new TextEncoder().encode(pin);
  const out = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    out[i] = bytes[i] ^ key[i % key.length];
  }
  return out;
}

// --- Encode Secret into Image (LSB) ---
saveSecretBtn.addEventListener("click", () => {
  if (!hasCoverImage) {
    saveStatus.textContent = "Pilih foto dari Galeri atau unggah foto terlebih dahulu.";
    return;
  }
  const text = secretText.value;
  if (!text) {
    saveStatus.textContent = "Masukkan data atau catatan rahasia yang ingin disimpan.";
    return;
  }

  const ctx = vaultCanvas.getContext("2d");
  const imgData = ctx.getImageData(0, 0, vaultCanvas.width, vaultCanvas.height);
  const data = imgData.data;

  // Payload: "PV1|" + text, then encrypted with PIN
  const rawBytes = new TextEncoder().encode("PV1|" + text);
  const payload = xorWithPin(rawBytes, encodePin.value);

  const totalBitsNeeded = 32 + payload.length * 8;
  const maxCapacityBits = (data.length / 4) * 3;
  if (totalBitsNeeded > maxCapacityBits) {
    saveStatus.textContent = "Data terlalu besar untuk resolusi foto ini.";
    return;
  }

  const bits = [];
  for (let i = 31; i >= 0; i--) {
    bits.push((payload.length >> i) & 1);
  }
  for (const byte of payload) {
    for (let i = 7; i >= 0; i--) {
      bits.push((byte >> i) & 1);
    }
  }

  let bitIdx = 0;
  for (let i = 0; i < data.length && bitIdx < bits.length; i += 4) {
    for (let c = 0; c < 3 && bitIdx < bits.length; c++) {
      data[i + c] = (data[i + c] & 0xfe) | bits[bitIdx++];
    }
  }

  ctx.putImageData(imgData, 0, 0);
  downloadVaultImg.href = vaultCanvas.toDataURL("image/png");
  downloadVaultImg.classList.remove("hidden");
  saveStatus.textContent = "Data berhasil dikunci & disisipkan ke foto! Silakan unduh PNG.";
});

// --- Decode Secret from Image (LSB) ---
unlockBtn.addEventListener("click", () => {
  const file = stegoUpload.files[0];
  if (!file) {
    unlockStatus.textContent = "Pilih file foto PNG terlebih dahulu.";
    return;
  }

  const img = new Image();
  img.onload = () => {
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = img.width;
    tempCanvas.height = img.height;
    const ctx = tempCanvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, img.width, img.height).data;

    const readBit = (pos) => {
      const pixelIdx = Math.floor(pos / 3) * 4;
      return data[pixelIdx + (pos % 3)] & 1;
    };

    let len = 0;
    for (let i = 0; i < 32; i++) {
      len = (len << 1) | readBit(i);
    }

    const maxBytes = Math.floor(((data.length / 4) * 3 - 32) / 8);
    if (len <= 4 || len > maxBytes) {
      unlockStatus.textContent = "Foto ini tidak berisi data PixelVault yang valid.";
      revealedText.value = "";
      return;
    }

    const encrypted = new Uint8Array(len);
    let bitPos = 32;
    for (let b = 0; b < len; b++) {
      let byte = 0;
      for (let i = 0; i < 8; i++) {
        byte = (byte << 1) | readBit(bitPos++);
      }
      encrypted[b] = byte;
    }

    const decrypted = xorWithPin(encrypted, decodePin.value);
    const decodedStr = new TextDecoder().decode(decrypted);

    if (!decodedStr.startsWith("PV1|")) {
      unlockStatus.textContent = "PIN salah atau data rusak.";
      revealedText.value = "";
      return;
    }

    revealedText.value = decodedStr.slice(4);
    unlockStatus.textContent = "Brankas terbuka! Data berhasil diekstrak.";
  };
  img.src = URL.createObjectURL(file);
});
