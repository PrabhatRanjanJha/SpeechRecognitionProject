const textArea = document.querySelector('.textArea');
const mic = document.querySelector("i");
const saveBtn = document.querySelector('.saveBtn');
const deleteBtn = document.querySelector('.deleteBtn');
const notesCont = document.querySelector('.notesContainer');

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const recognition = new SR();
recognition.continuous = true;
recognition.interimResults = true;

let text = '';
let listening = false;
let deleteMode = false;

function createNoteElement(noteText) {
    const note = document.createElement("div");
    note.className = "note";
    note.textContent = noteText;

    note.addEventListener("click", function() {
        if (!deleteMode) return;

        notesCont.removeChild(note);
        let savedNotes = JSON.parse(localStorage.getItem("notes")) || [];
        savedNotes = savedNotes.filter(n => n !== noteText);
        localStorage.setItem("notes", JSON.stringify(savedNotes));
    });

    notesCont.appendChild(note);
}

let savedNotes = JSON.parse(localStorage.getItem("notes")) || [];
savedNotes.forEach(function(noteText) {
    createNoteElement(noteText);
});

recognition.onresult = function(event) {
    if (!listening) return;

    let current = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
        current += event.results[i][0].transcript;
        if (event.results[i].isFinal) {
            text += current + " ";
            current = "";
        }
    }
    textArea.textContent = text + current;
};

mic.addEventListener("click", function() {
    listening = !listening;
    if (listening) {
        mic.style.backgroundColor = 'red';
        mic.style.transform = 'scale(1.1)';
        recognition.start();
    } else {
        mic.style.backgroundColor = 'white';
        mic.style.transform = 'scale(1)';
        recognition.stop();
    }
});

saveBtn.addEventListener("click", function() {
    recognition.stop();

    const content = textArea.textContent.trim();
    if (content === "") return;

    createNoteElement(content);

    let savedNotes = JSON.parse(localStorage.getItem("notes")) || [];
    savedNotes.push(content);
    localStorage.setItem("notes", JSON.stringify(savedNotes));

    text = "";
    textArea.textContent = "";

    if (listening) recognition.start();
});

deleteBtn.addEventListener("click", function() {
    deleteMode = !deleteMode;
    if (deleteMode) {
        deleteBtn.textContent = "Delete Mode: ON";
        deleteBtn.classList.add("active");
    } else {
        deleteBtn.textContent = "Delete Mode: OFF";
        deleteBtn.classList.remove("active");
    }
});
