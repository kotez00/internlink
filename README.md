# InternLink Platform Overview

InternLink is a comprehensive platform designed to connect students with internship and attachment opportunities. It provides tailored experiences for three distinct user roles: Students, Companies, and Administrators.

## What the Project Can Do

### Core Functionality

*   **Three User Roles:** The platform supports **Students**, **Companies**, and **Administrators**, each with a dedicated dashboard and specific permissions.
*   **Dual Authentication System:** Provides secure email/password sign-up and login for all users, plus a separate, visually distinct login portal for administrators at `/admin/login`.
*   **Role-Based Dashboards:** After logging in, users are directed to a dashboard tailored to their role, providing relevant information and actions at a glance.

---

### For Students

*   **Comprehensive Profile Creation:** Students can build a detailed professional profile, including their education, work experience, skills, and personal/contact information.
*   **AI-Powered CV Parsing:** Students can upload their CV in PDF format, and the system will use AI to automatically parse the content and fill in the profile fields, saving significant time.
*   **Internship Discovery:** Students can browse, search, and filter a list of available internship and attachment opportunities.
*   **AI-Powered "Smart Match":** On any internship details page, a student can get an AI-generated match score (0-100) and a detailed explanation of how their profile aligns with the opportunity's requirements.
*   **Application Tracking:** A dedicated "My Applications" page allows students to track the real-time status of their applications (e.g., Submitted, Reviewed, Shortlisted, Accepted, Rejected).
*   **Downloadable Profile:** Students can download a well-formatted PDF of their public profile.

---

### For Companies

*   **Company Profile Management:** Companies can create and manage their own public-facing profile, complete with a logo, description, industry, and contact details.
*   **AI-Powered Profile Autofill:** Companies can upload a PDF (like a company brochure or "About Us" page) to have AI automatically populate their profile information.
*   **Job Posting Management:** Companies can create, edit, and delete internship postings. The creation form also includes an AI feature to parse and autofill details from a PDF job description.
*   **Applicant Management:** Companies can view a list of all students who have applied to their postings, review their profiles, and update the status of their applications.
*   **Reporting Dashboard:** A dedicated analytics page provides insights into recruitment efforts, including total applicants, application status funnels, and application volume over time.

---

### For Administrators

*   **Secure Admin Portal:** A protected area accessible only to users with an "admin" role.
*   **User Management:** Admins can view a list of all users, change their roles, and delete their data from the database.
*   **Company Verification:** Admins have the ability to mark company profiles as "Verified," adding a layer of trust to the platform.
*   **Platform-Wide Internship Management:** Admins can view, publish, unpublish, or delete any internship posting on the platform.

---

## What the Project Cannot Do (Current Limitations)

*   **Direct Messaging:** There is no built-in chat or messaging system for communication between students and companies.
*   **Automated Candidate Rejection:** The AI can parse CVs and match skills, but it does not automatically screen or reject candidates. All hiring decisions are made manually by the company.
*   **KYC Document Upload:** The company verification feature is a manual toggle by the admin. There is no system for companies to upload verification documents (e.g., business licenses) for review.
*   **Payment Processing:** The platform does not handle any financial transactions for paid internships.
*   **Advanced Social Features:** There are no features for students or companies to network, connect, or interact outside of the application process.
*   **Limited Authentication Providers:** While the UI shows buttons for Google and Microsoft, only email/password login is fully implemented across the board. Google sign-in is functional for initial signup but not for subsequent logins in the main login form.
# internlink
# internlink
