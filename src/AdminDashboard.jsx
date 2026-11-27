
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Upload,
  BookOpen,
  FileText,
  LogOut,
  Library,
  Menu,
  X,
  GraduationCap,
  Users,
} from "lucide-react";
import { supabase } from "./lib/supabase";

function AdminDashboard({ session, profile, onSignOut }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [resourceCount, setResourceCount] = useState(0);
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [invitingAdmin, setInvitingAdmin] = useState(false);
  const [adminMessage, setAdminMessage] = useState("");
  const [adminError, setAdminError] = useState("");

  const [programmes, setProgrammes] = useState([]);
  const [selectedProgramme, setSelectedProgramme] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [courseTitle, setCourseTitle] = useState("");
  const [courseLevel, setCourseLevel] = useState("100");

  const [loadingProgrammes, setLoadingProgrammes] = useState(false);
  const [savingCourse, setSavingCourse] = useState(false);
  const [courseMessage, setCourseMessage] = useState("");
  const [courseError, setCourseError] = useState("");
  // Upload material form
const [courses, setCourses] = useState([]);
const [uploadProgramme, setUploadProgramme] = useState("");
const [uploadCourse, setUploadCourse] = useState("");
const [resourceTitle, setResourceTitle] = useState("");
const [resourceType, setResourceType] = useState("Past Questions");
const [academicSession, setAcademicSession] = useState("");
const [semester, setSemester] = useState("First Semester");
const [selectedFile, setSelectedFile] = useState(null);
const [uploading, setUploading] = useState(false);
const [uploadMessage, setUploadMessage] = useState("");
const [uploadError, setUploadError] = useState("");
const [resources, setResources] = useState([]);
const [loadingResources, setLoadingResources] = useState(false);
const [resourceActionMessage, setResourceActionMessage] = useState("");
const [resourceActionError, setResourceActionError] = useState("");

  useEffect(() => {
    const loadStats = async () => {
      const { count, error } = await supabase
        .from("resources")
        .select("*", { count: "exact", head: true });

      if (error) {
        console.error("Dashboard stats error:", error.message);
        return;
      }

      setResourceCount(count ?? 0);
    };

    loadStats();
  }, []);

  useEffect(() => {
    const loadProgrammes = async () => {
      setLoadingProgrammes(true);

      const { data, error } = await supabase
        .from("programmes")
        .select("id, name")
        .order("name");

      if (error) {
        console.error("Programme loading error:", error.message);
        setCourseError("Could not load programmes. Please refresh.");
      } else {
        setProgrammes(data || []);
      }

      setLoadingProgrammes(false);
    };

    loadProgrammes();
  }, []);
  useEffect(() => {
  const loadCourses = async () => {
    if (!uploadProgramme) {
      setCourses([]);
      setUploadCourse("");
      return;
    }

    const { data, error } = await supabase
      .from("courses")
      .select("id, code, title, level")
      .eq("programme_id", Number(uploadProgramme))
      .order("code");

    if (error) {
      console.error("Course loading error:", error.message);
      setUploadError("Could not load courses for this programme.");
      return;
    }

    setCourses(data || []);
    setUploadCourse("");
    setUploadError("");
  };

  loadCourses();
}, [uploadProgramme]);

useEffect(() => {
  const loadResources = async () => {
    if (activeTab !== "resources") return;

    setLoadingResources(true);
    setResourceActionError("");

    const { data, error } = await supabase
      .from("resources")
      .select(`
        id,
        title,
        resource_type,
        academic_session,
        semester,
        file_path,
        published,
        created_at,
        courses (
          code,
          title,
          level,
          programmes (
            name
          )
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Resource loading error:", error.message);
      setResourceActionError("Could not load academic resources.");
    } else {
      setResources(data || []);
    }

    setLoadingResources(false);
  };

  loadResources();
}, [activeTab]);

useEffect(() => {
  const loadResources = async () => {
    if (activeTab !== "resources") return;

    setLoadingResources(true);
    setResourceActionError("");

    const { data, error } = await supabase
      .from("resources")
      .select(`
        id,
        title,
        resource_type,
        academic_session,
        semester,
        file_path,
        published,
        created_at,
        courses (
          code,
          title,
          level,
          programmes (
            name
          )
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Resource loading error:", error.message);
      setResourceActionError("Could not load academic resources.");
    } else {
      setResources(data || []);
    }

    setLoadingResources(false);
  };

  loadResources();
}, [activeTab]);

  const handleCreateCourse = async (e) => {
    e.preventDefault();

    setCourseMessage("");
    setCourseError("");

    if (!selectedProgramme || !courseCode.trim() || !courseTitle.trim()) {
      setCourseError("Please complete all course details.");
      return;
    }

    setSavingCourse(true);

    const { error } = await supabase.from("courses").insert({
      programme_id: Number(selectedProgramme),
      code: courseCode.trim().toUpperCase(),
      title: courseTitle.trim(),
      level: Number(courseLevel),
    });

    if (error) {
      console.error("Course creation error:", error.message);

      if (error.code === "23505") {
        setCourseError("This course already exists for the selected programme and level.");
      } else {
        setCourseError(error.message);
      }

      setSavingCourse(false);
      return;
    }

    setCourseMessage("Course created successfully!");

    setCourseCode("");
    setCourseTitle("");
    setCourseLevel("100");
    setSavingCourse(false);
  };
const handleUploadMaterial = async (e) => {
  e.preventDefault();

  setUploadMessage("");
  setUploadError("");

  if (
    !uploadProgramme ||
    !uploadCourse ||
    !resourceTitle.trim() ||
    !academicSession.trim() ||
    !selectedFile
  ) {
    setUploadError("Please complete all fields and select a file.");
    return;
  }

  const allowedTypes = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/msword",
  "image/jpeg",
  "image/png",
  "image/webp",
];

if (!allowedTypes.includes(selectedFile.type)) {
  setUploadError(
    "Only PDF, DOC, DOCX, JPG, PNG, and WEBP files are allowed."
  );
  return;
}

  if (selectedFile.size > 20 * 1024 * 1024) {
    setUploadError("File size must not exceed 20 MB.");
    return;
  }

  setUploading(true);

  const safeFileName = selectedFile.name
    .replace(/[^a-zA-Z0-9._-]/g, "_");

  const filePath = `${uploadProgramme}/${Date.now()}-${safeFileName}`;

  const { error: storageError } = await supabase.storage
    .from("academic-resources")
    .upload(filePath, selectedFile);

  if (storageError) {
    console.error("File upload error:", storageError.message);
    setUploadError(storageError.message);
    setUploading(false);
    return;
  }

  const { error: databaseError } = await supabase
    .from("resources")
    .insert({
      course_id: Number(uploadCourse),
      title: resourceTitle.trim(),
      resource_type: resourceType,
      academic_session: academicSession.trim(),
      semester: semester,
      file_path: filePath,
      uploaded_by: session.user.id,
      published: false,
    });

  if (databaseError) {
    console.error("Resource save error:", databaseError.message);

    await supabase.storage
      .from("academic-resources")
      .remove([filePath]);

    setUploadError(databaseError.message);
    setUploading(false);
    return;
  }

  setUploadMessage("Material uploaded successfully! It is currently unpublished.");
  setResourceTitle("");
  setAcademicSession("");
  setSemester("First Semester");
  setSelectedFile(null);

  e.target.reset();
  setUploading(false);
};

const handleInviteAdmin = async (e) => {
  e.preventDefault();

  setAdminMessage("");
  setAdminError("");
  setInvitingAdmin(true);

  const { data, error } = await supabase.functions.invoke(
    "invite-admin",
    {
      body: {
        full_name: adminName.trim(),
        email: adminEmail.trim(),
      },
    }
  );

  if (error) {
  let details = error.message;

  try {
    const response = await error.context.json();
    details = response.error || details;
  } catch {
    // Keep the original error message.
  }

  console.error("Admin invitation error:", details);
  setAdminError(details);
} else if (data?.error) {
  setAdminError(data.error);
} else {
    setAdminMessage("Administrator invitation sent successfully!");
    setAdminName("");
    setAdminEmail("");
  }

  setInvitingAdmin(false);
};

const handleTogglePublish = async (resource) => {
  setResourceActionMessage("");
  setResourceActionError("");

  const { error } = await supabase
    .from("resources")
    .update({ published: !resource.published })
    .eq("id", resource.id);

  if (error) {
    console.error("Resource update error:", error.message);
    setResourceActionError(error.message);
    return;
  }

  setResources((current) =>
    current.map((item) =>
      item.id === resource.id
        ? { ...item, published: !resource.published }
        : item
    )
  );

  setResourceActionMessage(
    resource.published
      ? "Material unpublished."
      : "Material published successfully."
  );
};

const handleDeleteResource = async (resource) => {
  const confirmed = window.confirm(
    `Are you sure you want to delete "${resource.title}"?`
  );

  if (!confirmed) return;

  setResourceActionMessage("");
  setResourceActionError("");

  const { error: deleteError } = await supabase
    .from("resources")
    .delete()
    .eq("id", resource.id);

  if (deleteError) {
    console.error("Resource deletion error:", deleteError.message);
    setResourceActionError(deleteError.message);
    return;
  }

  const { error: storageError } = await supabase.storage
    .from("academic-resources")
    .remove([resource.file_path]);

  setResources((current) =>
    current.filter((item) => item.id !== resource.id)
  );

  if (storageError) {
    console.error("Storage cleanup error:", storageError.message);
    setResourceActionError(
      "The resource record was deleted, but its stored file could not be removed."
    );
  } else {
    setResourceActionMessage("Material deleted successfully.");
  }
};
  const navigation = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "courses", label: "Manage Courses", icon: GraduationCap },
  { id: "upload", label: "Upload Material", icon: Upload },
  { id: "resources", label: "Manage Resources", icon: BookOpen },
  { id: "admins", label: "Manage Admins", icon: Users },
];
  return (
    <div className="admin-dashboard">
      <aside className={`admin-sidebar ${menuOpen ? "open" : ""}`}>
        <div className="admin-brand">
          <Library size={28} />
          <div>
            <h2>KDU ScholarHub</h2>
            <span>Administration</span>
          </div>
        </div>

        <nav>
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={activeTab === item.id ? "active" : ""}
                onClick={() => {
                  setActiveTab(item.id);
                  setMenuOpen(false);
                }}
              >
                <Icon size={19} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <button className="admin-signout" onClick={onSignOut}>
          <LogOut size={19} />
          Sign Out
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <button
            className="admin-menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>

          <div>
            <h1>
              {activeTab === "overview"
                ? "Dashboard Overview"
                : navigation.find((item) => item.id === activeTab)?.label}
            </h1>
            <p>Welcome, {profile?.full_name || "Administrator"}</p>
          </div>
        </header>

        {activeTab === "overview" && (
          <section className="admin-overview">
            <div className="admin-welcome">
              <h2>Welcome to KDU ScholarHub</h2>
              <p>
                Manage academic resources and make quality
                study materials accessible to KDU students.
              </p>
            </div>

            <div className="admin-stat-grid">
              <article className="admin-stat-card">
                <FileText size={27} />
                <span>Total Resources</span>
                <strong>{resourceCount}</strong>
              </article>

              <article className="admin-stat-card">
                <GraduationCap size={27} />
                <span>Total Programmes</span>
                <strong>{programmes.length}</strong>
              </article>
            </div>
          </section>
        )}

        {activeTab === "courses" && (
          <section className="admin-content">
            <h2>Create a New Course</h2>
            <p>Add a course and assign it to its academic programme.</p>

            <form className="admin-form" onSubmit={handleCreateCourse}>
              <label htmlFor="course-programme">Programme</label>
              <select
                id="course-programme"
                value={selectedProgramme}
                onChange={(e) => setSelectedProgramme(e.target.value)}
                required
              >
                <option value="">
                  {loadingProgrammes ? "Loading programmes..." : "Select programme"}
                </option>

                {programmes.map((programme) => (
                  <option key={programme.id} value={programme.id}>
                    {programme.name}
                  </option>
                ))}
              </select>

              <label htmlFor="course-code">Course Code</label>
              <input
                id="course-code"
                type="text"
                placeholder="e.g. CSC101"
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                required
              />

              <label htmlFor="course-title">Course Title</label>
              <input
                id="course-title"
                type="text"
                placeholder="e.g. Introduction to Computer Science"
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                required
              />

              <label htmlFor="course-level">Academic Level</label>
              <select
                id="course-level"
                value={courseLevel}
                onChange={(e) => setCourseLevel(e.target.value)}
              >
                <option value="100">100 Level</option>
                <option value="200">200 Level</option>
                <option value="300">300 Level</option>
                <option value="400">400 Level</option>
                <option value="500">500 Level</option>
              </select>

              {courseError && (
                <p className="form-error">{courseError}</p>
              )}

              {courseMessage && (
                <p className="form-success">{courseMessage}</p>
              )}

              <button type="submit" disabled={savingCourse || loadingProgrammes}>
                {savingCourse ? "Creating Course..." : "Create Course"}
              </button>
            </form>
          </section>
        )}

        {activeTab === "upload" && (
  <section className="admin-content">
    <h2>Upload Academic Material</h2>
    <p>Upload study materials for KDU students.</p>

    <form className="admin-form" onSubmit={handleUploadMaterial}>
      <label htmlFor="upload-programme">Programme</label>
      <select
        id="upload-programme"
        value={uploadProgramme}
        onChange={(e) => setUploadProgramme(e.target.value)}
        required
      >
        <option value="">Select programme</option>
        {programmes.map((programme) => (
          <option key={programme.id} value={programme.id}>
            {programme.name}
          </option>
        ))}
      </select>

      <label htmlFor="upload-course">Course</label>
      <select
        id="upload-course"
        value={uploadCourse}
        onChange={(e) => setUploadCourse(e.target.value)}
        required
        disabled={!uploadProgramme || courses.length === 0}
      >
        <option value="">Select course</option>
        {courses.map((course) => (
          <option key={course.id} value={course.id}>
            {course.code} — {course.title} ({course.level} Level)
          </option>
        ))}
      </select>

      {uploadProgramme && courses.length === 0 && (
        <p className="form-error">
          No courses found for this programme. Add a course under Manage Courses first.
        </p>
      )}

      <label htmlFor="resource-title">Material Title</label>
      <input
        id="resource-title"
        type="text"
        placeholder="e.g. CSC101 First Semester Lecture Notes"
        value={resourceTitle}
        onChange={(e) => setResourceTitle(e.target.value)}
        required
      />

      <label htmlFor="resource-type">Material Type</label>
      <select
        id="resource-type"
        value={resourceType}
        onChange={(e) => setResourceType(e.target.value)}
      >
        <option value="Past Questions">Past Questions</option>
        <option value="Lecture Notes">Lecture Notes</option>
        <option value="Textbooks">Textbooks</option>
        <option value="Study Guides">Study Guides</option>
      </select>

      <label htmlFor="academic-session">Academic Session</label>
      <input
        id="academic-session"
        type="text"
        placeholder="e.g. 2025/2026"
        value={academicSession}
        onChange={(e) => setAcademicSession(e.target.value)}
        required
      />

      <label htmlFor="resource-semester">Semester</label>
<select
  id="resource-semester"
  value={semester}
  onChange={(e) => setSemester(e.target.value)}
>
  <option value="First Semester">First Semester</option>
  <option value="Second Semester">Second Semester</option>
</select>

      <label htmlFor="material-file">
  Select File (PDF, DOC, DOCX, JPG, PNG, WEBP)
</label>

<input
  id="material-file"
  type="file"
  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
  required
/>

      <p className="text-sm">
        Maximum file size: 20 MB. Uploaded materials remain unpublished until approved.
      </p>

      {uploadError && (
        <p className="form-error">{uploadError}</p>
      )}

      {uploadMessage && (
        <p className="form-success">{uploadMessage}</p>
      )}

      <button
        type="submit"
        disabled={uploading || courses.length === 0}
      >
        {uploading ? "Uploading Material..." : "Upload Material"}
      </button>
    </form>
  </section>
)}

        {activeTab === "resources" && (
  <section className="admin-content">
    <h2>Manage Academic Resources</h2>
    <p>Review, publish, unpublish, or delete uploaded materials.</p>

    {resourceActionError && (
      <p className="form-error">{resourceActionError}</p>
    )}

    {resourceActionMessage && (
      <p className="form-success">{resourceActionMessage}</p>
    )}

    {loadingResources ? (
      <p>Loading resources...</p>
    ) : resources.length === 0 ? (
      <p>No materials have been uploaded yet.</p>
    ) : (
      <div className="resource-list">
        {resources.map((resource) => (
          <article className="resource-card" key={resource.id}>
            <div>
              <h3>{resource.title}</h3>

              <p>
                {resource.courses?.code} — {resource.courses?.title} (
                {resource.courses?.level} Level)
              </p>

              <p>{resource.courses?.programmes?.name}</p>

              <p>
                {resource.resource_type} · {resource.academic_session} · {resource.semester || "Semester not specified"}
              </p>

              <span
                className={
                  resource.published
                    ? "resource-status published"
                    : "resource-status unpublished"
                }
              >
                {resource.published ? "Published" : "Unpublished"}
              </span>
            </div>

            <div className="resource-actions">
              <button
                type="button"
                onClick={() => handleTogglePublish(resource)}
              >
                {resource.published ? "Unpublish" : "Publish"}
              </button>

              <button
                type="button"
                onClick={() => handleDeleteResource(resource)}
              >
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>
    )}
  </section>
)}

      {activeTab === "admins" && (
        <section className="admin-content">
          <h2>Manage Admins</h2>
          <p>Invite another administrator to manage KDU ScholarHub.</p>

          <form className="admin-form" onSubmit={handleInviteAdmin}>
            <label htmlFor="admin-name">Full Name</label>
            <input
              id="admin-name"
              type="text"
              placeholder="Enter administrator's full name"
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              required
            />

            <label htmlFor="admin-email">Email Address</label>
            <input
              id="admin-email"
              type="email"
              placeholder="Enter administrator's email"
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              required
            />

            {adminError && (
              <p className="form-error">{adminError}</p>
            )}

            {adminMessage && (
              <p className="form-success">{adminMessage}</p>
            )}

            <button type="submit" disabled={invitingAdmin}>
              {invitingAdmin ? "Sending Invitation..." : "Send Invitation"}
            </button>
          </form>
        </section>
      )}

      </main>
    </div>
  );
}

export default AdminDashboard;
