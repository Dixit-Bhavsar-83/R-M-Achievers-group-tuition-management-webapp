// Web App URL
const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwHE2PjYrfKCGDah8_l9fKATLf6HXqI_n3KDqK_ipdzdI4t9newafrR79RNN_RMtd0BYw/exec";
const INSTITUTE_NAME = localStorage.getItem("tm_institute"); // login page se saved

// Elements
const studentForm = document.getElementById('studentForm');
const toast = document.getElementById('toast');
const studentsTable = document.getElementById('studentsTable'); // ensure table tbody has id="studentsTable"
const totalFeesEl = document.getElementById('totalFeesEl'); // optional total fees display

// Load students from localStorage and display
function loadStudents() {
  const students = JSON.parse(localStorage.getItem('tm_students') || '[]');
  studentsTable.innerHTML = '';
  let totalFees = 0;

  students.forEach((s, index) => {
    totalFees += parseFloat(s.fees || 0);
    const row = document.createElement('tr');
    row.innerHTML = `
      <td class="px-4 py-2 text-sm">${s.name}</td>
      <td class="px-4 py-2 text-sm pdf-only">${s.class}</td>
      <td class="px-4 py-2 text-sm pdf-only">₹${s.fees}</td>
      <td class="px-4 py-2 text-sm pdf-only">${s.paymentMethod}</td>
      <td class="px-4 py-2 text-sm pdf-only">${s.paymentDate || '-'}</td>
      <td class="px-4 py-2 text-sm pdf-only">${s.notes || '-'}</td>
      <td class="px-4 py-2 text-sm flex gap-2">
        <button onclick="editStudent(${index})" class="text-yellow-400 hover:text-yellow-300">
          <i data-feather='edit'></i>
        </button>
        <button onclick="generateStudentPDF(${index})" class="text-blue-400 hover:text-blue-300">
          <i data-feather='file-text'></i>
        </button>
        <button onclick="deleteStudent(${index})" class="text-red-500 hover:text-red-400">
          <i data-feather='trash-2'></i>
        </button>
      </td>
    `;
    studentsTable.appendChild(row);
  });

  if(totalFeesEl) totalFeesEl.innerText = '₹ ' + totalFees;
  feather.replace();
}

// Form submit
studentForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('studentName').value.trim();
  const sClass = document.getElementById('studentClass').value.trim();
  let fees = parseFloat(document.getElementById('studentFees').value.trim());

  if (!name || !sClass || !fees) {
    alert('Please fill all required fields!');
    return;
  }

  if (fees < 6) fees = 6;

  const newStudent = {
    name: name,
    class: sClass,
    fees: fees,
    paymentMethod: document.getElementById('paymentMethod').value,
    paymentDate: document.getElementById('paymentDate').value,
    notes: document.getElementById('notes').value
  };

  // Save in localStorage
  let students = JSON.parse(localStorage.getItem('tm_students') || '[]');
  students.push(newStudent);
  localStorage.setItem('tm_students', JSON.stringify(students));

  // Save to Google Sheet via Web App
  fetch(WEB_APP_URL, {
    method: "POST",
    body: JSON.stringify({
      type: "student",
      institute: INSTITUTE_NAME,
      name: name,
      class: sClass,
      totalFees: fees,
      paymentMethod: newStudent.paymentMethod,
      paymentDate: newStudent.paymentDate,
      notes: newStudent.notes
    })
  })
  .then(res => res.json())
  .then(data => console.log("Student saved to Sheet:", data))
  .catch(err => console.error("Error saving student to Sheet:", err));

  // Toast message
  toast.innerText = `Student added successfully! (Fees: ₹${fees})`;
  toast.classList.add('opacity-100');
  setTimeout(() => toast.classList.remove('opacity-100'), 2000);

  // Reset form and reload table
  studentForm.reset();
  loadStudents();
});

// Initial load
loadStudents();

// Placeholder functions (implement as needed)
function editStudent(index){ alert("Edit student "+index); }
function generateStudentPDF(index){ alert("Generate PDF "+index); }
function deleteStudent(index){
  let students = JSON.parse(localStorage.getItem('tm_students') || '[]');
  students.splice(index,1);
  localStorage.setItem('tm_students', JSON.stringify(students));
  loadStudents();
}

// 1. Prevent Zooming (Keyboard & Mouse Wheel)
window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && (e.key === '+' || e.key === '-' || e.key === '=' || e.key === '0')) {
    e.preventDefault();
  }
});

window.addEventListener('wheel', (e) => {
  if (e.ctrlKey || e.metaKey) {
    e.preventDefault();
  }
}, { passive: false });


// 2. Disable Right Click (Context Menu)
document.addEventListener('contextmenu', (e) => e.preventDefault());


// 3. Disable Inspect Shortcuts (F12, Ctrl+Shift+I, etc.)
document.onkeydown = function(e) {
  // F12
  if (e.keyCode === 123) return false;

  // Ctrl+Shift+I (Inspect)
  if (e.ctrlKey && e.shiftKey && e.keyCode === 'I'.charCodeAt(0)) return false;

  // Ctrl+Shift+J (Console)
  if (e.ctrlKey && e.shiftKey && e.keyCode === 'J'.charCodeAt(0)) return false;

  // Ctrl+Shift+C (Element Select)
  if (e.ctrlKey && e.shiftKey && e.keyCode === 'C'.charCodeAt(0)) return false;

  // Ctrl+U (View Source)
  if (e.ctrlKey && e.keyCode === 'U'.charCodeAt(0)) return false;
};


// 4. Anti-Debugger (Agar koi Inspect khol bhi le, toh browser hang ho jayega)
setInterval(() => {
  (function() {
    return false;
  }['constructor']('debugger')['call']());
}, 50);