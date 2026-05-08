Product Name

Event Registration Platform (Team-Based)

🎯 Objective

Build a backend system that allows:

Registration for 3 simultaneous events
Each registration includes exactly 2 students
Enforce strict uniqueness (one student = one event)
Send email confirmations
Store data in Excel for admin verification
📌 Events

You now have 3 fixed events:

const events = [
  { id: 1, name: "Hackathon" },
  { id: 2, name: "Coding Contest" },
  { id: 3, name: "Project Expo" }
];

👉 These can be hardcoded (as you wanted earlier)

👥 Users
Students (participants)
Admin (verifies via Excel)
⚙️ Core Features
1. Registration
Select 1 event (out of 3)
Enter:
Team name
2 students (name, email, phone)
2. Team Rules
Exactly 2 students per team
Both must be different
3. Global Restriction ❗
A student:
❌ Cannot participate in multiple events
Identified by:
Email
Phone
4. Event-Level Rule
Team name must be unique within that event
5. Data Handling
MongoDB → primary storage
Excel → admin backup
6. Email System
Send confirmation to both students
No Excel attachment
🔒 Validation Rules
Rule	Description
Event ID	Must be 1, 2, or 3
Team Size	Exactly 2 students
Duplicate Student	Not allowed in same team
Global Uniqueness	Email/phone must not exist
Team Name	Unique per event
⚠️ Error Handling
Invalid event → reject
Duplicate student → reject
Email fail → log only
🚀 Future Scope
Admin dashboard
Event capacity limits
QR entry system
🔌 UPDATED API DOCUMENTATION
🌐 Base URL
http://localhost:5000/api
📌 1. Register Team
➤ Endpoint
POST /register
📥 Request Body
{
  "event_id": 1,
  "team_name": "Alpha Coders",
  "students": [
    {
      "name": "Student A",
      "email": "a@gmail.com",
      "phone": "1111111111"
    },
    {
      "name": "Student B",
      "email": "b@gmail.com",
      "phone": "2222222222"
    }
  ]
}
🔍 Validation (Updated)
Event Validation
if (![1, 2, 3].includes(event_id)) {
  return error("Invalid event");
}
✅ Success Response
{
  "message": "Registration successful"
}
❌ Error Responses
1. Invalid Event
{
  "error": "Invalid event"
}
2. Invalid Team Size
{
  "error": "2 students required"
}
3. Same Student
{
  "error": "Students must be different"
}
4. Already Registered
{
  "error": "Student already registered"
}
5. Duplicate Team Name (same event)
{
  "error": "Team name already exists for this event"
}
6. Server Error
{
  "error": "Server error"
}
🧪 Backend Validation Logic (Final)
const existing = await Registration.findOne({
  $or: [
    { "students.email": { $in: [s1.email, s2.email] } },
    { "students.phone": { $in: [s1.phone, s2.phone] } }
  ]
});
📊 Excel Output (Same)
event_id
team_name
student1_name
student1_email
student1_phone
student2_name
student2_email
student2_phone
created_at


🧠 Final System Summary (Updated)
Feature	Status
3 Events	✅
Team of 2	✅
One student = one event	✅
MongoDB	✅
Excel backup	✅
Email system	✅