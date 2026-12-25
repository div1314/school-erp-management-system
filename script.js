
const studentForm = document.getElementById("studentForm");
const studentTable = document.getElementById("studentTable");
const searchInput = document.getElementById("searchInput");

const API_URL = "http://localhost:8080/api/students";

let allStudents = [];

// LOAD STUDENTS
async function loadStudents() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load students");
        }

        allStudents = await response.json();

        updateDashboard();
        applySearch();

    } catch (error) {
        console.error("Loading Error:", error);
        alert("Students load झाले नाहीत. Backend तपासा.");
    }
}

// UPDATE DASHBOARD
function updateDashboard() {

    document.getElementById("totalStudents").textContent =
        allStudents.length;

    const uniqueCourses = new Set(
        allStudents.map(student =>
            String(student.course || "").trim().toLowerCase()
        ).filter(course => course !== "")
    );

    document.getElementById("totalCourses").textContent =
        uniqueCourses.size;
}

// DISPLAY STUDENTS
function displayStudents(students) {

    studentTable.innerHTML = "";

    if (students.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 6;
        cell.textContent = "No student records found.";
        cell.style.textAlign = "center";
        cell.style.padding = "25px";

        row.appendChild(cell);
        studentTable.appendChild(row);

        return;
    }

    students.forEach(student => {

        const row = document.createElement("tr");

        const values = [
            student.id,
            student.name,
            student.email,
            student.course,
            student.age
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value ?? "";
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        // EDIT BUTTON
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";

        editButton.addEventListener("click", function() {

            document.getElementById("name").value = student.name;
            document.getElementById("email").value = student.email;
            document.getElementById("course").value = student.course;
            document.getElementById("age").value = student.age;

            studentForm.dataset.editId = student.id;

            studentForm.querySelector(
                'button[type="submit"]'
            ).textContent = "Update Student";

            studentForm.scrollIntoView({
                behavior: "smooth"
            });
        });

        // DELETE BUTTON
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", async function() {

            const confirmDelete = confirm(
                "Are you sure you want to delete this student?"
            );

            if (!confirmDelete) return;

            try {
                const response = await fetch(
                    `${API_URL}/${student.id}`,
                    { method: "DELETE" }
                );

                if (!response.ok) {
                    throw new Error("Delete failed");
                }

                alert("Student Deleted Successfully!");

                await loadStudents();

            } catch (error) {
                console.error("Delete Error:", error);
                alert("Student delete झाला नाही!");
            }
        });

        actionCell.appendChild(editButton);
        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);
        studentTable.appendChild(row);
    });
}

// SEARCH
function applySearch() {

    const searchText = searchInput.value.toLowerCase().trim();

    const filteredStudents = allStudents.filter(student => {

        const name = String(student.name || "").toLowerCase();
        const email = String(student.email || "").toLowerCase();

        return (
            name.includes(searchText) ||
            email.includes(searchText)
        );
    });

    displayStudents(filteredStudents);
}

searchInput.addEventListener("input", applySearch);

// ADD / UPDATE STUDENT
studentForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const course = document.getElementById("course").value.trim();
    const age = document.getElementById("age").value;

    if (!name || !email || !course || !age) {
        alert("Please fill all fields!");
        return;
    }

    if (Number(age) <= 0) {
        alert("Please enter a valid age!");
        return;
    }

    const student = {
        name: name,
        email: email,
        course: course,
        age: Number(age)
    };

    const editId = studentForm.dataset.editId;

    try {

        const response = await fetch(
            editId ? `${API_URL}/${editId}` : API_URL,
            {
                method: editId ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(student)
            }
        );

        if (!response.ok) {
            throw new Error("Save operation failed");
        }

        delete studentForm.dataset.editId;

        studentForm.reset();

        studentForm.querySelector(
            'button[type="submit"]'
        ).textContent = "Add Student";

        await loadStudents();

        alert(
            editId
                ? "Student Updated Successfully!"
                : "Student Added Successfully!"
        );

    } catch (error) {
        console.error("Save Error:", error);
        alert("Operation failed! Backend चालू आहे का तपासा.");
    }
});

// LOAD DATA WHEN PAGE OPENS
loadStudents();
