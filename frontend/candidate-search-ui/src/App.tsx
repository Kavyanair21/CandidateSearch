
import { useEffect, useState } from "react";
import {
  loginUser,
  searchCandidates,
  type Candidate,
  type CandidateFilters,
} from "./services/api";
import "./App.css";
const getUrlParam = (key: string): string => {
  return new URLSearchParams(window.location.search).get(key) ?? "";
};

function App() {
  // Authentication
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<{
    fullName: string;
    email: string;
    tenantName: string;
  } | null>(null);

  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Candidate data
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Search and filters
  const [search, setSearch] = useState(() => getUrlParam("search"));
  const [minAge, setMinAge] = useState(() => getUrlParam("minAge"));
  const [maxAge, setMaxAge] = useState(() => getUrlParam("maxAge"));
  const [gender, setGender] = useState(() => getUrlParam("gender"));
  const [location, setLocation] = useState(() => getUrlParam("location"));
  const [education, setEducation] = useState(() => getUrlParam("education"));

  const [createdFrom, setCreatedFrom] = useState(() => getUrlParam("createdFrom"));
  const [createdTo, setCreatedTo] = useState(() => getUrlParam("createdTo"));
  const [lastLoginFrom, setLastLoginFrom] = useState(() => getUrlParam("lastLoginFrom"));
  const [lastLoginTo, setLastLoginTo] = useState(() => getUrlParam("lastLoginTo"));
  // Pagination and sorting
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortDirection, setSortDirection] = useState("desc");
  // Synchronize filters with the browser URL
useEffect(() => {
  const params = new URLSearchParams();

  const filters: Record<string, string> = {
    search,
    minAge,
    maxAge,
    gender,
    location,
    education,
    createdFrom,
    createdTo,
    lastLoginFrom,
    lastLoginTo,
  };

  Object.entries(filters).forEach(([key, value]) => {
    if (value.trim()) {
      params.set(key, value.trim());
    }
  });

  const queryString = params.toString();
  const newUrl = queryString
    ? `${window.location.pathname}?${queryString}`
    : window.location.pathname;

  window.history.replaceState({}, "", newUrl);
}, [
  search,
  minAge,
  maxAge,
  gender,
  location,
  education,
  createdFrom,
  createdTo,
  lastLoginFrom,
  lastLoginTo,
]);

  // Convert comma-separated selections into arrays
  const splitValues = (value: string): string[] =>
    value.split(",").map(item => item.trim()).filter(Boolean);

  // Build filters for the backend
  const getFilters = (currentPage: number): CandidateFilters => ({
    search: search.trim() || undefined,
    minAge: minAge ? Number(minAge) : undefined,
    maxAge: maxAge ? Number(maxAge) : undefined,
    genders: splitValues(gender),
    locations: splitValues(location),
    educations: splitValues(education),
    createdFrom: createdFrom || undefined,
    createdTo: createdTo || undefined,
    lastLoginFrom: lastLoginFrom || undefined,
    lastLoginTo: lastLoginTo || undefined,
    page: currentPage,
    pageSize,
    sortBy,
    sortDirection,
  });

  // Fetch candidates from the authenticated API
  const loadCandidates = async (currentPage: number) => {
    setLoading(true);
    setError("");

    try {
      const result = await searchCandidates(getFilters(currentPage));

      setCandidates(result.candidates);
      setTotalCount(result.totalCount);
      setTotalPages(result.totalPages);
      setPage(result.page);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to load candidates.";

      setError(message);

      if (message.includes("401") || message.includes("403")) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };
    // Automatically search 500ms after the user stops typing
  useEffect(() => {
    if (!user) return;

    const timeoutId = window.setTimeout(() => {
      setPage(1);
      loadCandidates(1);
    }, 500);

    return () => window.clearTimeout(timeoutId);
  }, [search, user]);

  // Login
  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);

    try {
      const result = await loginUser({ email, password });

      localStorage.setItem("token", result.token);

      setUser({
        fullName: result.fullName,
        email: result.email,
        tenantName: result.tenantName,
      });

      setPassword("");


    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : "Login failed."
      );
    } finally {
      setLoginLoading(false);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setCandidates([]);
    setTotalCount(0);
    setTotalPages(0);
    setPassword("");
    setError("");
    setLoginError("");
  };

  // Search button
  const handleSearch = () => {
    setPage(1);
    loadCandidates(1);
  };

  // Clear filters
  const clearFilters = () => {
    setSearch("");
    setMinAge("");
    setMaxAge("");
    setGender("");
    setLocation("");
    setEducation("");
    setCreatedFrom("");
    setCreatedTo("");
    setLastLoginFrom("");
    setLastLoginTo("");

    setPage(1);

    // Fetch without filters
    setLoading(true);
    setError("");

    searchCandidates({
      page: 1,
      pageSize,
      sortBy,
      sortDirection,
    })
      .then(result => {
        setCandidates(result.candidates);
        setTotalCount(result.totalCount);
        setTotalPages(result.totalPages);
        setPage(result.page);
      })
      .catch(err => {
        setError(
          err instanceof Error ? err.message : "Unable to load candidates."
        );
      })
      .finally(() => setLoading(false));
  };

  // Change sorting
  const handleSort = (value: string) => {
    const nextDirection =
      sortBy === value && sortDirection === "asc" ? "desc" : "asc";

    setSortBy(value);
    setSortDirection(nextDirection);

    setPage(1);

    setLoading(true);
    setError("");

    searchCandidates({
      ...getFilters(1),
      sortBy: value,
      sortDirection: nextDirection,
      page: 1,
    })
      .then(result => {
        setCandidates(result.candidates);
        setTotalCount(result.totalCount);
        setTotalPages(result.totalPages);
        setPage(result.page);
      })
      .catch(err => {
        setError(
          err instanceof Error ? err.message : "Sorting failed."
        );
      })
      .finally(() => setLoading(false));
  };

  // Login screen
  if (!user) {
    return (
      <div className="login-container">
        <form className="login-card" onSubmit={handleLogin}>
          <div className="login-logo">CS</div>

          <h1>Candidate Search</h1>
          <p className="login-subtitle">
            Sign in to access your candidate dashboard
          </p>

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          {loginError && (
            <p className="error-message">{loginError}</p>
          )}

          <button type="submit" disabled={loginLoading}>
            {loginLoading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    );
  }

  // Dashboard
  return (
    <div className="app-layout">

      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">CS</span>
          <span>CandidateSearch</span>
        </div>

        <div className="sidebar-section">MENU</div>

        <div className="sidebar-link active">
          <span>▦</span> Candidate Search
        </div>

        <div className="sidebar-footer">
          <div className="user-avatar">
            {user.fullName.charAt(0).toUpperCase()}
          </div>
          <div className="sidebar-user">
            <strong>{user.fullName}</strong>
            <span>{user.tenantName}</span>
          </div>
          <button
            className="logout-button"
            onClick={handleLogout}
            title="Logout"
          >
            ↪
          </button>
        </div>
      </aside>

      <main className="main-content">

        <header className="topbar">
          <div>
            <h2>Candidate Search</h2>
            <p>Find and manage candidates in your organization.</p>
          </div>

          <div className="topbar-user">
            <span>{user.fullName}</span>
            <div className="user-avatar">
              {user.fullName.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue">♙</div>
            <div>
              <span>Total Matching Candidates</span>
              <h2>{totalCount.toLocaleString()}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple">▤</div>
            <div>
              <span>Current Page</span>
              <h2>{page} / {totalPages}</h2>
            </div>
          </div>
        </section>

        <section className="filter-card">
          <div className="section-heading">
            <div>
              <h3>Search & Filters</h3>
              <p>Use the filters below to find matching candidates.</p>
            </div>
          </div>

          <div className="filter-grid">

            <div className="filter-field full-width">
              <label>Search Candidate</label>
              <input
                placeholder="Search by name or email..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <div className="filter-field">
              <label>Minimum Age</label>
              <input
                type="number"
                min="0"
                placeholder="Minimum age"
                value={minAge}
                onChange={e => setMinAge(e.target.value)}
              />
            </div>

            <div className="filter-field">
              <label>Maximum Age</label>
              <input
                type="number"
                min="0"
                placeholder="Maximum age"
                value={maxAge}
                onChange={e => setMaxAge(e.target.value)}
              />
            </div>

            <div className="filter-field">
              <label>Gender</label>
              <input
                placeholder="e.g. Male, Female"
                value={gender}
                onChange={e => setGender(e.target.value)}
              />
              <small>Separate multiple values with commas.</small>
            </div>

            <div className="filter-field">
              <label>Location</label>
              <input
                placeholder="e.g. Kerala, Kochi"
                value={location}
                onChange={e => setLocation(e.target.value)}
              />
              <small>Separate multiple values with commas.</small>
            </div>

            <div className="filter-field">
              <label>Education</label>
              <input
                placeholder="e.g. BTech, MCA"
                value={education}
                onChange={e => setEducation(e.target.value)}
              />
              <small>Separate multiple values with commas.</small>
            </div>

            <div className="filter-field">
              <label>Created From</label>
              <input
                type="date"
                value={createdFrom}
                onChange={e => setCreatedFrom(e.target.value)}
              />
            </div>

            <div className="filter-field">
              <label>Created To</label>
              <input
                type="date"
                value={createdTo}
                onChange={e => setCreatedTo(e.target.value)}
              />
            </div>

            <div className="filter-field">
              <label>Last Login From</label>
              <input
                type="date"
                value={lastLoginFrom}
                onChange={e => setLastLoginFrom(e.target.value)}
              />
            </div>

            <div className="filter-field">
              <label>Last Login To</label>
              <input
                type="date"
                value={lastLoginTo}
                onChange={e => setLastLoginTo(e.target.value)}
              />
            </div>

          </div>

          <div className="filter-actions">
            <button
              className="secondary-button"
              onClick={clearFilters}
            >
              Clear Filters
            </button>

            <button
              className="primary-button"
              onClick={handleSearch}
              disabled={loading}
            >
              {loading ? "Searching..." : "Search Candidates"}
            </button>
          </div>
        </section>

        <section className="results-card">

          <div className="results-heading">
            <div>
              <h3>Candidate Results</h3>
              <p>{totalCount.toLocaleString()} matching candidates found</p>
            </div>

            <div className="sort-controls">
              <label>Sort by</label>
              <select
                value={sortBy}
                onChange={e => handleSort(e.target.value)}
              >
                <option value="createdAt">Created Date</option>
                <option value="name">Name</option>
                <option value="age">Age</option>
                <option value="location">Location</option>
                <option value="lastLoginAt">Last Login</option>
              </select>

              <button
                className="sort-direction"
                onClick={() =>
                  handleSort(sortBy)
                }
              >
                {sortDirection === "asc" ? "↑" : "↓"}
              </button>
            </div>
          </div>

          {loading && (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading candidates...</p>
            </div>
          )}

          {!loading && error && (
            <div className="error-state">
              <strong>Unable to load candidates</strong>
              <p>{error}</p>
              <button
                className="primary-button"
                onClick={() => loadCandidates(page)}
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && candidates.length === 0 && (
            <div className="empty-state">
              <div>⌕</div>
              <h3>No candidates found</h3>
              <p>Try changing your search terms or filters.</p>
            </div>
          )}

          {!loading && !error && candidates.length > 0 && (
            <>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Candidate</th>
                      <th>Age</th>
                      <th>Gender</th>
                      <th>Location</th>
                      <th>Education</th>
                      <th>Created Date</th>
                      <th>Last Login</th>
                    </tr>
                  </thead>

                  <tbody>
                    {candidates.map(candidate => (
                      <tr key={candidate.id}>
                        <td>{candidate.id}</td>

                        <td>
                          <div className="candidate-name">
                            <strong>{candidate.fullName}</strong>
                            <span>{candidate.email}</span>
                          </div>
                        </td>

                        <td>{candidate.age}</td>
                        <td>{candidate.gender}</td>
                        <td>{candidate.location}</td>
                        <td>{candidate.education}</td>

                        <td>
                          {new Date(candidate.createdAt).toLocaleDateString()}
                        </td>

                        <td>
                          {candidate.lastLoginAt
                            ? new Date(candidate.lastLoginAt).toLocaleDateString()
                            : "Never"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="pagination">
                <div className="page-size">
                  <span>Rows per page:</span>

                  <select
                    value={pageSize}
                    onChange={e => {
                      const size = Number(e.target.value);
                      setPageSize(size);
                      setPage(1);

                      setLoading(true);
                      setError("");

                      searchCandidates({
                        ...getFilters(1),
                        page: 1,
                        pageSize: size,
                      })
                        .then(result => {
                          setCandidates(result.candidates);
                          setTotalCount(result.totalCount);
                          setTotalPages(result.totalPages);
                          setPage(result.page);
                        })
                        .catch(err => {
                          setError(
                            err instanceof Error
                              ? err.message
                              : "Unable to load candidates."
                          );
                        })
                        .finally(() => setLoading(false));
                    }}
                  >
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                </div>

                <div className="page-navigation">
                  <span>
                    Page {page} of {totalPages}
                  </span>

                  <button
                    disabled={page <= 1 || loading}
                    onClick={() => loadCandidates(page - 1)}
                  >
                    Previous
                  </button>

                  <button
                    disabled={page >= totalPages || loading}
                    onClick={() => loadCandidates(page + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}

        </section>

        <footer className="app-footer">
          CandidateSearch © 2026 | Secure Candidate Management
        </footer>

      </main>
    </div>
  );
}

export default App;
