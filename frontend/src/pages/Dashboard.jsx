
import { useState } from "react";

import {
  Sparkles,
  Database,
  Code2,
  History,
  Settings,
  Play,
  Copy,
  Terminal,
  LayoutDashboard,
  Bot,
  ArrowLeft,
} from "lucide-react";

import {
  generateSQL,
  executeSQL,
} from "../services/api";

import "../App.css";

function Dashboard() {
  // Navigation
  const [activePage, setActivePage] = useState("Generate SQL");

  // SQL Generator states
  const [question, setQuestion] = useState("");
  const [sql, setSql] = useState(
    "SELECT * FROM query_history;"
  );

  const [loading, setLoading] = useState(false);
  const [executing, setExecuting] = useState(false);

  const [error, setError] = useState("");
  const [executionError, setExecutionError] = useState("");

  const [queryResults, setQueryResults] = useState(null);

  // Sidebar menu
  const menuItems = [
    { name: "Generate SQL", icon: Sparkles },
    { name: "SQL Explainer", icon: Code2 },
    { name: "SQL Debugger", icon: Terminal },
    { name: "Query History", icon: History },
    { name: "Database", icon: Database },
  ];

  // Generate SQL
  const handleGenerate = async () => {
    if (!question.trim()) {
      setError("Please enter your question.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await generateSQL(question);

      if (data.success && data.sql_query) {
        setSql(data.sql_query);
        setQueryResults(null);
        setExecutionError("");
      } else {
        setError(
          data.response ||
          data.message ||
          "SQL generation failed. Please try again."
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Failed to generate SQL. Please check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  // Execute SQL
  const handleExecute = async () => {
    if (!sql.trim()) {
      setExecutionError("Please enter an SQL query.");
      return;
    }

    try {
      setExecuting(true);
      setExecutionError("");
      setQueryResults(null);

      const data = await executeSQL(sql);

      if (data.success) {
        setQueryResults(data);
      } else {
        setExecutionError(
          data.message || data.response || "Query execution failed."
        );
      }
    } catch (err) {
      setExecutionError(
        err.response?.data?.detail ||
        "Failed to execute SQL. Please check your backend."
      );
    } finally {
      setExecuting(false);
    }
  };

  // Copy SQL
  const copySQL = async () => {
    try {
      await navigator.clipboard.writeText(sql);
    } catch {
      setError("Unable to copy SQL query.");
    }
  };

  // Change page
  const handleNavigation = (page) => {
    setActivePage(page);
    setError("");
    setExecutionError("");
  };

  // Page descriptions
  const pageDescriptions = {
    "SQL Explainer":
      "Understand SQL queries with AI-powered explanations.",

    "SQL Debugger":
      "Find SQL errors and understand how to fix them.",

    "Query History":
      "View your previously generated and executed SQL queries.",

    Database:
      "Explore your connected database and available tables.",

    Settings:
      "Manage your QueryAI application settings.",
  };

  // Sidebar
  const renderSidebar = () => (
    <aside className="sidebar">

      {/* Brand */}
      <div className="brand">
        <div className="brand-icon">
          <Database size={23} />
        </div>

        <div>
          <h2>QueryAI</h2>
          <span>SQL ASSISTANT</span>
        </div>
      </div>

      <p className="menu-label">MENU</p>

      {/* Navigation */}
      <nav className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              onClick={() => handleNavigation(item.name)}
              className={
                activePage === item.name
                  ? "menu-item active"
                  : "menu-item"
              }
            >
              <Icon size={19} />
              {item.name}
            </button>
          );
        })}
      </nav>

      {/* Settings */}
      <div className="sidebar-bottom">
        <button
          onClick={() => handleNavigation("Settings")}
          className={
            activePage === "Settings"
              ? "menu-item active"
              : "menu-item"
          }
        >
          <Settings size={19} />
          Settings
        </button>
      </div>

    </aside>
  );

  // Header
  const renderHeader = () => (
    <header className="topbar">

      <div>
        <span className="breadcrumb">
          Workspace /
        </span>

        <strong>{activePage}</strong>
      </div>

      <div className="online-status">
        <span></span>
        API Ready
      </div>

    </header>
  );

  // Welcome section
  const renderWelcome = () => (
    <div className="welcome-section">
      <div>

        <div className="welcome-tag">
          <Sparkles size={15} />
          AI SQL ASSISTANT
        </div>

        <h1>
          Welcome to <span>QueryAI</span>
        </h1>

        <p>
          Convert natural language into SQL queries
          using artificial intelligence.
        </p>

      </div>
    </div>
  );

  // SQL Generator page
  const renderSQLGenerator = () => (
    <>
      {renderWelcome()}

      {/* SQL Generator */}
      <div className="generator-card">

        <div className="section-heading">

          <div>
            <div className="heading-icon">
              <Sparkles size={20} />
            </div>

            <div>
              <h2>Generate SQL</h2>
              <p>
                Enter your question in simple English.
              </p>
            </div>
          </div>

          <span className="model-badge">
            <span></span>
            Gemini AI
          </span>

        </div>

        <label className="input-label">
          YOUR QUESTION
        </label>

        <textarea
          value={question}
          onChange={(e) => {
            setQuestion(e.target.value);
            setError("");
          }}
          placeholder="Example: Show all records from query_history..."
          rows={4}
        />

        {error && (
          <p className="error-message">
            {error}
          </p>
        )}

        <div className="generator-footer">

          <span>
            Natural Language to SQL
          </span>

          <button
            className="generate-button"
            onClick={handleGenerate}
            disabled={loading}
          >
            <Sparkles size={17} />

            {loading ? "Generating..." : "Generate SQL"}
          </button>

        </div>

      </div>

      {/* SQL Editor */}
      <div className="output-card">

        <div className="output-heading">

          <div>
            <h2>
              <Code2 size={19} />
              SQL Query Editor
            </h2>

            <p>
              Review and edit your generated SQL.
            </p>
          </div>

          <button
            className="copy-button"
            onClick={copySQL}
          >
            <Copy size={15} />
            Copy
          </button>

        </div>

        <div className="code-editor">

          <div className="editor-top">

            <div className="window-dots">
              <i></i>
              <i></i>
              <i></i>
            </div>

            <span>query.sql</span>

            <span className="mysql-label">
              MYSQL
            </span>

          </div>

          <textarea
            className="sql-code"
            value={sql}
            onChange={(e) => {
              setSql(e.target.value);
              setExecutionError("");
            }}
            spellCheck="false"
          />

        </div>

        {executionError && (
          <p className="error-message">
            {executionError}
          </p>
        )}

        <div className="execute-footer">

          <span>
            {executing
              ? "Executing query..."
              : "Ready to execute"}
          </span>

          <button
            className="execute-button"
            onClick={handleExecute}
            disabled={executing}
          >
            <Play size={16} />

            {executing ? "Executing..." : "Execute Query"}
          </button>

        </div>

      </div>

      {/* Query Results */}
      <div className="history-card">

        <div className="history-heading">
          <div>
            <h2>
              <Database size={19} />
              Query Results
            </h2>

            <p>
              MySQL query execution results.
            </p>
          </div>
        </div>

        {queryResults ? (
          <>
            <p className="result-count">
              Total Rows: {queryResults.total_rows}
            </p>

            {queryResults.columns?.length > 0 ? (
              <div className="results-table-wrapper">

                <table className="results-table">

                  <thead>
                    <tr>
                      {queryResults.columns.map((column) => (
                        <th key={column}>
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {queryResults.rows.map((row, index) => (
                      <tr key={index}>
                        {queryResults.columns.map((column) => (
                          <td key={column}>
                            {row[column] === null
                              ? "NULL"
                              : String(row[column])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>

                </table>

              </div>
            ) : (
              <div className="empty-state">
                <Database size={30} />
                <p>Query executed. No rows returned.</p>
              </div>
            )}
          </>
        ) : (
          <div className="empty-state">
            <Database size={30} />
            <p>No results available yet.</p>
          </div>
        )}

      </div>

      {/* Recent Queries */}
      <div className="history-card">

        <div className="history-heading">
          <div>
            <h2>
              <History size={19} />
              Recent Queries
            </h2>

            <p>
              Your previously generated SQL queries.
            </p>
          </div>
        </div>

        <div className="history-row">

          <div className="history-icon">
            <Code2 size={18} />
          </div>

          <div className="history-details">
            <strong>
              Show all records from query_history
            </strong>

            <small>
              SELECT * FROM query_history;
            </small>
          </div>

        </div>

      </div>
    </>
  );

  // Other pages
  const renderOtherPage = () => {
    const icons = {
      "SQL Explainer": Code2,
      "SQL Debugger": Terminal,
      "Query History": History,
      Database: Database,
      Settings: Settings,
    };

    const Icon = icons[activePage] || LayoutDashboard;

    return (
      <div className="generator-card">

        <div className="section-heading">
          <div>
            <div className="heading-icon">
              <Icon size={20} />
            </div>

            <div>
              <h2>{activePage}</h2>
              <p>
                {pageDescriptions[activePage]}
              </p>
            </div>
          </div>
        </div>

        <div className="empty-state">
          <Icon size={35} />

          <h3>{activePage}</h3>

          <p>
            This section is not connected yet.
            Its functionality will be integrated next.
          </p>

          <button
            className="generate-button"
            onClick={() => handleNavigation("Generate SQL")}
          >
            <ArrowLeft size={16} />
            Back to SQL Generator
          </button>
        </div>

      </div>
    );
  };

  return (
    <div className="app-layout">

      {renderSidebar()}

      <main className="main-content">

        {renderHeader()}

        <section className="dashboard-content">

          {activePage === "Generate SQL"
            ? renderSQLGenerator()
            : renderOtherPage()}

          {/* Footer */}
          <footer className="footer">

            <span>
              QueryAI © 2026
            </span>

            <span>
              React · FastAPI · Gemini · MySQL
            </span>

          </footer>

        </section>

      </main>

    </div>
  );
}

export default Dashboard;
