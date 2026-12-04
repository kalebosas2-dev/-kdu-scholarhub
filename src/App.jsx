
import "./App.css";
import AdminDashboard from "./AdminDashboard";
import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";
import {
  BookOpen,
  Search,
  Download,
  FileText,
  GraduationCap,
  Menu,
  X,
  ArrowRight,
  Library,
  BookMarked,
  Users,
  ChevronRight,
  Clock,
  ShieldCheck,
} from "lucide-react";
import "./index.css";

const faculties = [
  {
    name: "Faculty of Applied Sciences",
    departments: [
      {
        name: "Department of Biological Sciences",
        programmes: ["Biochemistry", "Microbiology", "Biology"],
      },
      {
        name: "Department of Chemical Sciences",
        programmes: ["Chemistry", "Industrial Chemistry"],
      },
      {
        name: "Department of Mathematical and Computing Sciences",
        programmes: [
          "Computer Science",
          "Cyber Security",
          "Software Engineering",
          "Information Technology",
          "Statistics",
        ],
      },
      {
        name: "Department of Physical Sciences",
        programmes: ["Physics with Electronics"],
      },
    ],
  },
  {
    name: "Faculty of Basic Medical Sciences",
    departments: [
      {
        name: "Human Anatomy",
        programmes: ["Human Anatomy"],
      },
      {
        name: "Physiology",
        programmes: ["Physiology"],
      },
      {
        name: "Public Health",
        programmes: ["Public Health"],
      },
      {
        name: "Medical Laboratory Science",
        programmes: ["Medical Laboratory Science"],
      },
      {
        name: "Nursing Science",
        programmes: ["Nursing Science"],
      },
    ],
  },
  {
    name: "Faculty of Arts, Management, and Social Sciences",
    departments: [
      {
        name: "Arts and Humanities",
        programmes: [
          "English Language and Literary Studies",
          "History and Diplomatic Studies",
        ],
      },
      {
        name: "Management and Social Sciences",
        programmes: [
          "Accounting",
          "Banking and Finance",
          "Business Administration",
          "Economics",
          "Political Science",
          "Mass Communication",
        ],
      },
    ],
  },
  {
    name: "Faculty of Law",
    departments: [
      {
        name: "Department of Law",
        programmes: ["LL.B"],
      },
    ],
  },
  {
    name: "Faculty of Media and Information Studies",
    departments: [
      {
        name: "Media and Information Studies",
        programmes: [
          "Mass Communication",
          "Information and Media Studies",
          "Public Relations",
          "Film and Multimedia Studies",
          "Broadcasting",
        ],
      },
    ],
  },
];

function App() {
  const [search, setSearch] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [selectedProgramme, setSelectedProgramme] = useState(null);
  const [selectedLevel, setSelectedLevel] = useState("100 Level");
  const [resourceType, setResourceType] = useState("All Materials");
  const [semesterFilter, setSemesterFilter] = useState("All Semesters");

  const [homepageResources, setHomepageResources] = useState([]);
  const [loadingHomepageResources, setLoadingHomepageResources] =
    useState(true);

const [allResources, setAllResources] = useState([]);
const [loadingAllResources, setLoadingAllResources] = useState(true);
const [allResourceType, setAllResourceType] = useState("All Materials");
const [allResourceSearch, setAllResourceSearch] = useState("");

  const [publishedResources, setPublishedResources] = useState([]);
  const [loadingProgrammeResources, setLoadingProgrammeResources] =
    useState(false);
  const [programmeResourceError, setProgrammeResourceError] = useState("");

  const [previewUrl, setPreviewUrl] = useState("");
  const [previewType, setPreviewType] = useState("");
  const [previewLoading, setPreviewLoading] = useState(false);

  const [session, setSession] = useState(null);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [forgotPassword, setForgotPassword] = useState(false);
  const [resetEmailMessage, setResetEmailMessage] = useState("");

  const [profile, setProfile] = useState(null);
  const [passwordRecovery, setPasswordRecovery] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  // Load homepage resources
  useEffect(() => {
    const loadHomepageResources = async () => {
      const { data, error } = await supabase
        .from("resources")
        .select(`
          id,
          title,
          resource_type,
          file_path,
          academic_session,
          semester,
          courses (
            code,
            title,
            level
          )
        `)
        .eq("published", true)
        .order("created_at", { ascending: false })
        .limit(3);

      if (error) {
        console.error("Homepage resources error:", error.message);
      } else {
        setHomepageResources(data || []);
      }

      setLoadingHomepageResources(false);
    };

    loadHomepageResources();
  }, []);

// Load all published resources
useEffect(() => {
  const loadAllResources = async () => {
    const { data, error } = await supabase
      .from("resources")
      .select(`
        id,
        title,
        resource_type,
        file_path,
        academic_session,
        semester,
        courses (
          code,
          title,
          level
        )
      `)
      .eq("published", true)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("All resources error:", error.message);
    } else {
      setAllResources(data || []);
    }

    setLoadingAllResources(false);
  };

  loadAllResources();
}, []);

  // Check Supabase authentication session
  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;

      if (error) {
        console.error("Session error:", error.message);
      }

      console.log(
        "Supabase session:",
        data?.session ? "Active" : "No active session"
      );

      setSession(data?.session ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, currentSession) => {
      if (!mounted) return;

      if (
        event === "PASSWORD_RECOVERY" ||
        (event === "SIGNED_IN" &&
          window.location.hash.includes("type=invite"))
      ) {
        setPasswordRecovery(true);
      }

      setSession(currentSession);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Detect password recovery and invitation links
  useEffect(() => {
    const hash = window.location.hash;

    if (
      hash.includes("type=recovery") ||
      hash.includes("type=invite")
    ) {
      setPasswordRecovery(true);
    }
  }, []);

  // Load administrator profile
  useEffect(() => {
    let mounted = true;

    const loadProfile = async () => {
      if (!session) {
        setProfile(null);
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, role, programme_id")
        .eq("id", session.user.id)
        .maybeSingle();

      if (!mounted) return;

      if (error) {
        console.error("Profile error:", error.message);
      }

      console.log("Administrator profile:", data);
      setProfile(data);
    };

    loadProfile();

    return () => {
      mounted = false;
    };
  }, [session]);

  // Administrator login
  const handleAdminLogin = async (e) => {
    e.preventDefault();

    setLoginError("");
    setLoginLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password: loginPassword,
    });

    if (error) {
      setLoginError(error.message);
    }

    setLoginLoading(false);
  };

  // Forgot password
  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setResetEmailMessage("");

    if (!loginEmail.trim()) {
      setResetEmailMessage("Please enter your admin email address.");
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(
      loginEmail.trim(),
      {
        redirectTo: window.location.origin,
      }
    );

    if (error) {
      setResetEmailMessage(error.message);
    } else {
      setResetEmailMessage(
        "Password reset link sent! Check your email."
      );
    }
  };

  // Update administrator password
  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    setPasswordMessage("");

    if (newPassword.length < 8) {
      setPasswordMessage(
        "Password must contain at least 8 characters."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage("The passwords do not match.");
      return;
    }

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      setPasswordMessage(error.message);
      return;
    }

    setPasswordMessage(
      "Password successfully created! You can now sign in."
    );

    setNewPassword("");
    setConfirmPassword("");
    setPasswordRecovery(false);

    window.history.replaceState(
      null,
      "",
      window.location.pathname
    );
  };

  // Load programme resources
  useEffect(() => {
    const loadProgrammeResources = async () => {
      if (!selectedProgramme) {
        setPublishedResources([]);
        return;
      }

      setLoadingProgrammeResources(true);
      setProgrammeResourceError("");

      const { data: programme, error: programmeError } =
        await supabase
          .from("programmes")
          .select("id")
          .eq("name", selectedProgramme)
          .limit(1)
          .maybeSingle();

      if (programmeError || !programme) {
        console.error(
          "Programme lookup error:",
          programmeError
        );

        setProgrammeResourceError(
          "Could not find this programme."
        );
        setPublishedResources([]);
        setLoadingProgrammeResources(false);
        return;
      }

      const { data, error } = await supabase
        .from("resources")
        .select(`
          id,
          title,
          resource_type,
          academic_session,
          semester,
          file_path,
          courses!inner (
            code,
            title,
            level,
            programme_id
          )
        `)
        .eq("published", true)
        .eq("courses.programme_id", programme.id)
        .eq(
          "courses.level",
          Number(selectedLevel.replace(" Level", ""))
        )
        .order("created_at", { ascending: false });

      if (error) {
        console.error(
          "Programme resources error:",
          error.message
        );

        setProgrammeResourceError(
          "Could not load academic materials."
        );
        setPublishedResources([]);
      } else {
        setPublishedResources(data || []);
      }

      setLoadingProgrammeResources(false);
    };

    loadProgrammeResources();
  }, [selectedProgramme, selectedLevel]);

  // Filter homepage resources
  const filteredResources = homepageResources.filter((item) =>
    `${item.title} ${item.courses?.code || ""} ${
      item.resource_type
    } ${item.courses?.level || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Filter all published resources
const filteredAllResources = allResources.filter((resource) => {
  const matchesType =
    allResourceType === "All Materials" ||
    resource.resource_type === allResourceType;

  const searchText =
    `${resource.title} ${resource.courses?.code || ""} ${
      resource.resource_type
    } ${resource.courses?.level || ""}`.toLowerCase();

  const matchesSearch = searchText.includes(
    allResourceSearch.toLowerCase()
  );

  return matchesType && matchesSearch;
});

  // Filter programme resources
  const filteredProgrammeResources = publishedResources.filter(
    (resource) => {
      const matchesType =
        resourceType === "All Materials" ||
        resource.resource_type === resourceType;

      const matchesSemester =
        semesterFilter === "All Semesters" ||
        resource.semester === semesterFilter;

      return matchesType && matchesSemester;
    }
  );

  // Download resource
  const handleDownloadResource = async (resource) => {
    const { data, error } = await supabase.storage
      .from("academic-resources")
      .createSignedUrl(resource.file_path, 60, {
        download: true,
      });

    if (error) {
      console.error("Download error:", error.message);
      alert("Unable to download this material. Please try again.");
      return;
    }

    window.open(
      data.signedUrl,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // Preview PDF or image resource
  const handlePreviewResource = async (resource) => {
    const filePath = resource.file_path.toLowerCase();

    const isPdf = filePath.endsWith(".pdf");

    const isImage =
      filePath.endsWith(".jpg") ||
      filePath.endsWith(".jpeg") ||
      filePath.endsWith(".png") ||
      filePath.endsWith(".webp");

    if (!isPdf && !isImage) return;

    setPreviewType(isPdf ? "pdf" : "image");
    setPreviewLoading(true);
    setPreviewUrl("");

    const { data, error } = await supabase.storage
      .from("academic-resources")
      .createSignedUrl(resource.file_path, 300);

    setPreviewLoading(false);

    if (error) {
      console.error("Preview error:", error.message);
      alert("Unable to preview this material. Please try again.");
      return;
    }

    setPreviewUrl(data.signedUrl);
  };

  // Password recovery page
  if (passwordRecovery) {
    return (
      <div className="password-page">
        <div className="password-card">
          <h1 className="text-2xl font-bold mb-2">
            Set Your Admin Password
          </h1>

          <p className="text-gray-600 mb-6">
            Create a secure password for your KDU ScholarHub
            administrator account.
          </p>

          <form
            onSubmit={handlePasswordUpdate}
            className="space-y-4"
          >
            <input
              type="password"
              placeholder="New password"
              value={newPassword}
              onChange={(e) =>
                setNewPassword(e.target.value)
              }
              className="w-full border rounded-lg p-3"
              required
            />

            <input
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) =>
                setConfirmPassword(e.target.value)
              }
              className="w-full border rounded-lg p-3"
              required
            />

            <button
              type="submit"
              className="w-full bg-green-700 text-white p-3 rounded-lg font-semibold"
            >
              Save Password
            </button>
          </form>

          {passwordMessage && (
            <p className="password-message">
              {passwordMessage}
            </p>
          )}
        </div>
      </div>
    );
  }

  // Administrator login page
  if (showAdminLogin && !session) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h2>Admin Login</h2>

          <p>
            Sign in to manage KDU ScholarHub resources.
          </p>

          {forgotPassword ? (
            <form onSubmit={handleForgotPassword}>
              <input
                type="email"
                placeholder="Enter your admin email"
                value={loginEmail}
                onChange={(e) =>
                  setLoginEmail(e.target.value)
                }
                required
              />

              <button type="submit">
                Send Reset Link
              </button>
            </form>
          ) : (
            <form onSubmit={handleAdminLogin}>
              <input
                type="email"
                placeholder="Admin email"
                value={loginEmail}
                onChange={(e) =>
                  setLoginEmail(e.target.value)
                }
                required
              />

              <input
                type="password"
                placeholder="Password"
                value={loginPassword}
                onChange={(e) =>
                  setLoginPassword(e.target.value)
                }
                required
              />

              {loginError && (
                <p className="auth-error">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loginLoading}
              >
                {loginLoading
                  ? "Signing in..."
                  : "Sign In"}
              </button>
            </form>
          )}

          <button
            type="button"
            className="auth-back"
            onClick={() => {
              setForgotPassword(!forgotPassword);
              setResetEmailMessage("");
              setLoginError("");
            }}
          >
            {forgotPassword
              ? "Back to Login"
              : "Forgot Password?"}
          </button>

          {resetEmailMessage && (
            <p className="auth-error">
              {resetEmailMessage}
            </p>
          )}

          <button
            type="button"
            className="auth-back"
            onClick={() => {
              setShowAdminLogin(false);
              setForgotPassword(false);
              setResetEmailMessage("");
            }}
          >
            Back to Homepage
          </button>
        </div>
      </div>
    );
  }

  // Administrator dashboard
  if (session && profile?.role === "admin") {
    return (
      <AdminDashboard
        session={session}
        profile={profile}
        onSignOut={async () => {
          const { error } = await supabase.auth.signOut();

          if (error) {
            console.error(
              "Sign out error:",
              error.message
            );
          }
        }}
      />
    );
  }

  // Public homepage
  return (
    <div className="app">
      <nav className="navbar">
        <a href="#home" className="brand">
          <div className="brand-icon">
            <GraduationCap size={27} />
          </div>

          <div>
            <h2>KDU ScholarHub</h2>
            <span>Learn. Access. Excel.</span>
          </div>
        </a>

        <div
          className={`nav-links ${
            mobileMenu ? "show" : ""
          }`}
        >
          <a
            href="#home"
            onClick={() => setMobileMenu(false)}
          >
            Home
          </a>

          <a
            href="#resources"
            onClick={() => setMobileMenu(false)}
          >
            Resources
          </a>

          <a
            href="#faculties"
            onClick={() => setMobileMenu(false)}
          >
            Faculties
          </a>

          <a
            href="#about"
            onClick={() => setMobileMenu(false)}
          >
            About
          </a>

          <button
            className="admin-login-link"
            onClick={() => {
              setShowAdminLogin(true);
              setMobileMenu(false);
            }}
          >
            Admin Login
          </button>
        </div>

        <a href="#all-resources" className="nav-button">
          Explore Materials <ArrowRight size={16} />
        </a>

        <button
          className="menu-toggle"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Toggle navigation"
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>
      </nav>

      <main>
        {/* Hero section */}
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="eyebrow">
              <BookOpen size={15} /> YOUR ACADEMIC RESOURCE CENTRE
            </span>

            <h1>
              Your Academic Journey,
              <span> Made Easier.</span>
            </h1>

            <p>
              Access past questions, lecture notes, study materials
              and academic resources in one place. Everything you
              need to stay prepared throughout your journey at
              KolaDaisi University.
            </p>

            <div className="hero-actions">
              <a
                href="#all-resources"
                className="primary-button"
              >
                Explore Resources <ArrowRight size={18} />
              </a>

              <a
                href="#faculties"
                className="secondary-button"
              >
                Browse Faculties
              </a>
            </div>

            <div className="hero-note">
              <ShieldCheck size={17} />
              Free academic resources for every KDU student
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-card visual-main">
              <div className="visual-icon">
                <Library size={38} />
              </div>

              <h3>Your Digital Library</h3>
              <p>
                Knowledge and resources, all in one place.
              </p>

              <div className="visual-lines">
                <span></span>
                <span></span>
                <span></span>
              </div>

              <div className="visual-bottom">
                <BookMarked size={20} />
                <span>
                  Study smarter, prepare better.
                </span>
              </div>
            </div>

            <div className="floating-card float-top">
              <FileText size={22} />
              <div>
                <strong>Past Questions</strong>
                <small>Prepare with confidence</small>
              </div>
            </div>

            <div className="floating-card float-bottom">
              <Download size={22} />
              <div>
                <strong>Easy Downloads</strong>
                <small>Access materials anytime</small>
              </div>
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section className="stats">
          <div>
            <BookOpen size={24} />
            <span>
              <strong>Academic</strong>
              <small>Resources</small>
            </span>
          </div>

          <div>
            <GraduationCap size={25} />
            <span>
              <strong>All Levels</strong>
              <small>100L and above</small>
            </span>
          </div>

          <div>
            <Download size={24} />
            <span>
              <strong>Free Access</strong>
              <small>Download materials</small>
            </span>
          </div>

          <div>
            <Users size={25} />
            <span>
              <strong>One Community</strong>
              <small>For all KDU students</small>
            </span>
          </div>
        </section>

        {/* Homepage resources */}
        <section
          className="resources-section section"
          id="resources"
        >
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                EXPLORE OUR LIBRARY
              </span>

              <h2>Recently Added</h2>

              <p>
                Search for the resources you need to excel
                academically.
              </p>
            </div>

            <a href="#all-resources" className="text-link">
              Explore all <ArrowRight size={17} />
            </a>
          </div>

          <div className="search-box">
            <Search size={21} />

            <input
              type="text"
              placeholder="Search course code, title or material..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <button
              onClick={() => setSearch(search.trim())}
            >
              Search
            </button>
          </div>

          <div className="resource-grid">
            {loadingHomepageResources ? (
              <p>Loading academic resources...</p>
            ) : filteredResources.length > 0 ? (
              filteredResources.map((resource) => (
                <article
                  className="resource-card"
                  key={resource.id}
                >
                  <div className="resource-icon">
                    <FileText size={25} />
                  </div>

                  <span className="resource-type">
                    {resource.resource_type}
                  </span>

                  <h3>{resource.title}</h3>

                  <div className="resource-meta">
                    <span>
                      {resource.courses?.code}
                    </span>

                    <span>
                      {resource.courses?.level} Level
                    </span>
                  </div>

                  <div className="resource-footer">
                    <span>
                      <Clock size={15} />{" "}
                      {resource.academic_session} ·{" "}
                      {resource.semester ||
                        "Semester not specified"}
                    </span>

                    <div className="resource-actions">
                      {(/\.(pdf|jpg|jpeg|png|webp)$/i).test(
                        resource.file_path
                      ) && (
                        <button
                          onClick={() =>
                            handlePreviewResource(resource)
                          }
                          title="Preview resource"
                        >
                          Preview
                        </button>
                      )}

                      <button
                        aria-label={`Download ${resource.title}`}
                        onClick={() =>
                          handleDownloadResource(resource)
                        }
                      >
                        <Download size={19} />
                      </button>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <p className="empty-state">
                No matching resources found. Try another search.
              </p>
            )}
          </div>
        </section>

         
{/* Full Resources Library */}
<section className="resources-section section" id="all-resources">
  <div className="section-heading">
    <div>
      <span className="eyebrow">COMPLETE ACADEMIC LIBRARY</span>
      <h2>All Academic Resources</h2>
      <p>Browse all published past questions, lecture notes and study materials.</p>
    </div>
  </div>

  <div className="search-box">
    <Search size={21} />
    <input
      type="text"
      placeholder="Search all resources..."
      value={allResourceSearch}
      onChange={(e) => setAllResourceSearch(e.target.value)}
    />
  </div>

  <div className="material-filters">
    {[
      "All Materials",
      "Past Questions",
      "Lecture Notes",
      "Textbooks",
      "Study Guides",
    ].map((type) => (
      <button
        key={type}
        className={allResourceType === type ? "selected" : ""}
        onClick={() => setAllResourceType(type)}
      >
        {type}
      </button>
    ))}
  </div>

  {loadingAllResources ? (
    <div className="materials-empty">
      <h3>Loading resources...</h3>
    </div>
  ) : filteredAllResources.length === 0 ? (
    <div className="materials-empty">
      <h3>No resources found</h3>
      <p>Try another search or material category.</p>
    </div>
  ) : (
    <div className="resource-grid">
      {filteredAllResources.map((resource) => (
        <article className="resource-card" key={resource.id}>
          <div className="resource-icon">
            <FileText size={25} />
          </div>

          <span className="resource-type">
            {resource.resource_type}
          </span>

          <h3>{resource.title}</h3>

          <div className="resource-meta">
            <span>{resource.courses?.code}</span>
            <span>{resource.courses?.level} Level</span>
          </div>

          <p className="resource-session">
            Academic Session: {resource.academic_session} ·{" "}
            {resource.semester || "Semester not specified"}
          </p>

          <div className="resource-footer">
            <span>
              <Clock size={15} /> Available for download
            </span>

            <div className="resource-actions">
              {(/\.(pdf|jpg|jpeg|png|webp)$/i).test(
                resource.file_path
              ) && (
                <button
                  onClick={() => handlePreviewResource(resource)}
                  title="Preview resource"
                >
                  Preview
                </button>
              )}

              <button
                aria-label={`Download ${resource.title}`}
                onClick={() => handleDownloadResource(resource)}
              >
                <Download size={19} />
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  )}
</section>


        {/* Faculties */}
        <section
          className="faculty-section section"
          id="faculties"
        >
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                FIND YOUR FACULTY
              </span>

              <h2>Browse by Faculty</h2>

              <p>
                Select your faculty to explore its departments
                and academic programmes.
              </p>
            </div>
          </div>

          <div className="faculty-grid">
            {faculties.map((faculty) => (
              <button
                type="button"
                className={`faculty-card ${
                  selectedFaculty?.name === faculty.name
                    ? "active"
                    : ""
                }`}
                key={faculty.name}
                onClick={() =>
                  setSelectedFaculty(
                    selectedFaculty?.name === faculty.name
                      ? null
                      : faculty
                  )
                }
              >
                <div className="faculty-icon">
                  <GraduationCap size={24} />
                </div>

                <div>
                  <h3>{faculty.name}</h3>

                  <span>
                    {faculty.departments.length} departments / groups
                  </span>
                </div>

                <ChevronRight
                  size={20}
                  className="faculty-arrow"
                />
              </button>
            ))}
          </div>

          {selectedFaculty && (
            <div className="department-panel">
              <div className="department-heading">
                <span className="eyebrow">
                  SELECT YOUR DEPARTMENT
                </span>

                <h2>{selectedFaculty.name}</h2>

                <p>
                  Choose your academic programme to continue.
                </p>
              </div>

              <div className="department-grid">
                {selectedFaculty.departments.map(
                  (department) => (
                    <div
                      className="department-card"
                      key={department.name}
                    >
                      <h3>{department.name}</h3>

                      <div className="programme-list">
                        {department.programmes.map(
                          (programme) => (
                            <button
                              key={programme}
                              onClick={() => {
                                setSelectedProgramme(programme);
                                setSelectedLevel("100 Level");
                                setResourceType("All Materials");
                                setSemesterFilter("All Semesters");

                                document
                                  .getElementById("programme-page")
                                  ?.scrollIntoView({
                                    behavior: "smooth",
                                  });
                              }}
                            >
                              <span>{programme}</span>
                              <ChevronRight size={16} />
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          )}
        </section>

        {/* Programme resources */}
        {selectedProgramme && (
          <section
            className="programme-page section"
            id="programme-page"
          >
            <div className="programme-header">
              <span className="eyebrow">
                ACADEMIC RESOURCE LIBRARY
              </span>

              <button
                className="back-button"
                onClick={() => setSelectedProgramme(null)}
              >
                ← Back to Faculties
              </button>

              <h2>{selectedProgramme}</h2>

              <p>
                Access past questions, lecture notes and other
                academic materials for your programme.
              </p>
            </div>

            <div className="level-selector">
              <h3>Select Academic Level</h3>

              <div className="level-buttons">
                {[
                  "100 Level",
                  "200 Level",
                  "300 Level",
                  "400 Level",
                  "500 Level",
                ].map((level) => (
                  <button
                    key={level}
                    className={
                      selectedLevel === level ? "selected" : ""
                    }
                    onClick={() => setSelectedLevel(level)}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div className="material-selector">
              <h3>Browse Materials</h3>

              <div className="material-filters">
                {[
                  "All Materials",
                  "Past Questions",
                  "Lecture Notes",
                  "Textbooks",
                  "Study Guides",
                ].map((type) => (
                  <button
                    key={type}
                    className={
                      resourceType === type ? "selected" : ""
                    }
                    onClick={() => setResourceType(type)}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div className="material-filters">
              {[
                "All Semesters",
                "First Semester",
                "Second Semester",
              ].map((semester) => (
                <button
                  key={semester}
                  className={
                    semesterFilter === semester
                      ? "selected"
                      : ""
                  }
                  onClick={() => setSemesterFilter(semester)}
                >
                  {semester}
                </button>
              ))}
            </div>

            {loadingProgrammeResources ? (
              <div className="materials-empty">
                <h3>Loading materials...</h3>

                <p>
                  Please wait while we retrieve your academic
                  resources.
                </p>
              </div>
            ) : programmeResourceError ? (
              <div className="materials-empty">
                <h3>Unable to load materials</h3>
                <p>{programmeResourceError}</p>
              </div>
            ) : filteredProgrammeResources.length === 0 ? (
              <div className="materials-empty">
                <div className="empty-icon">
                  <Library size={38} />
                </div>

                <h3>No materials uploaded yet</h3>

                <p>
                  There are currently no{" "}
                  {resourceType.toLowerCase()} for{" "}
                  {selectedProgramme} in {selectedLevel}.
                  Please check back later.
                </p>

                <span>
                  New materials will appear here once uploaded
                  by authorised academic representatives.
                </span>
              </div>
            ) : (
              <div className="resource-grid">
                {filteredProgrammeResources.map(
                  (resource) => (
                    <article
                      className="resource-card"
                      key={resource.id}
                    >
                      <div className="resource-icon">
                        <FileText size={25} />
                      </div>

                      <span className="resource-type">
                        {resource.resource_type}
                      </span>

                      <h3>{resource.title}</h3>

                      <div className="resource-meta">
                        <span>
                          {resource.courses.code}
                        </span>

                        <span>{selectedLevel}</span>
                      </div>

                      <p className="resource-session">
                        Academic Session:{" "}
                        {resource.academic_session} ·{" "}
                        {resource.semester ||
                          "Semester not specified"}
                      </p>

                      <div className="resource-footer">
                        <span>
                          <Clock size={15} /> Available for download
                        </span>

                        <div className="resource-actions">
                          {(/\.(pdf|jpg|jpeg|png|webp)$/i).test(
                            resource.file_path
                          ) && (
                            <button
                              onClick={() =>
                                handlePreviewResource(resource)
                              }
                              title="Preview resource"
                            >
                              Preview
                            </button>
                          )}

                          <button
                            aria-label={`Download ${resource.title}`}
                            onClick={() =>
                              handleDownloadResource(resource)
                            }
                          >
                            <Download size={19} />
                          </button>
                        </div>
                      </div>
                    </article>
                  )
                )}
              </div>
            )}
          </section>
        )}

        {/* About */}
        <section className="about-section" id="about">
          <div className="about-content">
            <span className="eyebrow">
              OUR INITIATIVE
            </span>

            <h2>
              Knowledge is better when it is shared.
            </h2>

            <p>
              KDU ScholarHub is an academic resource initiative
              by Deeper Life Campus Fellowship, KolaDaisi
              University. Our aim is to make academic resources
              accessible to students and encourage a culture
              of learning and excellence.
            </p>

            <a href="#home" className="primary-button">
              Back to top <ArrowRight size={17} />
            </a>
          </div>

          <div className="about-icon">
            <BookMarked size={100} strokeWidth={1.2} />
          </div>
        </section>
      </main>

      {/* Resource preview modal */}
      {previewUrl && (
        <div className="pdf-preview-overlay">
          <div className="pdf-preview-modal">
            <div className="pdf-preview-header">
              <h2>
                {previewType === "pdf"
                  ? "PDF Preview"
                  : "Image Preview"}
              </h2>

              <button onClick={() => setPreviewUrl("")}>
                Close ✕
              </button>
            </div>

            {previewLoading ? (
              <p>Loading preview...</p>
            ) : previewType === "pdf" ? (
              <iframe
                src={previewUrl}
                title="PDF Preview"
                width="100%"
                height="600px"
              />
            ) : (
              <img
                src={previewUrl}
                alt="Academic resource preview"
                className="image-preview"
              />
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="footer">
        <a href="#home" className="footer-brand">
          KDU ScholarHub
        </a>

        <p>
          An Academic Resource Initiative by Deeper Life Campus
          Fellowship, KolaDaisi University.
        </p>

        <span>
          © {new Date().getFullYear()} KDU ScholarHub.
          All rights reserved.
        </span>
      </footer>
    </div>
  );
}

export default App;
