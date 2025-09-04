const folderInput = document.getElementById("folderPath");
const browseBtn = document.getElementById("browseBtn");
const scanBtn = document.getElementById("scanBtn");
const resultsDiv = document.getElementById("results");
const homeDiv = document.getElementById("home");

browseBtn.addEventListener("click", async () => {
  const folderPath = await window.electronAPI.selectFolder();
  if (folderPath) folderInput.value = folderPath;
});

scanBtn.addEventListener("click", async () => {
  const folderPath = folderInput.value;
  if (!folderPath) return alert("Please enter a folder path.");

  const duplicates = await window.electronAPI.scanFolder(folderPath);

  homeDiv.style.display = "none";
  resultsDiv.style.display = "block";
  resultsDiv.innerHTML = "<h2>Duplicate Files</h2>";

  duplicates.forEach((group, idx) => {
    const groupDiv = document.createElement("div");
    groupDiv.className = "group";
    groupDiv.innerHTML = `<h3>Group ${idx + 1} (hash: ${group.hash})</h3>`;

    group.files.forEach((file) => {
      const lbl = document.createElement("label");
      lbl.innerHTML = `<input type="checkbox" value="${file}"> ${file}`;
      groupDiv.appendChild(lbl);
      groupDiv.appendChild(document.createElement("br"));
    });

    resultsDiv.appendChild(groupDiv);
  });

  const deleteBtn = document.createElement("button");
  deleteBtn.textContent = "Delete Selected";
  deleteBtn.onclick = async () => {
    const selected = Array.from(
      resultsDiv.querySelectorAll("input[type=checkbox]:checked")
    ).map(cb => cb.value);

    if (selected.length === 0) return alert("No files selected.");

    await window.electronAPI.deleteFiles(selected);
    alert("Files deleted!");

    resultsDiv.innerHTML = "";
    resultsDiv.style.display = "none";
    homeDiv.style.display = "block";
  };

  resultsDiv.appendChild(deleteBtn);

  const backBtn = document.createElement("button");
  backBtn.textContent = "Back";
  backBtn.onclick = () => {
    resultsDiv.innerHTML = "";
    resultsDiv.style.display = "none";
    homeDiv.style.display = "block";
  };
  resultsDiv.appendChild(backBtn);
});
