# iGrade: An Early Academic Risk Prediction System for the Junior-High School Students of MSUN-IDS

This frontend is a standalone demonstration. It uses browser `localStorage` only; it does not connect to a database or backend API.

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
npm run preview
```

## Demo sign-in
All demo accounts use the password `iGrade26`.

| Role | Email |
|---|---|
| Teacher 1 | teacher1@msun.ids |
| Teacher 2 | teacher2@msun.ids |
| Teacher 3 | teacher3@msun.ids |
| Teacher 4 | teacher4@msun.ids |
| Teacher 5 | teacher5@msun.ids |
| Academic Head 1 | head1@msun.ids |
| Academic Head 2 | head2@msun.ids |
| Administrator | admin1@msun.ids |

## Included demo records
- 5 teacher accounts, 2 academic-head accounts, and 1 administrator account.
- Grades 7, 8, 9, and 10.
- Two sections per grade level: A and B.
- Seven sample JHS subjects per section: English, Filipino, Mathematics, Science, Araling Panlipunan, MAPEH, and TLE.
- 30 sample students in each section (240 students total).
- One sample baseline assessment per class-subject record, with demo scores.
- Gradebook "All assessments" view shows a quarter running average; selecting an individual assessment opens its score-entry rows.
- Assessment records are assigned to a quarter and a grading component (Written Work, Performance Task, or Quarterly Assessment).
- Risk Monitoring can be filtered by grade level, block, and subject.
- Report generation supports report type, grade level, block, subject, teacher, quarter/all quarters, and de-identification.

## Frontend behavior and limitations
- Class creation adds the class to the browser workspace and refreshes the class list, dashboard, and gradebook selectors.
- Student records, class records, assessment records, grades, risk reviews, and report history are stored in `localStorage`. They persist in the same browser profile, but are not shared across devices or users.
- The demo sign-in check is implemented in frontend JavaScript. These credentials are for demonstration only and are not secure production authentication.
- Risk monitoring uses a simple average-based rule: below 75 = High, 75 to below 83 = Moderate, and 83 or above = Low. These are illustrative demo thresholds, not a validated prediction model.
- Risk labels are advisory; authorized school personnel must review student records and context before deciding on support.
- CSV reports can be de-identified. Review exports before sharing them.
- Settings include editable grading component weights. The initial 20% Written Work / 60% Performance Tasks / 20% Quarterly Assessment split is an editable demo starting point only; it has not been verified as the official SCI-CUR grading policy. Confirm the official component breakdown with MSUN-IDS before institutional use.
- When a grading component has no recorded scores for a student in the selected quarter, the running-average calculation normalizes across the components that have recorded scores. It is a frontend demonstration calculation.
- Refreshing the page requires signing in again.


## Latest frontend behavior updates

- Reports no longer expose a teacher selector. Teacher accounts automatically export records from their own assigned classes; Academic Head and Administrator views use the records available to their role. CSV downloads now retain the object URL briefly to avoid cancelling downloads in some browsers.
- Student records can be removed with a confirmation. The local demo also removes that student's saved score entries and risk-review record.
- Classes can be archived and restored. Archived classes are hidden from active class and gradebook selectors while existing assessments and scores remain in local storage and can still be included in historical exports.
- Risk summary cards are keyboard-accessible filters. When a subject is selected, risk levels are computed from that student's recorded cumulative grade for that subject; without a subject filter, the overall student average is used.
- Saving an assessment score refreshes the student's overall average and risk indicator from recorded subject/quarter results. Teacher review status, notes, and follow-up date are saved locally in the browser.

All records remain demo data stored in browser localStorage. This is not a connected institutional database.

## Class roster management (local demo)

Student enrollment is managed from **Classes & Subjects → Details → Add student**. Each class/subject stores its own `studentIds` roster in browser `localStorage`. Teachers can enroll an existing student from the same grade/section or create a new student directly in that class. Removing a student removes that enrollment and the scores belonging to that class; if the student is not enrolled in any other class, the local student record and its review notes are removed as well.

The separate **Student Details** page is retained as an academic overview, not as a duplicate enrollment-management page. Teachers can filter by grade, block, subject, and student; the page displays the learner's overall average across available subjects, subject-level quarter averages, risk indicators, recorded assessment counts, and locally saved teacher-support status/notes. A teacher sees students connected to their assigned classes, while the subject summary for an eligible learner includes that learner's other active JHS subject records in the same section. Academic Heads can view the school-wide JHS dataset.

The Gradebook reads the selected class roster, so roster additions and removals are reflected in that class's gradebook. This is browser-local demonstration data, not a shared database; it stays in the same browser profile and device.

## Academic calculation consistency

The frontend uses assessment scores as the source of truth for academic summaries.
`cumulativeGrade()` calculates a subject result for one class and quarter.
`studentSubjectResults()` derives the selected student's subject results, and
`studentAcademicAverage()` averages only the subjects with recorded results.
`classAcademicAverage()` derives a class result from enrolled students.

Overview, Student Details, Academic Indicators, Risk Monitoring, Gradebook
summary values, and CSV report averages use these shared calculations. The
application-wide quarter selector is synchronized with the Gradebook quarter
selector so the academic views show the same grading period. Data remains in
browser localStorage; this is a frontend demonstration, not a shared database.


## Run iGrade with Docker

### Requirements
- Docker Desktop or a compatible Docker Engine
- Docker Compose

### Build and start the application

```bash
docker compose up --build -d
```

### Access the application

Open your browser and visit:

http://localhost:8080

### Check running containers

```bash
docker compose ps
```

### Stop the application

```bash
docker compose down
```

