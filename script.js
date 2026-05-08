const editor =
document.getElementById("editor");

const fileName =
document.getElementById("fileName");

const fileInput =
document.getElementById("fileInput");

const statusText =
document.getElementById("statusText");

const wordCount =
document.getElementById("wordCount");

const charCount =
document.getElementById("charCount");

const zoomStatus =
document.getElementById("zoomStatus");

let currentZoom = 100;

/* =========================
   TAB DATA
========================= */

let tabCount = 1;

let currentTabId = 1;

let tabs = {
  1: {
    name: "Untitled",
    content: ""
  }
};

/* =========================
   STATUS
========================= */

function updateStatus(msg="Ready") {

  statusText.textContent = msg;

  updateCounts();
}

/* =========================
   COUNTS
========================= */

function updateCounts() {

  const text =
  editor.innerText || "";

  const words =
  text.trim()
  ? text.trim().split(/\s+/).length
  : 0;

  wordCount.textContent =
  words;

  charCount.textContent =
  text.length;

  zoomStatus.textContent =
  currentZoom + "%";
}

/* =========================
   SAVE CURRENT TAB CONTENT
========================= */

function saveCurrentTabContent() {

  tabs[currentTabId].content =
  editor.innerHTML;
}

/* =========================
   LOAD TAB CONTENT
========================= */

function loadTabContent(tabId) {

  editor.innerHTML =
  tabs[tabId].content;

  fileName.textContent =
  tabs[tabId].name;

  currentTabId = tabId;

  updateCounts();
}

/* =========================
   CREATE NEW TAB
========================= */

function createNewTab() {

  saveCurrentTabContent();

  tabCount++;

  const tabId = tabCount;

  tabs[tabId] = {
    name: `Untitled ${tabId}`,
    content: ""
  };

  document
  .querySelectorAll(".tab")
  .forEach(tab=>{
    tab.classList.remove("active");
  });

  const tab =
  document.createElement("div");

  tab.className =
  "tab active";

  tab.dataset.id = tabId;

  tab.innerHTML = `

    <span class="tab-name">
      Untitled ${tabId}
    </span>

    <button class="close-tab">
      ×
    </button>

  `;

  const addBtn =
  document.querySelector(".add-tab");

  document
  .getElementById("tabBar")
  .insertBefore(tab, addBtn);

  editor.innerHTML = "";

  fileName.textContent =
  `Untitled ${tabId}`;

  currentTabId = tabId;

  /* SWITCH TAB */

  tab.addEventListener(
    "click",
    ()=>{

      saveCurrentTabContent();

      document
      .querySelectorAll(".tab")
      .forEach(t=>{
        t.classList.remove("active");
      });

      tab.classList.add("active");

      loadTabContent(tabId);
    }
  );

  /* CLOSE TAB */

  tab
  .querySelector(".close-tab")
  .addEventListener(
    "click",
    (e)=>{

      e.stopPropagation();

      delete tabs[tabId];

      tab.remove();

      const firstTab =
      document.querySelector(".tab");

      if(firstTab){

        firstTab.classList.add(
          "active"
        );

        const firstId =
        Number(firstTab.dataset.id || 1);

        loadTabContent(firstId);
      }
    }
  );

  updateStatus("New File");
}

/* =========================
   FILE FUNCTIONS
========================= */

function newFile() {
  createNewTab();
}

function closeFile() {

  editor.innerHTML = "";

  tabs[currentTabId].content =
  "";

  updateStatus("File Closed");
}

function saveFile() {

  saveCurrentTabContent();

  const blob = new Blob(
    [editor.innerText],
    {type:"text/plain"}
  );

  const a =
  document.createElement("a");

  a.href =
  URL.createObjectURL(blob);

  a.download =
  tabs[currentTabId].name +
  ".txt";

  a.click();

  updateStatus("File Saved");
}

function saveAsFile() {

  saveCurrentTabContent();

  const name =
  prompt(
    "Enter file name",
    tabs[currentTabId].name
  );

  if(!name) return;

  tabs[currentTabId].name =
  name;

  fileName.textContent =
  name;

  document
  .querySelector(
    `.tab[data-id="${currentTabId}"] .tab-name`
  ).textContent = name;

  const blob = new Blob(
    [editor.innerText],
    {type:"text/plain"}
  );

  const a =
  document.createElement("a");

  a.href =
  URL.createObjectURL(blob);

  a.download = name + ".txt";

  a.click();

  updateStatus("Saved As");
}

function openFile() {
  fileInput.click();
}

/* =========================
   OPEN FILE
========================= */

fileInput.addEventListener(
  "change",
  async ()=>{

    const file =
    fileInput.files[0];

    if(!file) return;

    const text =
    await file.text();

    editor.innerText = text;

    tabs[currentTabId].content =
    text;

    tabs[currentTabId].name =
    file.name;

    fileName.textContent =
    file.name;

    document
    .querySelector(
      `.tab[data-id="${currentTabId}"] .tab-name`
    ).textContent = file.name;

    updateStatus("File Opened");
  }
);

/* =========================
   EXEC COMMAND
========================= */

function exec(cmd,value=null){

  editor.focus();

  document.execCommand(
    cmd,
    false,
    value
  );

  saveCurrentTabContent();

  updateStatus(cmd);
}

/* =========================
   FORMATTING
========================= */

function formatBold(){
  exec("bold");
}

function formatItalic(){
  exec("italic");
}

function formatUnderline(){
  exec("underline");
}

function alignText(dir){
  exec("justify"+dir);
}

function formatFontFamily(v){
  exec("fontName",v);
}

function formatFontSize(v){
  exec("fontSize",v);
}

/* =========================
   EDIT
========================= */

function cutText(){
  exec("cut");
}

function copyText(){
  exec("copy");
}

async function pasteText(){

  editor.focus();

  try{

    const text =
    await navigator
    .clipboard
    .readText();

    document.execCommand(
      "insertText",
      false,
      text
    );

    saveCurrentTabContent();

    updateStatus("Pasted");

  }catch{

    updateStatus(
      "Use Ctrl + V"
    );
  }
}

function undoAction(){
  exec("undo");
}

function redoAction(){
  exec("redo");
}

function selectAllText(){
  exec("selectAll");
}

function deleteSelection(){
  exec("delete");
}

/* =========================
   ZOOM
========================= */

function setZoom(v){

  currentZoom = v;

  editor.style.fontSize =
  (v/6.25)+"px";

  updateCounts();
}

function zoomIn(){
  setZoom(currentZoom+10);
}

function zoomOut(){
  setZoom(currentZoom-10);
}

function resetZoom(){
  setZoom(100);
}

/* =========================
   STATUS BAR
========================= */

function toggleStatusBar(){

  const bar =
  document.getElementById(
    "statusBar"
  );

  if(bar.style.display==="none"){
    bar.style.display="flex";
  }else{
    bar.style.display="none";
  }
}

/* =========================
   MENU SYSTEM
========================= */

document.addEventListener(
  "click",
  (e)=>{

    document
    .querySelectorAll(".menu-panel")
    .forEach(panel=>{

      if(
        !panel.contains(e.target)
        &&
        !e.target.matches("[data-menu]")
      ){
        panel.classList.remove(
          "open"
        );
      }
    });

    if(
      e.target.matches("[data-menu]")
    ){

      const id =
      e.target.getAttribute(
        "data-menu"
      );

      document
      .getElementById(id)
      .classList.toggle(
        "open"
      );
    }
  }
);

/* =========================
   SHORTCUTS
========================= */

document.addEventListener(
  "keydown",
  (e)=>{

    if(e.ctrlKey){

      switch(
        e.key.toLowerCase()
      ){

        case "n":
          e.preventDefault();
          newFile();
          break;

        case "o":
          e.preventDefault();
          openFile();
          break;

        case "s":
          e.preventDefault();

          if(e.shiftKey){
            saveAsFile();
          }else{
            saveFile();
          }

          break;

        case "x":
          e.preventDefault();
          cutText();
          break;

        case "c":
          e.preventDefault();
          copyText();
          break;

        case "z":
          e.preventDefault();
          undoAction();
          break;

        case "y":
          e.preventDefault();
          redoAction();
          break;

        case "a":
          e.preventDefault();
          selectAllText();
          break;
      }
    }
  }
);

/* =========================
   AUTO SAVE CONTENT
========================= */

editor.addEventListener(
  "input",
  ()=>{

    saveCurrentTabContent();

    updateCounts();
  }
);

/* =========================
   INITIALIZE FIRST TAB
========================= */

document.querySelector(".tab")
.dataset.id = 1;

updateCounts();
/* =========================
   FIRST TAB FIX
========================= */

const firstTab =
document.querySelector(".tab");

firstTab.addEventListener(
  "click",
  ()=>{

    saveCurrentTabContent();

    document
    .querySelectorAll(".tab")
    .forEach(t=>{
      t.classList.remove(
        "active"
      );
    });

    firstTab.classList.add(
      "active"
    );

    loadTabContent(1);
  }
);

/* CLOSE FIRST TAB */

firstTab
.querySelector(".close-tab")
.addEventListener(
  "click",
  (e)=>{

    e.stopPropagation();

    delete tabs[1];

    firstTab.remove();

    editor.innerHTML = "";
  }
);
/* =========================
   TABLE INSERT FEATURE
========================= */

const tableBtn =
document.getElementById(
  "tableBtn"
);

const tablePicker =
document.getElementById(
  "tablePicker"
);

const tableGrid =
document.getElementById(
  "tableGrid"
);

/* CREATE 5x5 GRID */

for(let row=1; row<=5; row++){

  for(let col=1; col<=5; col++){

    const cell =
    document.createElement("div");

    cell.className =
    "table-cell";

    /* HOVER EFFECT */

    cell.addEventListener(
      "mouseenter",
      ()=>{

        document
        .querySelectorAll(
          ".table-cell"
        )
        .forEach(c=>{
          c.classList.remove(
            "active"
          );
        });

        for(let r=1; r<=row; r++){

          for(let c=1; c<=col; c++){

            const index =
            (r-1)*5 + (c-1);

            tableGrid
            .children[index]
            .classList.add(
              "active"
            );
          }
        }
      }
    );

    /* INSERT TABLE */

    cell.addEventListener(
      "click",
      ()=>{

        insertTable(
          row,
          col
        );

        tablePicker
        .classList.remove(
          "show"
        );
      }
    );

    tableGrid.appendChild(
      cell
    );
  }
}

/* TOGGLE PICKER */

tableBtn.addEventListener(
  "click",
  ()=>{

    tablePicker
    .classList.toggle(
      "show"
    );
  }
);

/* INSERT TABLE */

function insertTable(rows,cols){

  let table =
  "<table>";

  for(let r=0; r<rows; r++){

    table += "<tr>";

    for(let c=0; c<cols; c++){

      table +=
      "<td>&nbsp;</td>";
    }

    table += "</tr>";
  }

  table += "</table><br>";

  editor.focus();

  document.execCommand(
    "insertHTML",
    false,
    table
  );

  saveCurrentTabContent();

  updateStatus(
    `Inserted ${rows}x${cols} Table`
  );
}

/* HIDE ON OUTSIDE CLICK */

document.addEventListener(
  "click",
  (e)=>{

    if(
      !tableBtn.contains(e.target)
      &&
      !tablePicker.contains(e.target)
    ){

      tablePicker.classList.remove(
        "show"
      );
    }
  }
);
/* =========================
   DARK MODE
========================= */

function toggleTheme(){

  document.body.classList.toggle(
    "dark"
  );

  const btn =
  document.getElementById(
    "themeToggle"
  );

  if(
    document.body.classList.contains(
      "dark"
    )
  ){

    btn.innerHTML = "☀️";

  }else{

    btn.innerHTML = "🌙";
  }
}